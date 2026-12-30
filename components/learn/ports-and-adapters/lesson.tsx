"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { LearnNavigationProvider } from "@/components/learn/cite"
import { cn } from "@/lib/utils"
import { scenarios } from "@/lib/learn/ports-and-adapters/data"
import { Article } from "./article"
import { Playground } from "./playground"

type Pane = "article" | "playground"

const PANES: { id: Pane; label: string }[] = [
  { id: "article", label: "Article" },
  { id: "playground", label: "Playground" },
]

// From this width up the article and the playground sit side by side (Tailwind's `xl`).
const SIDE_BY_SIDE = "(min-width: 1280px)"

const isSideBySide = () => window.matchMedia(SIDE_BY_SIDE).matches

/**
 * The ports-and-adapters page: an article that argues both sides and a playground that tests them.
 * Side by side on a wide screen; on a narrow one a switch shows one at a time and each keeps its place.
 */
export function PortsAndAdaptersLesson() {
  const [pane, setPane] = useState<Pane>("article")
  const [activeScenarioId, setActiveScenarioId] = useState(scenarios[0].id)
  const playgroundRef = useRef<HTMLDivElement>(null)
  // Where the reader was in each pane, so switching back does not lose their place.
  const scrollPositions = useRef<Record<Pane, number>>({ article: 0, playground: 0 })
  // Where to land after the next pane switch, when the switch was made to show a particular part.
  const pendingAnchor = useRef<string | null>(null)

  const showPane = useCallback(
    (next: Pane, anchorId: string | null = null) => {
      if (next === pane) {
        if (anchorId) document.getElementById(anchorId)?.scrollIntoView({ block: "start" })
        return
      }
      scrollPositions.current[pane] = window.scrollY
      pendingAnchor.current = anchorId
      setPane(next)
    },
    [pane],
  )

  // Runs once the newly shown pane is on screen.
  useEffect(() => {
    const anchorId = pendingAnchor.current
    pendingAnchor.current = null
    if (anchorId) {
      document.getElementById(anchorId)?.scrollIntoView({ block: "start" })
      return
    }
    if (!isSideBySide()) window.scrollTo({ top: scrollPositions.current[pane], behavior: "instant" })
  }, [pane])

  const tryScenario = (scenarioId: string) => {
    setActiveScenarioId(scenarioId)
    if (isSideBySide()) {
      playgroundRef.current?.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    scrollPositions.current.playground = 0
    showPane("playground")
  }

  return (
    <LearnNavigationProvider value={{ goTo: (anchorId) => showPane("article", anchorId) }}>
      <div className="mx-auto w-full max-w-[1600px] px-4 pt-16 pb-16 sm:px-6 lg:px-8">
        <div
          role="group"
          aria-label="Show"
          className="sticky top-16 z-30 -mx-4 flex gap-1 border-b bg-background/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 xl:hidden"
        >
          {PANES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={pane === id}
              onClick={() => showPane(id)}
              className={cn(
                "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent",
                pane === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="pt-6 xl:grid xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] xl:gap-8 2xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] 2xl:gap-10">
          <div className={cn(pane !== "article" && "hidden xl:block")}>
            <Article activeScenarioId={activeScenarioId} onTry={tryScenario} />
          </div>

          <div
            ref={playgroundRef}
            className={cn(
              pane !== "playground" && "hidden xl:block",
              "xl:sticky xl:top-20 xl:max-h-[calc(100dvh-5.5rem)] xl:self-start xl:overflow-y-auto xl:pr-1 xl:pb-1",
            )}
          >
            <Playground activeScenarioId={activeScenarioId} onScenarioChange={setActiveScenarioId} />
          </div>
        </div>
      </div>
    </LearnNavigationProvider>
  )
}
