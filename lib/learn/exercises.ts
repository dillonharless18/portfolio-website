// The exercises listed on /learn. To add one: build its page under app/learn/<slug>/ and add it here
// with the sources it is built from. The index shows those sources, and a test fails without them.

import type { Source } from "./sources"
import { sources as portsAndAdaptersSources } from "./ports-and-adapters/data"

export interface Exercise {
  slug: string
  title: string
  /** The question the exercise answers. */
  question: string
  summary: string
  topics: string[]
  sources: Source[]
}

export const exercises: Exercise[] = [
  {
    slug: "ports-and-adapters",
    title: "Ports and adapters",
    question: "When is an interface worth its cost?",
    summary:
      "Rearrange the files of a small order service, then change its payment provider, test it without a database and add a feature. Count the files each change touches, with interfaces in between and without.",
    topics: ["Hexagonal architecture", "Dependency inversion", "Testing"],
    sources: portsAndAdaptersSources,
  },
]
