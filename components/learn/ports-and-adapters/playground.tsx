"use client"

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react"
import { RotateCcw, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Cite, useLearnNavigation } from "@/components/learn/cite"
import { useDragAutoScroll } from "@/components/learn/use-drag-auto-scroll"
import { cn } from "@/lib/utils"
import { scenarios, seams, sources, tiles, zones } from "@/lib/learn/ports-and-adapters/data"
import {
  boardTiles,
  dependencyEdges,
  designCost,
  directDesign,
  evaluateScenario,
  findTile,
  isOnBoard,
  placeTile,
  removeTile,
  toolboxTiles,
} from "@/lib/learn/ports-and-adapters/engine"
import { designNotices, placementMessage } from "@/lib/learn/ports-and-adapters/messages"
import type { Design, Edge, Scenario, ScenarioResult, Tile, Zone } from "@/lib/learn/ports-and-adapters/model"
import { DependencyArrows, type Arrow } from "./dependency-arrows"
import { TileCard, type TileDependencies, type TileMark } from "./tile-card"

type DropTarget = Zone | "toolbox"

interface Message {
  text: string
  tone: "info" | "refused"
}

const startingCost = designCost(directDesign)

const tileName = (tileId: string, extraTiles: Tile[]) =>
  (tiles.find((tile) => tile.id === tileId) ?? extraTiles.find((tile) => tile.id === tileId))?.name ?? tileId

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

/** What the active scenario does to each tile, for the badge on the tile. */
const marksFor = (result: ScenarioResult | null): Map<string, TileMark> => {
  const marks = new Map<string, TileMark>()
  if (!result) return marks
  for (const tileId of result.retired) marks.set(tileId, "retired")
  for (const tileId of result.liveSystems) marks.set(tileId, "live")
  for (const impact of result.impacts) marks.set(impact.tileId, impact.change)
  return marks
}

/** The names each tile uses and implements, for the line at the foot of the tile. */
const dependenciesFor = (edges: Edge[], extraTiles: Tile[]): Map<string, TileDependencies> => {
  const dependencies = new Map<string, TileDependencies>()
  for (const edge of edges) {
    if (edge.kind === "wires") continue
    const entry = dependencies.get(edge.from) ?? { uses: [], implements: [] }
    entry[edge.kind].push(tileName(edge.to, extraTiles))
    dependencies.set(edge.from, entry)
  }
  return dependencies
}

const isCoreToVendor = (edge: Edge, extraTiles: Tile[]) => {
  const all = [...tiles, ...extraTiles]
  const from = all.find((tile) => tile.id === edge.from)
  const to = all.find((tile) => tile.id === edge.to)
  return edge.kind === "uses" && from?.home === "core" && to?.kind === "vendor"
}

// How long the scenario panel stays outlined after the article sends the reader to it.
const SCENARIO_HIGHLIGHT_MS = 1400

interface PlaygroundProps {
  activeScenarioId: string
  onScenarioChange: (scenarioId: string) => void
  /**
   * Goes up each time the article's "Try it" sends the reader here. The scenario panel is outlined for a
   * moment in answer, because the scenario asked for may already be the one showing.
   */
  attention: number
}

/** The board: move tiles between zones and watch what a change scenario touches. */
export function Playground({ activeScenarioId, onScenarioChange, attention }: PlaygroundProps) {
  const [scenarioHighlighted, setScenarioHighlighted] = useState(false)
  const [design, setDesign] = useState<Design>(directDesign)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [message, setMessage] = useState<Message | null>(null)
  // The tile to put keyboard focus back on once it has been moved or the move was cancelled.
  const [refocusId, setRefocusId] = useState<string | null>(null)
  const playgroundRef = useRef<HTMLElement>(null)
  const countsBarRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const placementBarRef = useRef<HTMLDivElement>(null)
  // Whether the visitor last used the keyboard. A keyboard user's view follows the moved tile; a tap leaves it alone.
  const usedKeyboard = useRef(false)

  const scenario = scenarios.find((candidate) => candidate.id === activeScenarioId) ?? scenarios[0]
  const result = useMemo(() => evaluateScenario(scenario, design), [scenario, design])
  const baseline = useMemo(() => evaluateScenario(scenario, directDesign), [scenario])
  const cost = designCost(design)
  const notices = designNotices(design)
  const isBlocked = result.openPorts.length > 0

  useEffect(() => {
    if (attention === 0) return
    setScenarioHighlighted(true)
    const timer = window.setTimeout(() => setScenarioHighlighted(false), SCENARIO_HIGHLIGHT_MS)
    return () => window.clearTimeout(timer)
  }, [attention])

  // A message describes the last move, so it goes when the visitor turns to another scenario.
  useEffect(() => {
    setMessage(null)
  }, [activeScenarioId])

  const edges = useMemo(() => [...dependencyEdges(design), ...result.ghostEdges], [design, result])
  const marks = marksFor(result)
  const dependencies = dependenciesFor(edges, result.ghosts)
  const arrows: Arrow[] = useMemo(
    () =>
      edges
        .filter((edge) => edge.kind !== "wires")
        .map((edge) => ({
          from: edge.from,
          to: edge.to,
          kind: edge.kind,
          tone: result.ghostEdges.includes(edge)
            ? "scenario"
            : isCoreToVendor(edge, result.ghosts)
              ? "warning"
              : "plain",
        })),
    [edges, result],
  )

  // A held tile scrolls the playground when it nears the top or bottom, so the toolbox or a far zone can be reached.
  useDragAutoScroll(draggingId !== null, playgroundRef, countsBarRef)

  const selectedTile = selectedId ? findTile(selectedId) : null
  const movingTile = selectedTile ?? (draggingId ? findTile(draggingId) : null)
  const isMovingFromToolbox = movingTile !== null && !isOnBoard(design, movingTile)

  // Selecting a tile opens the placement bar; put the keyboard there.
  useEffect(() => {
    if (selectedId) placementBarRef.current?.querySelector<HTMLButtonElement>("button")?.focus()
  }, [selectedId])

  useEffect(() => {
    if (!refocusId) return
    document
      .querySelector<HTMLButtonElement>(`[data-move-tile="${refocusId}"]`)
      ?.focus({ preventScroll: !usedKeyboard.current })
    setRefocusId(null)
  }, [refocusId])

  /** Drops the selection without moving the tile, and puts the keyboard back on it. */
  const cancelMove = () => {
    setRefocusId(selectedId)
    setSelectedId(null)
  }

  useEffect(() => {
    if (!selectedId) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") cancelMove()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [selectedId])

  const move = (tileId: string, target: DropTarget) => {
    const tile = findTile(tileId)

    if (target === "toolbox") {
      if (isOnBoard(design, tile)) {
        setDesign(removeTile(design, tileId))
        setMessage({ tone: "info", text: `${tile.name} is back in the toolbox.` })
      }
      setSelectedId(null)
      setRefocusId(tileId)
      return
    }

    const placement = placeTile(design, tileId, target)
    if (!placement.ok) {
      // Keep the tile selected so the player can try another zone.
      setMessage({ tone: "refused", text: placement.reason })
      return
    }
    setDesign(placement.design)
    setMessage({ tone: "info", text: placementMessage(placement.design, tileId) })
    setSelectedId(null)
    setRefocusId(tileId)
  }

  const reset = () => {
    setDesign(directDesign)
    setSelectedId(null)
    setMessage({ tone: "info", text: "Back to direct calls: every port and adapter is in the toolbox." })
  }

  const dragHandlers = (target: DropTarget) => {
    // Accepting on both events lets a quick drop land: the browser asks on entry and again while hovering.
    const accept = (event: DragEvent<HTMLElement>) => {
      if (!draggingId && !event.dataTransfer.types.includes("text/plain")) return
      event.preventDefault()
      event.dataTransfer.dropEffect = "move"
      if (dropTarget !== target) setDropTarget(target)
    }
    return {
      onDragEnter: accept,
      onDragOver: accept,
      onDragLeave: (event: DragEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropTarget(null)
      },
      onDrop: (event: DragEvent<HTMLElement>) => {
        event.preventDefault()
        const tileId = draggingId ?? event.dataTransfer.getData("text/plain")
        setDropTarget(null)
        setDraggingId(null)
        if (tileId) move(tileId, target)
      },
    }
  }

  const renderTile = (tile: Tile, options: { ghost?: boolean; inBoard?: boolean; className?: string } = {}) => (
    <TileCard
      key={tile.id}
      tile={tile}
      movable={Boolean(tile.optional)}
      selected={selectedId === tile.id}
      mark={marks.get(tile.id)}
      ghost={options.ghost}
      dependencies={dependencies.get(tile.id)}
      // On the wide board the arrows say this; keep the line for screen readers.
      dependenciesClassName={options.inBoard ? "@3xl:sr-only" : undefined}
      className={options.className}
      onSelect={(tileId) => {
        setMessage(null)
        setSelectedId(selectedId === tileId ? null : tileId)
      }}
      onReturn={tile.optional && isOnBoard(design, tile) ? (tileId) => move(tileId, "toolbox") : undefined}
      onDragStart={(tileId, event) => {
        event.dataTransfer.setData("text/plain", tileId)
        event.dataTransfer.effectAllowed = "move"
        // Chrome cancels a drag if the page re-renders while it is starting, so update after the event.
        window.setTimeout(() => {
          setDraggingId(tileId)
          setSelectedId(null)
          setMessage(null)
        }, 0)
      }}
      onDragEnd={() => {
        setDraggingId(null)
        setDropTarget(null)
      }}
      onHoverChange={setHoveredId}
    />
  )

  const onBoard = boardTiles(design)
  const inToolbox = toolboxTiles(design)
  const wiringTiles = onBoard.filter((tile) => tile.home === "wiring")
  const tilesIn = (zone: Zone, seamId?: string) => [
    ...onBoard.filter((tile) => tile.home === zone && tile.seamId === seamId).map((tile) => renderTile(tile, { inBoard: true })),
    ...result.ghosts
      .filter((tile) => tile.home === zone && tile.seamId === seamId)
      .map((tile) => renderTile(tile, { ghost: true, inBoard: true })),
  ]

  return (
    <section
      ref={playgroundRef}
      aria-label="Playground"
      className="space-y-4"
      onKeyDownCapture={() => {
        usedKeyboard.current = true
      }}
      onPointerDownCapture={() => {
        usedKeyboard.current = false
      }}
    >
      <ScenarioPanel
        scenario={scenario}
        result={result}
        baseline={baseline}
        notices={notices}
        isBlocked={isBlocked}
        isStartingDesign={design.placed.length === 0}
        highlighted={scenarioHighlighted}
        onScenarioChange={onScenarioChange}
      />

      {/* The counts stay in view while the board scrolls, so a move shows its effect at once. */}
      <div
        ref={countsBarRef}
        aria-live="polite"
        className="sticky top-[7.25rem] z-30 rounded-lg border bg-background/95 px-3 py-2 shadow-sm backdrop-blur xl:top-0"
      >
        {isBlocked ? (
          <p className="rounded-md border border-amber-500 bg-amber-500/10 px-2.5 py-1.5 text-sm">
            <span className="font-semibold">Finish the design first.</span> {notices[0]}
          </p>
        ) : (
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <Tally label="Your design" result={result} isTest={scenario.kind === "test-in-isolation"} isCurrent />
            <Tally label="Direct calls (the start)" result={baseline} isTest={scenario.kind === "test-in-isolation"} />
          </div>
        )}
      </div>

      {/* Toolbox */}
      <section
        aria-label="Toolbox"
        {...dragHandlers("toolbox")}
        onClick={() => selectedId && isOnBoard(design, findTile(selectedId)) && move(selectedId, "toolbox")}
        className={cn(
          "rounded-xl border border-dashed p-2 transition-colors",
          dropTarget === "toolbox" && "border-accent bg-accent/10",
        )}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 px-1 pb-2">
          <h3 className="text-sm font-semibold">Toolbox</h3>
          <p className="text-xs text-muted-foreground">
            Select a tile, then pick its zone. With a mouse you can also drag it.
          </p>
        </div>
        {inToolbox.length === 0 ? (
          <p className="px-1 pb-1 text-xs text-muted-foreground">
            Empty. Every port and adapter is on the board. A tile&rsquo;s return button, or a drag back here,
            takes it away.
          </p>
        ) : (
          <div className="flex gap-2 overflow-x-auto px-1 pt-2 pb-2">
            {inToolbox.map((tile) => renderTile(tile, { className: "w-56 shrink-0" }))}
          </div>
        )}
      </section>

      {/* Board */}
      <div className="@container">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-2">
          <dl className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
            <Meter label="Files you maintain" value={cost.files} start={startingCost.files} />
            <Meter
              label="Arrows from core to vendors"
              value={cost.coreToVendorArrows}
              start={startingCost.coreToVendorArrows}
            />
          </dl>
          <Button variant="ghost" size="sm" onClick={reset} disabled={design.placed.length === 0} className="h-7 text-xs">
            <RotateCcw className="size-3.5" />
            Start again
          </Button>
        </div>

        <div
          ref={boardRef}
          className="relative isolate grid gap-3 @3xl:grid-cols-4 @3xl:grid-rows-[auto_repeat(4,auto)] @3xl:gap-x-9 @3xl:gap-y-0 @3xl:pl-5"
        >
          <DependencyArrows boardRef={boardRef} arrows={arrows} emphasisedTileId={hoveredId ?? selectedId} />

          {zones.map((zone) => {
            const isRightZone = movingTile?.home === zone.id
            const isEmpty = tilesIn(zone.id).length + seams.flatMap((seam) => tilesIn(zone.id, seam.id)).length === 0

            return (
              <section
                key={zone.id}
                aria-label={`${zone.name} zone`}
                {...dragHandlers(zone.id)}
                onClick={() => selectedId && isMovingFromToolbox && move(selectedId, zone.id)}
                className={cn(
                  "flex flex-col gap-2 rounded-xl border bg-muted/10 p-2 transition-colors dark:bg-muted/20",
                  "@3xl:row-span-5 @3xl:grid @3xl:grid-rows-subgrid @3xl:gap-y-2",
                  isMovingFromToolbox && "border-accent/60",
                  isMovingFromToolbox && selectedId && "cursor-pointer",
                  dropTarget === zone.id && (isRightZone ? "border-accent bg-accent/10" : "border-accent bg-muted/30"),
                )}
              >
                <header className="px-1 @3xl:row-start-1">
                  <h3 className="text-sm font-semibold">{zone.name}</h3>
                  <p className="text-[11px] leading-snug text-muted-foreground">{zone.description}</p>
                </header>

                {zone.id === "core" ? (
                  <div className="flex flex-col gap-2 @md:grid @md:grid-cols-2 @3xl:row-span-4 @3xl:flex @3xl:flex-col @3xl:gap-3">
                    {tilesIn("core")}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 @md:grid @md:grid-cols-2 @3xl:contents">
                    {isEmpty && (
                      <p className="rounded-lg border border-dashed px-2 py-3 text-center text-[11px] text-muted-foreground @md:col-span-2 @3xl:row-start-2">
                        Nothing here yet.
                      </p>
                    )}
                    {seams.map((seam, index) => {
                      const cell = tilesIn(zone.id, seam.id)
                      if (cell.length === 0) return null
                      return (
                        <div key={seam.id} className="flex flex-col gap-2" style={{ gridRowStart: index + 2 }}>
                          {cell}
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            )
          })}
        </div>

        <ul className="mt-2 hidden flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground @3xl:flex">
          <li>
            <LegendLine /> uses
          </li>
          <li>
            <LegendLine dashed /> implements
          </li>
          <li>
            <LegendLine className="text-red-600 dark:text-red-400" /> business rules that depend on a vendor
          </li>
          <li>
            <LegendLine className="text-sky-600 dark:text-sky-400" /> added by the scenario
          </li>
        </ul>
      </div>

      {/* Wiring */}
      <section aria-label="Wiring" className="rounded-xl border bg-muted/10 p-2 dark:bg-muted/20">
        <header className="px-1 pb-2">
          <h3 className="text-sm font-semibold">Wiring</h3>
          <p className="text-[11px] leading-snug text-muted-foreground">
            The one file that knows every concrete class. Its arrows are left out so the picture stays readable.
          </p>
        </header>
        <div className="grid gap-2 @md:grid-cols-2">{wiringTiles.map((tile) => renderTile(tile))}</div>
      </section>

      {/* Messages and the placement bar stay on screen while the board scrolls. */}
      <div className="pointer-events-none sticky bottom-2 z-40 flex flex-col items-center gap-2">
        <div aria-live="polite" role="status" className="pointer-events-auto w-full max-w-2xl empty:hidden">
          {message && (
            <div
              className={cn(
                "flex items-start gap-2 rounded-lg border bg-background px-3 py-2 text-sm shadow-lg",
                message.tone === "refused" && "border-amber-500",
              )}
            >
              <p className="flex-1">
                {message.tone === "refused" && <span className="font-semibold">Not there. </span>}
                {message.text}
              </p>
              <button
                type="button"
                onClick={() => setMessage(null)}
                className="rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
                <span className="sr-only">Dismiss message</span>
              </button>
            </div>
          )}
        </div>

        {selectedTile && (
          <div
            ref={placementBarRef}
            role="group"
            aria-label={`Move ${selectedTile.name}`}
            className="pointer-events-auto flex w-full max-w-2xl flex-wrap items-center gap-2 rounded-lg border bg-background p-2 shadow-lg"
          >
            <span className="px-1 text-sm">
              Put <span className="font-mono font-semibold">{selectedTile.name}</span> in
            </span>
            {isOnBoard(design, selectedTile) ? (
              <Button size="sm" variant="outline" onClick={() => move(selectedTile.id, "toolbox")}>
                Toolbox
              </Button>
            ) : (
              zones.map((zone) => (
                <Button key={zone.id} size="sm" variant="outline" onClick={() => move(selectedTile.id, zone.id)}>
                  {zone.name}
                </Button>
              ))
            )}
            <Button size="sm" variant="ghost" className="ml-auto" onClick={cancelMove}>
              Cancel
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}

function Meter({ label, value, start }: { label: string; value: number; start: number }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <dt>{label}</dt>
      <dd className="font-mono text-sm font-semibold text-foreground">{value}</dd>
      {value !== start && <dd className="text-[11px]">(was {start})</dd>}
    </div>
  )
}

function LegendLine({ dashed = false, className }: { dashed?: boolean; className?: string }) {
  return (
    <svg aria-hidden width="26" height="8" className={cn("mr-1 inline-block align-middle", className)}>
      <line x1="0" y1="4" x2="19" y2="4" stroke="currentColor" strokeWidth="1.5" strokeDasharray={dashed ? "4 3" : undefined} />
      <polygon points="26,4 19,0.5 19,7.5" fill={dashed ? "none" : "currentColor"} stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}

interface ScenarioPanelProps {
  scenario: Scenario
  result: ScenarioResult
  baseline: ScenarioResult
  notices: string[]
  isBlocked: boolean
  isStartingDesign: boolean
  /** Outlined for a moment, to show where the article's "Try it" landed. */
  highlighted: boolean
  onScenarioChange: (scenarioId: string) => void
}

/** Pick a change, see what it touches in this design, and compare with where the design started. */
function ScenarioPanel({
  scenario,
  result,
  baseline,
  notices,
  isBlocked,
  isStartingDesign,
  highlighted,
  onScenarioChange,
}: ScenarioPanelProps) {
  const navigation = useLearnNavigation()
  const verdict = scenario.verdicts[result.outcome]

  return (
    <div
      data-scenario-panel
      className={cn(
        "rounded-xl border bg-card p-3 shadow-sm ring-primary transition-shadow duration-500",
        highlighted ? "ring-2" : "ring-0",
      )}
    >
      <div role="group" aria-label="Change scenarios" className="flex flex-wrap gap-1.5">
        {scenarios.map((each, index) => (
          <button
            key={each.id}
            type="button"
            aria-pressed={each.id === scenario.id}
            onClick={() => onScenarioChange(each.id)}
            className={cn(
              "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent",
              each.id === scenario.id
                ? "border-primary bg-primary text-primary-foreground"
                : "text-muted-foreground hover:border-primary/60 hover:text-foreground",
            )}
          >
            <span className="mr-1 font-mono opacity-70">{index + 1}</span>
            {each.title}
          </button>
        ))}
      </div>

      <p className="mt-3 text-sm font-medium">{scenario.prompt}</p>

      {!isBlocked && (
        <>
          {result.impacts.length > 0 && (
            <ul className="mt-3 space-y-1 text-xs">
              {result.impacts.map((impact) => (
                <li key={impact.tileId} className="flex gap-1.5">
                  <span className="shrink-0 font-mono font-semibold">{tileName(impact.tileId, result.ghosts)}</span>
                  <span className="text-muted-foreground">{scenario.reasons[impact.role]}</span>
                </li>
              ))}
            </ul>
          )}
          {result.liveSystems.length > 0 && (
            <p className="mt-3 text-xs text-muted-foreground">
              Must be running for the test:{" "}
              <span className="font-mono font-semibold text-foreground">
                {result.liveSystems.map((tileId) => tileName(tileId, [])).join(", ")}
              </span>
            </p>
          )}

          {verdict && (
            <p className="mt-3 border-t pt-3 text-sm leading-relaxed">
              {verdict.text}
              <Cite sources={sources} ids={verdict.sourceIds} />
              {scenario.note && <span className="mt-1.5 block text-muted-foreground">{scenario.note}</span>}
              {notices.length > 0 && <span className="mt-1.5 block text-muted-foreground">{notices.join(" ")}</span>}
              {isStartingDesign && (
                <span className="mt-1.5 block text-muted-foreground">
                  Now move tiles from the toolbox onto the board and watch these numbers.
                </span>
              )}
              <a
                href={`#${scenario.sectionId}`}
                onClick={(event) => {
                  if (!navigation) return
                  event.preventDefault()
                  navigation.goTo(scenario.sectionId)
                }}
                className="mt-1.5 block w-fit text-xs font-medium underline underline-offset-2"
              >
                Read the argument
              </a>
            </p>
          )}
        </>
      )}
    </div>
  )
}

function Tally({
  label,
  result,
  isTest,
  isCurrent = false,
}: {
  label: string
  result: ScenarioResult
  isTest: boolean
  isCurrent?: boolean
}) {
  const count = isTest ? result.liveSystems.length : result.touched
  const noun = isTest ? (count === 1 ? "live system" : "live systems") : count === 1 ? "file" : "files"
  // The visitor's own line is spelled out; the comparison line under it leaves the repeated words off.
  const unit = isCurrent ? `${noun} ${isTest ? "needed" : "to change"}` : noun
  const detail = isTest
    ? `${result.touched === 0 ? "no fakes" : plural(result.touched, "fake", "fakes")}${isCurrent ? " to write" : ""}`
    : `${result.coreTouched === 0 ? "none" : result.coreTouched} in the core`

  return (
    <p className={cn("text-sm", !isCurrent && "text-muted-foreground")}>
      <span className="mr-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
      <span className={cn("font-mono font-semibold", isCurrent ? "text-xl text-foreground" : "text-base")}>{count}</span>{" "}
      {unit}, {detail}
    </p>
  )
}
