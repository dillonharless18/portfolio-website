import { test } from "node:test"
import assert from "node:assert/strict"
import { createRateLimiter } from "../lib/rate-limit"

const LIMIT = 3
const WINDOW_MS = 60_000
const VISITOR = "203.0.113.7"
const OTHER_VISITOR = "203.0.113.8"

const limiterAt = (clock: { time: number }) =>
  createRateLimiter({ limit: LIMIT, windowMs: WINDOW_MS, now: () => clock.time })

test("allows requests up to the limit, then blocks", () => {
  const clock = { time: 0 }
  const check = limiterAt(clock)

  for (let request = 0; request < LIMIT; request++) assert.equal(check(VISITOR).allowed, true)
  assert.equal(check(VISITOR).allowed, false)
})

test("a blocked caller is told how long to wait", () => {
  const clock = { time: 0 }
  const check = limiterAt(clock)
  for (let request = 0; request < LIMIT; request++) check(VISITOR)

  clock.time = 15_000
  assert.deepEqual(check(VISITOR), { allowed: false, retryAfterSeconds: 45 })
})

test("requests are allowed again once the window has passed", () => {
  const clock = { time: 0 }
  const check = limiterAt(clock)
  for (let request = 0; request < LIMIT; request++) check(VISITOR)

  clock.time = WINDOW_MS
  assert.equal(check(VISITOR).allowed, true)
})

test("blocked attempts do not extend the wait", () => {
  const clock = { time: 0 }
  const check = limiterAt(clock)
  for (let request = 0; request < LIMIT; request++) check(VISITOR)

  clock.time = 30_000
  check(VISITOR) // blocked
  clock.time = WINDOW_MS
  assert.equal(check(VISITOR).allowed, true)
})

test("each caller has their own allowance", () => {
  const clock = { time: 0 }
  const check = limiterAt(clock)
  for (let request = 0; request < LIMIT; request++) check(VISITOR)

  assert.equal(check(VISITOR).allowed, false)
  assert.equal(check(OTHER_VISITOR).allowed, true)
})
