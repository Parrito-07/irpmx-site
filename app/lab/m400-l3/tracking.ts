// The frame order matches the offline Blender manifest. Pitch is positive down.
export const trackingGrid = { fps: 30, columns: 9, rows: 33, pitchMin: -6, pitchStep: 3, yawMin: -16, yawStep: 4 } as const;
export type Orientation = { pitch: number; yaw: number };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function pointerOrientation(x: number, y: number): Orientation {
  return { pitch: -6 + clamp(y, 0, 1) * 96, yaw: -16 + clamp(x, 0, 1) * 32 };
}

export function orientationFrame({ pitch, yaw }: Orientation) {
  const row = clamp(Math.round((pitch + 6) / 3), 0, 32);
  const column = clamp(Math.round((yaw + 16) / 4), 0, 8);
  return row * trackingGrid.columns + column;
}

export function frameTime(frame: number) {
  return (clamp(frame, 0, 296) + 0.5) / trackingGrid.fps;
}

export function easeOrientation(current: Orientation, target: Orientation, elapsedMs: number): Orientation {
  // Exponential damping: no bounce, no overshoot, independent of refresh rate.
  const amount = 1 - Math.exp(-Math.min(64, Math.max(0, elapsedMs)) / 150);
  return { pitch: current.pitch + (target.pitch - current.pitch) * amount, yaw: current.yaw + (target.yaw - current.yaw) * amount };
}

export function idleOrientation(elapsedMs: number): Orientation {
  const seconds = (elapsedMs % 10800) / 1000;
  const keys = [[0, 0], [1.4, 8], [5, 90], [6.3, 90], [8.2, 35], [10.8, 0]];
  const next = keys.findIndex(([time]) => time > seconds);
  const [a, b] = [keys[next - 1], keys[next]];
  const t = (seconds - a[0]) / (b[0] - a[0]);
  const smooth = t * t * (3 - 2 * t);
  return { pitch: a[1] + (b[1] - a[1]) * smooth, yaw: Math.sin(seconds / 10.8 * Math.PI * 2) * 3 };
}
