// A published work that a Learn exercise is built from. Every claim an exercise makes about its
// subject points at one of these, so add a source here only after reading it.

export type Stance = "for" | "against" | "context"

export interface Source {
  id: string
  authors: string
  title: string
  year: number
  /** Where it appeared, e.g. a journal, a blog or a course. */
  published: string
  /** The part of the work the exercise relies on, when it is not the whole piece. */
  section?: string
  url: string
  /** What the exercise takes from it, in the exercise's own words. */
  citedFor: string
  /** Which side of the exercise's question the work argues, or "context" for background. */
  stance: Stance
}

export const stanceLabels: Record<Stance, string> = {
  for: "The case for",
  against: "The case against",
  context: "Background",
}

/** The number a source is cited by on the page: its position in the exercise's list. */
export const citationNumber = (sources: readonly Source[], sourceId: string) =>
  sources.findIndex((source) => source.id === sourceId) + 1

/** "Cockburn, Martin, Fowler": each first author's surname once, in order of first appearance. */
export const authorSurnames = (sources: readonly Source[]) => {
  const surnames = sources.map((source) => {
    const firstAuthor = source.authors.split(",")[0].trim()
    return firstAuthor.split(" ").at(-1) ?? firstAuthor
  })
  return [...new Set(surnames)]
}
