// Positive pitch points down. The offline render manifest uses this same grid.
export const trackingGrid = { columns: 25, rows: 39, pitchMin: -24, pitchStep: 3, yawMin: -24, yawStep: 4, tileWidth: 272, tileHeight: 264 } as const;
export const alignmentGrid = { tileWidth: 68, tileHeight: 66, scale: 32 } as const;
export type Orientation = { pitch: number; yaw: number };
export type Motion = { pose: Orientation; velocity: Orientation };
export type WeightedPose = { row: number; column: number; weight: number };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const radians = Math.PI / 180;
export const restOrientation: Orientation = { pitch: 9.7315, yaw: 30.9638 };
export const cameraCalibration = {
  right: [.84370512, .52682793, -.10302430],
  up: [.17612159, -.09036930, .98021150],
  towardCamera: [.50709260, -.84515423, -.16903082],
  window: [.61598456, .52721122],
  width: 2.13,
} as const;

/** Actual centre of the large window, from the private Blender rig pivots. */
export function windowPosition({ pitch, yaw }: Orientation): [number, number, number] {
  const p = pitch * radians, y = yaw * radians;
  const localY = .008 - .1005 * Math.cos(p) - .020 * Math.sin(p);
  return [-Math.sin(y) * localY, Math.cos(y) * localY, -.135 - .1005 * Math.sin(p) + .020 * Math.cos(p)];
}

/** x/y belong to the transformed photograph plane, including its cover/zoom. */
export function pointerOrientation(x: number, y: number, scanProgress = 0): Orientation {
  const camera = cameraCalibration;
  const dx = (clamp(x, 0, 1) - camera.window[0]) * camera.width;
  const dy = (camera.window[1] - clamp(y, 0, 1)) * camera.width * 9 / 16;
  const origin = [0, -.0925, -.115];
  // The cursor lies on a virtual plane one metre toward the camera.
  const target = origin.map((value, i) => value + camera.right[i] * dx + camera.up[i] * dy + camera.towardCamera[i]);
  let pose = restOrientation;
  for (let iteration = 0; iteration < 4; iteration++) {
    const centre = windowPosition(pose);
    const [nx, ny, nz] = target.map((value, i) => value - centre[i]);
    pose = { pitch: clamp(Math.atan2(-nz, Math.hypot(nx, ny)) / radians, -24, 90), yaw: clamp(Math.atan2(nx, -ny) / radians, -24, 72) };
  }
  // Preserve deliberate nadir scanning only at the very bottom of the hero.
  const t = clamp(scanProgress, 0, 1), scan = t * t * (3 - 2 * t);
  return { pitch: pose.pitch + (90 - pose.pitch) * scan, yaw: pose.yaw };
}

export function orientationSamples({ pitch, yaw }: Orientation): WeightedPose[] {
  const row = clamp((pitch - trackingGrid.pitchMin) / trackingGrid.pitchStep, 0, trackingGrid.rows - 1);
  const column = clamp((yaw - trackingGrid.yawMin) / trackingGrid.yawStep, 0, trackingGrid.columns - 1);
  const r0 = Math.floor(row), r1 = Math.min(r0 + 1, trackingGrid.rows - 1);
  const c0 = Math.floor(column), c1 = Math.min(c0 + 1, trackingGrid.columns - 1);
  const ry = row - r0, cx = column - c0;
  return [
    { row: r0, column: c0, weight: (1 - ry) * (1 - cx) },
    { row: r0, column: c1, weight: (1 - ry) * cx },
    { row: r1, column: c0, weight: ry * (1 - cx) },
    { row: r1, column: c1, weight: ry * cx },
  ].filter(sample => sample.weight > 1e-7);
}

export function orientationFrame({ pitch, yaw }: Orientation) {
  const row = clamp(Math.round((pitch - trackingGrid.pitchMin) / trackingGrid.pitchStep), 0, trackingGrid.rows - 1);
  const column = clamp(Math.round((yaw - trackingGrid.yawMin) / trackingGrid.yawStep), 0, trackingGrid.columns - 1);
  return row * trackingGrid.columns + column;
}

/** Analytic critically damped motion: continuous velocity, fast stable gaze. */
export function dampOrientation(current: Motion, target: Orientation, elapsedMs: number): Motion {
  const dt = clamp(elapsedMs, 0, 64) / 1000, omega = 26, decay = Math.exp(-omega * dt);
  const result: Motion = { pose: { ...current.pose }, velocity: { ...current.velocity } };
  for (const axis of ["pitch", "yaw"] as const) {
    const error = current.pose[axis] - target[axis];
    const j = current.velocity[axis] + omega * error;
    const value = target[axis] + (error + j * dt) * decay;
    result.pose[axis] = clamp(value, -24, axis === "pitch" ? 90 : 72);
    result.velocity[axis] = result.pose[axis] === value ? (current.velocity[axis] - omega * j * dt) * decay : 0;
  }
  return result;
}
