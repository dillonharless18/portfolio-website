/** How close to the top or bottom of the view, in pixels, a held item starts the scroll. */
export const DRAG_SCROLL_EDGE = 96

/** The fastest the view scrolls, in pixels per second. */
export const DRAG_SCROLL_MAX_SPEED = 900

/**
 * How fast to scroll, in pixels per second, while an item is held at `pointerY` in a view that runs from `top`
 * to `bottom` (all three in the same coordinates). Negative scrolls up, positive scrolls down, zero leaves the
 * view alone. A speed, not a step per frame, so the scroll is as fast on a 120Hz screen as on a 60Hz one.
 *
 * The scroll starts inside an edge strip, speeds up toward the edge and runs at full speed past it. A view too
 * short for two full strips gets narrower ones, so its middle third never scrolls.
 */
export function edgeScrollSpeed(pointerY: number, top: number, bottom: number): number {
  const edge = Math.min(DRAG_SCROLL_EDGE, (bottom - top) / 3)
  if (edge <= 0) return 0

  const intoTopStrip = top + edge - pointerY
  if (intoTopStrip > 0) return -speedFor(intoTopStrip / edge)

  const intoBottomStrip = pointerY - (bottom - edge)
  if (intoBottomStrip > 0) return speedFor(intoBottomStrip / edge)

  return 0
}

/** The speed for a pointer that is `depth` of the way into an edge strip (1 or more: at or past the edge). */
const speedFor = (depth: number) => DRAG_SCROLL_MAX_SPEED * Math.min(1, depth)
