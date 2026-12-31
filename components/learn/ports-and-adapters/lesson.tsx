"use client"

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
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

const watchSideBySide = (onChange: () => void) => {
  const query = window.matchMedia(SIDE_BY_SIDE)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** Whether the two panes are side by side. False while the page is rendered on the server. */
const useSideBySide = () => useSyncExternalStore(watchSideBySide, isSideBySide, () => false)

const scrollToAnchor = (anchorId: string) => document.getElementById(anchorId)?.scrollIntoView({ block: "start" })

const ARTICLE_PANE_ID = "lesson-article"

/**
 * The ports-and-adapters page: an article that argues both sides and a playground that tests them.
 *
 * Side by side on a wide screen, each in a pane with its own scroll, and the article can be collapsed to a
 * rail so the playground gets the width. On a narrow screen a switch shows one at a time and each keeps its
 * place.
 */
export function PortsAndAdaptersLesson() {
  const [pane, setPane] = useState<Pane>("article")
  const [articleCollapsed, setArticleCollapsed] = useState(false)
  const [activeScenarioId, setActiveScenarioId] = useState(scenarios[0].id)
  // Counts the article's "Try it" clicks, so the playground can answer one that changes nothing else.
  const [tryCount, setTryCount] = useState(0)
  const sideBySide = useSideBySide()
  const articleRef = useRef<HTMLDivElement>(null)
  const playgroundRef = useRef<HTMLDivElement>(null)
  // Where the reader was in each pane on a narrow screen, so switching back does not lose their place.
  const scrollPositions = useRef<Record<Pane, number>>({ article: 0, playground: 0 })
  // Where the reader was in the article when they collapsed it.
  const collapsedArticleScroll = useRef(0)
  // Where to land once the article is back on screen, when it was brought back to show a particular part.
  const pendingAnchor = useRef<string | null>(null)
  // Set when the collapse button was used, so the keyboard stays on the button that replaces it.
  const refocusToggle = useRef(false)

  const showPane = useCallback(
    (next: Pane, anchorId: string | null = null) => {
      if (next === pane) {
        if (anchorId) scrollToAnchor(anchorId)
        return
      }
      scrollPositions.current[pane] = window.scrollY
      pendingAnchor.current = anchorId
      setPane(next)
    },
    [pane],
  )

  // Runs once the newly shown pane is on screen (narrow screens).
  useEffect(() => {
    if (isSideBySide()) return
    const anchorId = pendingAnchor.current
    pendingAnchor.current = null
    if (anchorId) {
      scrollToAnchor(anchorId)
      return
    }
    window.scrollTo({ top: scrollPositions.current[pane], behavior: "instant" })
  }, [pane])

  // Runs once the article has been collapsed or expanded (wide screens).
  useEffect(() => {
    if (refocusToggle.current) {
      refocusToggle.current = false
      document.querySelector<HTMLButtonElement>("[data-article-toggle]")?.focus()
    }
    if (articleCollapsed) return
    const anchorId = pendingAnchor.current
    pendingAnchor.current = null
    if (anchorId) {
      scrollToAnchor(anchorId)
      return
    }
    articleRef.current?.scrollTo({ top: collapsedArticleScroll.current, behavior: "instant" })
  }, [articleCollapsed])

  const toggleArticle = () => {
    if (!articleCollapsed) collapsedArticleScroll.current = articleRef.current?.scrollTop ?? 0
    refocusToggle.current = true
    setArticleCollapsed(!articleCollapsed)
  }

  /** Brings a part of the article into view, opening the article first if it is hidden. */
  const goTo = (anchorId: string) => {
    if (!isSideBySide()) {
      showPane("article", anchorId)
      return
    }
    if (articleCollapsed) {
      pendingAnchor.current = anchorId
      setArticleCollapsed(false)
      return
    }
    scrollToAnchor(anchorId)
  }

  const tryScenario = (scenarioId: string) => {
    setActiveScenarioId(scenarioId)
    setTryCount((count) => count + 1)
    if (isSideBySide()) {
      playgroundRef.current?.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    scrollPositions.current.playground = 0
    showPane("playground")
  }

  // A pane that scrolls on its own takes keyboard focus, so the arrow keys and the space bar scroll it.
  const scrollPaneProps = sideBySide ? { tabIndex: 0, role: "region" } : {}
  const scrollPaneClass =
    "outline-none xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain xl:rounded-md xl:focus-visible:ring-2 xl:focus-visible:ring-accent/60"

  return (
    <LearnNavigationProvider value={{ goTo }}>
      <div className="mx-auto w-full max-w-[1600px] px-4 pt-16 pb-16 sm:px-6 lg:px-8 xl:pb-0">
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

        {/* From `xl` up the page itself does not scroll: the two panes fill the height under the navigation. */}
        <div
          className={cn(
            "pt-6 xl:grid xl:h-[calc(100dvh-4rem)] xl:grid-rows-[minmax(0,1fr)] xl:pt-0",
            articleCollapsed
              ? "xl:grid-cols-[2.75rem_minmax(0,1fr)] xl:gap-4"
              : "xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] xl:gap-8 2xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] 2xl:gap-10",
          )}
        >
          <div className={cn(pane !== "article" && "hidden", "xl:flex xl:min-h-0 xl:flex-col")}>
            <ArticleToggle collapsed={articleCollapsed} onToggle={toggleArticle} />

            <div
              id={ARTICLE_PANE_ID}
              ref={articleRef}
              aria-label={sideBySide ? "Article" : undefined}
              {...scrollPaneProps}
              className={cn(scrollPaneClass, "xl:flex-1 xl:scroll-smooth xl:pr-3 xl:pb-6", articleCollapsed && "xl:hidden")}
            >
              <Article activeScenarioId={activeScenarioId} onTry={tryScenario} />
            </div>
          </div>

          <div
            ref={playgroundRef}
            aria-label={sideBySide ? "Playground pane" : undefined}
            {...scrollPaneProps}
            className={cn(pane !== "playground" && "hidden xl:block", scrollPaneClass, "xl:pt-4 xl:pr-1 xl:pb-6")}
          >
            <Playground
              activeScenarioId={activeScenarioId}
              onScenarioChange={setActiveScenarioId}
              attention={tryCount}
            />
          </div>
        </div>
      </div>
    </LearnNavigationProvider>
  )
}

/** Collapses the article to a rail and expands it again. Only shown when the panes are side by side. */
function ArticleToggle({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const buttonClass =
    "text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"

  if (collapsed) {
    return (
      <button
        type="button"
        data-article-toggle
        aria-expanded={false}
        aria-controls={ARTICLE_PANE_ID}
        aria-label="Expand article"
        onClick={onToggle}
        className={cn(
          buttonClass,
          "my-4 hidden flex-1 flex-col items-center gap-3 rounded-md border bg-muted/20 py-3 hover:bg-muted/40 xl:flex",
        )}
      >
        <PanelLeftOpen aria-hidden className="size-4 shrink-0" />
        <span aria-hidden className="[writing-mode:vertical-rl]">
          Article
        </span>
      </button>
    )
  }

  return (
    <div className="hidden justify-end pt-3 pb-1 xl:flex">
      <button
        type="button"
        data-article-toggle
        aria-expanded
        aria-controls={ARTICLE_PANE_ID}
        aria-label="Collapse article"
        onClick={onToggle}
        className={cn(buttonClass, "inline-flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-muted/40")}
      >
        <PanelLeftClose aria-hidden className="size-4" />
        Collapse
      </button>
    </div>
  )
}
