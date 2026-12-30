"use client"

import { createContext, useContext } from "react"
import { citationNumber, type Source } from "@/lib/learn/sources"

/**
 * Keeps a section or source that a link jumps to clear of what is pinned above it: the navigation and the
 * pane switch on a narrow screen, nothing but a little air inside a pane that scrolls on its own (`xl`).
 */
export const ANCHOR_OFFSET = "scroll-mt-32 xl:scroll-mt-3"

/** The id of a source's entry in the page's Sources list. */
export const sourceAnchor = (sourceId: string) => `source-${sourceId}`

/**
 * How a lesson moves the reader to a part of the page. A lesson that can hide its article (a phone
 * showing the playground) provides one, so a citation link can bring the article back first.
 */
export interface LearnNavigation {
  goTo: (anchorId: string) => void
}

const LearnNavigationContext = createContext<LearnNavigation | null>(null)

export const LearnNavigationProvider = LearnNavigationContext.Provider

export const useLearnNavigation = () => useContext(LearnNavigationContext)

/** Numbered links to entries in the Sources list, e.g. [1][4]. */
export function Cite({ sources, ids }: { sources: readonly Source[]; ids: readonly string[] }) {
  const navigation = useLearnNavigation()

  return (
    <sup className="ml-0.5 whitespace-nowrap text-[0.7em] font-medium">
      {ids.map((sourceId) => {
        const source = sources.find((candidate) => candidate.id === sourceId)
        if (!source) return null
        const anchor = sourceAnchor(sourceId)

        return (
          <a
            key={sourceId}
            href={`#${anchor}`}
            aria-label={`Source ${citationNumber(sources, sourceId)}: ${source.authors}, ${source.title}`}
            className="rounded px-0.5 text-accent underline-offset-2 hover:underline dark:text-sky-400"
            onClick={(event) => {
              if (!navigation) return
              event.preventDefault()
              navigation.goTo(anchor)
            }}
          >
            [{citationNumber(sources, sourceId)}]
          </a>
        )
      })}
    </sup>
  )
}
