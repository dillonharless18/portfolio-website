import { test } from "node:test"
import assert from "node:assert/strict"
import { exercises } from "../lib/learn/exercises"
import { authorSurnames, citationNumber } from "../lib/learn/sources"
import type { Source } from "../lib/learn/sources"

// The user's rule for Learn: several real sources per exercise, including ones that disagree.
const MIN_SOURCES = 3

const source = (id: string, authors: string): Source => ({
  id,
  authors,
  title: "A title",
  year: 2000,
  published: "Somewhere",
  url: "https://example.com/",
  citedFor: "A point",
  stance: "context",
})

test("every exercise is built from several sources", () => {
  for (const exercise of exercises) {
    assert.ok(exercise.sources.length >= MIN_SOURCES, `${exercise.slug} has ${exercise.sources.length} sources`)
  }
})

test("every exercise includes a source that argues against its subject", () => {
  for (const exercise of exercises) {
    assert.ok(
      exercise.sources.some((each) => each.stance === "against"),
      `${exercise.slug} has no dissenting source`,
    )
  }
})

test("every source says who wrote it, where to read it and what it is cited for", () => {
  for (const exercise of exercises) {
    const ids = exercise.sources.map((each) => each.id)
    assert.equal(new Set(ids).size, ids.length, `${exercise.slug} repeats a source id`)

    for (const each of exercise.sources) {
      assert.ok(each.authors && each.title && each.citedFor, `${each.id} is incomplete`)
      assert.match(each.url, /^https?:\/\//, `${each.id} has no link`)
    }
  }
})

test("a source is cited by its position in the list, counting from one", () => {
  const list = [source("first", "Ada Lovelace"), source("second", "Alan Turing")]

  assert.equal(citationNumber(list, "second"), 2)
})

test("authors are listed by the first author's surname, once each", () => {
  const list = [
    source("a", "Robert C. Martin"),
    source("b", "Steve Freeman, Nat Pryce"),
    source("c", "Robert C. Martin"),
  ]

  assert.deepEqual(authorSurnames(list), ["Martin", "Freeman"])
})
