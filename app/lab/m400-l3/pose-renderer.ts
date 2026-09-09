import { trackingGrid, type Orientation, type WeightedPose } from "./tracking.ts";

export type AlignedPoseRow = { image: ImageBitmap; flow: ImageBitmap };
type TextureRow = { source: AlignedPoseRow; image: WebGLTexture; flow: WebGLTexture };

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  uv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D image0, image1, flow0, flow1;
uniform vec4 samples[4];
uniform vec4 weights;
uniform float flowScale;
in vec2 uv;
out vec4 color;
const vec2 tile = vec2(${trackingGrid.tileWidth}.0, ${trackingGrid.tileHeight}.0);
const float columns = ${trackingGrid.columns}.0;
vec2 atlas(vec2 point, float column, vec2 size) {
  return (clamp(point, 0.5 / size, 1.0 - 0.5 / size) + vec2(column, 0.0)) / vec2(columns, 1.0);
}
vec4 motion(sampler2D map, vec2 point, float column) {
  vec2 size = vec2(textureSize(map, 0)) / vec2(columns, 1.0);
  return (texture(map, atlas(point, column, size)) * 255.0 - 128.0) / flowScale;
}
vec3 cubic(sampler2D image, vec2 point, float column) {
  // Catmull-Rom with nine bilinear texture reads keeps fine rings and vents sharp.
  vec2 pixel = point * tile - 0.5;
  vec2 base = floor(pixel), f = fract(pixel);
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 middle = w1 + w2;
  vec2 a = (base - 0.5) / tile;
  vec2 b = (base + 0.5 + w2 / middle) / tile;
  vec2 c = (base + 2.5) / tile;
  vec3 sum = texture(image, atlas(vec2(a.x,a.y), column, tile)).rgb * w0.x * w0.y;
  sum += texture(image, atlas(vec2(b.x,a.y), column, tile)).rgb * middle.x * w0.y;
  sum += texture(image, atlas(vec2(c.x,a.y), column, tile)).rgb * w3.x * w0.y;
  sum += texture(image, atlas(vec2(a.x,b.y), column, tile)).rgb * w0.x * middle.y;
  sum += texture(image, atlas(vec2(b.x,b.y), column, tile)).rgb * middle.x * middle.y;
  sum += texture(image, atlas(vec2(c.x,b.y), column, tile)).rgb * w3.x * middle.y;
  sum += texture(image, atlas(vec2(a.x,c.y), column, tile)).rgb * w0.x * w3.y;
  sum += texture(image, atlas(vec2(b.x,c.y), column, tile)).rgb * middle.x * w3.y;
  sum += texture(image, atlas(vec2(c.x,c.y), column, tile)).rgb * w3.x * w3.y;
  return clamp(sum, 0.0, 1.0);
}
vec3 aligned(sampler2D image, sampler2D map, vec4 pose) {
  vec2 source = uv;
  for (int i = 0; i < 3; i++) {
    vec4 field = motion(map, source, pose.y);
    source = uv - (field.xy * pose.z + field.zw * pose.w) / tile;
  }
  return cubic(image, source, pose.y);
}
void main() {
  vec3 result = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    if (weights[i] <= 0.0) continue;
    result += weights[i] * (samples[i].x < 0.5
      ? aligned(image0, flow0, samples[i]) : aligned(image1, flow1, samples[i]));
  }
  color = vec4(result, 1.0);
}`;

/** Raster-only reprojection: aligns photographed pixels before interpolating. */
export class PoseRenderer {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private textures = new Map<number, TextureRow>();

  constructor(canvas: HTMLCanvasElement, flowScale: number) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true });
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < trackingGrid.columns * trackingGrid.tileWidth) throw new Error("Aligned raster rendering unavailable");
    this.gl = gl;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Shader allocation failed");
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const error = gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(error ?? "Shader compilation failed");
      }
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
    const program = gl.createProgram();
    if (!program) { gl.deleteShader(vs); gl.deleteShader(fs); throw new Error("Program allocation failed"); }
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const error = gl.getProgramInfoLog(program); gl.deleteProgram(program); throw new Error(error ?? "Shader link failed");
    }
    this.program = program;
    gl.useProgram(program);
    for (const [index, name] of ["image0", "image1", "flow0", "flow1"].entries()) gl.uniform1i(gl.getUniformLocation(program, name), index);
    gl.uniform1f(gl.getUniformLocation(program, "flowScale"), flowScale);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  private upload(bitmap: ImageBitmap) {
    const gl = this.gl, texture = gl.createTexture();
    if (!texture) throw new Error("Texture allocation failed");
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    if (gl.getError() !== gl.NO_ERROR) { gl.deleteTexture(texture); throw new Error("Texture upload failed"); }
    return texture;
  }

  draw(pose: Orientation, samples: WeightedPose[], rows: Map<number, AlignedPoseRow>) {
    const gl = this.gl;
    if (gl.isContextLost()) throw new Error("Raster context lost");
    // Two adjacent rows suffice; release old GPU textures before allocating more.
    for (const [row, entry] of this.textures) {
      if (!rows.has(row) || rows.get(row) !== entry.source) {
        gl.deleteTexture(entry.image); gl.deleteTexture(entry.flow); this.textures.delete(row);
      }
    }
    for (const [row, source] of rows) {
      if (!this.textures.has(row)) {
        const image = this.upload(source.image);
        try { this.textures.set(row, { source, image, flow: this.upload(source.flow) }); }
        catch (error) { gl.deleteTexture(image); throw error; }
      }
    }
    const ids = [...rows.keys()];
    const first = this.textures.get(ids[0])!, second = this.textures.get(ids[1] ?? ids[0])!;
    [first.image, second.image, first.flow, second.flow].forEach((texture, index) => {
      gl.activeTexture(gl.TEXTURE0 + index); gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    const values = new Float32Array(16), weights = new Float32Array(4);
    samples.forEach((sample, i) => {
      values.set([sample.row === ids[0] ? 0 : 1, sample.column,
        pose.pitch - (trackingGrid.pitchMin + sample.row * trackingGrid.pitchStep),
        pose.yaw - (trackingGrid.yawMin + sample.column * trackingGrid.yawStep)], i * 4);
      weights[i] = sample.weight;
    });
    gl.useProgram(this.program);
    gl.uniform4fv(gl.getUniformLocation(this.program, "samples[0]"), values);
    gl.uniform4fv(gl.getUniformLocation(this.program, "weights"), weights);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    for (const entry of this.textures.values()) { this.gl.deleteTexture(entry.image); this.gl.deleteTexture(entry.flow); }
    this.textures.clear(); this.gl.deleteProgram(this.program);
  }
}
