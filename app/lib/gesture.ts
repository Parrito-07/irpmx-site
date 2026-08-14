export type HorizontalSwipeDirection = "previous" | "next";

export function getHorizontalSwipeDirection(
  deltaX: number,
  deltaY: number,
  threshold = 44,
): HorizontalSwipeDirection | null {
  const horizontalDistance = Math.abs(deltaX);
  const verticalDistance = Math.abs(deltaY);

  if (horizontalDistance < threshold || horizontalDistance < verticalDistance * 1.2) return null;
  return deltaX < 0 ? "next" : "previous";
}
