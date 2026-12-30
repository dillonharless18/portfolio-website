import { test } from "node:test"
import assert from "node:assert/strict"
import { adminSessionValue, isAdminSession, isValidAdminToken } from "../lib/admin-session"

const ADMIN_TOKEN = "correct-admin-token-for-tests"
const OTHER_TOKEN = "some-other-admin-token"

test("the session cookie issued for the admin token is accepted", () => {
  assert.equal(isAdminSession(adminSessionValue(ADMIN_TOKEN), ADMIN_TOKEN), true)
})

test("a hand-set cookie value of '1' is not an admin session", () => {
  assert.equal(isAdminSession("1", ADMIN_TOKEN), false)
})

test("a session issued for a different admin token is rejected", () => {
  assert.equal(isAdminSession(adminSessionValue(OTHER_TOKEN), ADMIN_TOKEN), false)
})

test("the admin token itself is not a valid session cookie", () => {
  assert.equal(isAdminSession(ADMIN_TOKEN, ADMIN_TOKEN), false)
})

test("no cookie is not an admin session", () => {
  assert.equal(isAdminSession(undefined, ADMIN_TOKEN), false)
})

test("nobody is admin when no admin token is configured", () => {
  assert.equal(isAdminSession("1", undefined), false)
  assert.equal(isAdminSession("", undefined), false)
  assert.equal(isAdminSession(adminSessionValue(ADMIN_TOKEN), ""), false)
})

test("sign-in accepts only the exact admin token", () => {
  assert.equal(isValidAdminToken(ADMIN_TOKEN, ADMIN_TOKEN), true)
  assert.equal(isValidAdminToken(OTHER_TOKEN, ADMIN_TOKEN), false)
  assert.equal(isValidAdminToken(ADMIN_TOKEN + "x", ADMIN_TOKEN), false)
})

test("sign-in with a missing token fails even when no admin token is configured", () => {
  // Before the fix, `undefined !== undefined` was false, so an empty request body signed in.
  assert.equal(isValidAdminToken(undefined, undefined), false)
  assert.equal(isValidAdminToken("", ""), false)
  assert.equal(isValidAdminToken(undefined, ADMIN_TOKEN), false)
})
