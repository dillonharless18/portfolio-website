import assert from "node:assert/strict"
import { test } from "node:test"
import { DRAG_SCROLL_EDGE, DRAG_SCROLL_MAX_SPEED, edgeScrollSpeed } from "../lib/learn/drag-scroll"

// A view tall enough for two full edge strips with room between them.
const TOP = 100
const BOTTOM = 900
const MIDDLE = (TOP + BOTTOM) / 2

test("a pointer in the middle of the view does not scroll it", () => {
  assert.equal(edgeScrollSpeed(MIDDLE, TOP, BOTTOM), 0)
})

test("a pointer just outside an edge strip does not scroll", () => {
  assert.equal(edgeScrollSpeed(TOP + DRAG_SCROLL_EDGE, TOP, BOTTOM), 0)
  assert.equal(edgeScrollSpeed(BOTTOM - DRAG_SCROLL_EDGE, TOP, BOTTOM), 0)
})

test("a pointer in the top strip scrolls up, faster nearer the edge", () => {
  const justInside = edgeScrollSpeed(TOP + DRAG_SCROLL_EDGE - 1, TOP, BOTTOM)
  const halfWay = edgeScrollSpeed(TOP + DRAG_SCROLL_EDGE / 2, TOP, BOTTOM)

  assert.ok(justInside < 0)
  assert.ok(halfWay < justInside)
  assert.equal(halfWay, -DRAG_SCROLL_MAX_SPEED / 2)
})

test("a pointer in the bottom strip scrolls down, faster nearer the edge", () => {
  const justInside = edgeScrollSpeed(BOTTOM - DRAG_SCROLL_EDGE + 1, TOP, BOTTOM)
  const halfWay = edgeScrollSpeed(BOTTOM - DRAG_SCROLL_EDGE / 2, TOP, BOTTOM)

  assert.ok(justInside > 0)
  assert.ok(halfWay > justInside)
  assert.equal(halfWay, DRAG_SCROLL_MAX_SPEED / 2)
})

test("a pointer at or past an edge scrolls at full speed", () => {
  assert.equal(edgeScrollSpeed(TOP, TOP, BOTTOM), -DRAG_SCROLL_MAX_SPEED)
  assert.equal(edgeScrollSpeed(TOP - 300, TOP, BOTTOM), -DRAG_SCROLL_MAX_SPEED)
  assert.equal(edgeScrollSpeed(BOTTOM, TOP, BOTTOM), DRAG_SCROLL_MAX_SPEED)
  assert.equal(edgeScrollSpeed(BOTTOM + 300, TOP, BOTTOM), DRAG_SCROLL_MAX_SPEED)
})

test("a short view keeps a middle third that does not scroll", () => {
  const shortBottom = TOP + DRAG_SCROLL_EDGE

  assert.equal(edgeScrollSpeed((TOP + shortBottom) / 2, TOP, shortBottom), 0)
  assert.ok(edgeScrollSpeed(TOP + 1, TOP, shortBottom) < 0)
  assert.ok(edgeScrollSpeed(shortBottom - 1, TOP, shortBottom) > 0)
})

test("a view with no height does not scroll", () => {
  assert.equal(edgeScrollSpeed(TOP, TOP, TOP), 0)
})
