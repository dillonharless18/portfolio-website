import { test } from "node:test"
import assert from "node:assert/strict"
import { generateChunks } from "../lib/ai/chunks"

test("each line of a knowledge entry becomes one chunk", () => {
  const entry = "Dillon co-founded CloudFruit.\nHe led three offshore developers."

  assert.deepEqual(generateChunks(entry), ["Dillon co-founded CloudFruit.", "He led three offshore developers."])
})

test("periods inside a line do not split it", () => {
  const entry = "Built ASP.NET Core and Next.js apps. Cut test time from 8.5 to under 5 minutes."

  assert.deepEqual(generateChunks(entry), [entry])
})

test("blank lines and surrounding whitespace are dropped", () => {
  const entry = "\n  First fact.  \n\n\r\n\tSecond fact.\n\n"

  assert.deepEqual(generateChunks(entry), ["First fact.", "Second fact."])
})

test("an entry with no text yields no chunks", () => {
  assert.deepEqual(generateChunks("  \n \n"), [])
})
