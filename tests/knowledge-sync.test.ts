import { test } from "node:test"
import assert from "node:assert/strict"
import { chunkId, knowledgeEntries, planSync } from "../lib/ai/knowledge-sync"

test("knowledge entries are the lines that start with a dash", () => {
  const file = "# Title\n\nSome notes for the author.\n\n## Section\n\n- First fact about .NET.\n-   Second fact  \n\n-\n"

  assert.deepEqual(knowledgeEntries(file), ["First fact about .NET.", "Second fact"])
})

test("a chunk's id is stable, depends on its content, and carries its source", () => {
  assert.equal(chunkId("resume", "Built the product"), chunkId("resume", "Built the product"))
  assert.notEqual(chunkId("resume", "Built the product"), chunkId("resume", "Built the product."))
  assert.match(chunkId("resume", "Built the product"), /^resume:[0-9a-f]{16}$/)
  assert.match(chunkId("knowledge", "Built the product"), /^knowledge:[0-9a-f]{16}$/)
})

const wanted = (source: "resume" | "knowledge", content: string) => ({ id: chunkId(source, content), content })

test("chunks missing from the database are inserted and ones already there are left alone", () => {
  const kept = wanted("resume", "Kept")
  const added = wanted("knowledge", "Added")

  const plan = planSync([kept, added], [kept.id])

  assert.deepEqual(plan.toInsert, [added])
  assert.deepEqual(plan.toDelete, [])
})

test("loader-made rows that are no longer wanted are deleted", () => {
  const stale = chunkId("resume", "An old bullet")

  assert.deepEqual(planSync([], [stale]).toDelete, [stale])
})

test("rows added by hand are never deleted", () => {
  const handAdded = "V1StGXR8_Z5jdHi6B-myT"

  assert.deepEqual(planSync([], [handAdded]).toDelete, [])
})

test("the same chunk wanted twice is inserted once", () => {
  const chunk = wanted("knowledge", "Said twice")

  assert.deepEqual(planSync([chunk, chunk], []).toInsert, [chunk])
})
