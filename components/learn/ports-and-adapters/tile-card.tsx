"use client"

import { Fragment, type DragEvent } from "react"
import { GripVertical, Undo2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Tile, TileKind } from "@/lib/learn/ports-and-adapters/model"

/** What the active scenario does to a tile. */
export type TileMark = "edit" | "add" | "live" | "retired"

const MARK_LABELS: Record<TileMark, string> = {
  edit: "edit",
  add: "new file",
  live: "must be running",
  retired: "replaced",
}

const MARK_BADGE_STYLES: Record<TileMark, string> = {
  edit: "bg-amber-500 text-black",
  add: "bg-sky-600 text-white",
  live: "bg-red-600 text-white",
  retired: "bg-muted text-foreground",
}

const MARK_CARD_STYLES: Record<TileMark, string> = {
  edit: "border-amber-500 ring-2 ring-amber-500/40",
  add: "border-sky-600 ring-2 ring-sky-600/30",
  live: "border-red-600 ring-2 ring-red-600/30",
  retired: "opacity-60",
}

const KIND_LABELS: Record<TileKind, string> = {
  class: "class",
  interface: "interface",
  vendor: "vendor",
  wiring: "entry point",
}

export interface TileDependencies {
  uses: string[]
  implements: string[]
}

interface TileCardProps {
  tile: Tile
  /** True when the player may move this tile. */
  movable?: boolean
  selected?: boolean
  mark?: TileMark
  /** True for a tile that exists only while the active scenario is shown. */
  ghost?: boolean
  dependencies?: TileDependencies
  /** Classes for the line that lists what the tile uses and implements. */
  dependenciesClassName?: string
  className?: string
  onSelect?: (tileId: string) => void
  /** Given for a tile the player has placed: the card then shows a button that sends it back to the toolbox. */
  onReturn?: (tileId: string) => void
  onDragStart?: (tileId: string, event: DragEvent<HTMLDivElement>) => void
  onDragEnd?: () => void
  onHoverChange?: (tileId: string | null) => void
}

/** Lets a long signature wrap after a dot or an opening bracket instead of in the middle of a word. */
const breakable = (signature: string) =>
  signature.split(/(?<=[.(])/).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ))

/** One file of the example repository: its name, its methods and a line on each. */
export function TileCard({
  tile,
  movable = false,
  selected = false,
  mark,
  ghost = false,
  dependencies,
  dependenciesClassName,
  className,
  onSelect,
  onReturn,
  onDragStart,
  onDragEnd,
  onHoverChange,
}: TileCardProps) {
  const hasDependencies = dependencies && dependencies.uses.length + dependencies.implements.length > 0

  return (
    <div
      data-tile-id={tile.id}
      draggable={movable}
      onDragStart={movable ? (event) => onDragStart?.(tile.id, event) : undefined}
      onDragEnd={movable ? onDragEnd : undefined}
      onClick={
        movable
          ? (event) => {
              // A click on a tile selects the tile; it is not a click on the zone underneath.
              event.stopPropagation()
              onSelect?.(tile.id)
            }
          : undefined
      }
      onMouseEnter={() => onHoverChange?.(tile.id)}
      onMouseLeave={() => onHoverChange?.(null)}
      className={cn(
        "relative z-20 rounded-lg border bg-card p-2.5 text-left text-card-foreground shadow-sm transition-shadow",
        tile.kind === "interface" && "border-dashed border-foreground/40",
        tile.kind === "vendor" && "bg-secondary/10 dark:bg-secondary/60",
        ghost && "border-dashed",
        movable && "cursor-grab active:cursor-grabbing hover:shadow-md",
        selected && "ring-2 ring-accent ring-offset-2 ring-offset-background",
        mark && MARK_CARD_STYLES[mark],
        className,
      )}
    >
      {mark && (
        <span
          className={cn(
            "absolute -top-2 right-2 rounded-full px-1.5 py-px text-[10px] font-semibold leading-4",
            MARK_BADGE_STYLES[mark],
          )}
        >
          {MARK_LABELS[mark]}
        </span>
      )}

      <p className="text-[10px] uppercase leading-none tracking-wide text-muted-foreground">{KIND_LABELS[tile.kind]}</p>
      <div className="mt-1 flex items-start gap-1">
        {movable ? (
          <button
            type="button"
            data-move-tile={tile.id}
            aria-pressed={selected}
            aria-label={`${tile.name}, ${KIND_LABELS[tile.kind]}. Select to move.`}
            className="-ml-1 flex min-w-0 flex-1 items-start gap-0.5 rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <GripVertical aria-hidden className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 font-mono text-[13px] font-semibold leading-tight [overflow-wrap:anywhere]">
              {tile.name}
            </span>
          </button>
        ) : (
          <h4 className="min-w-0 flex-1 font-mono text-[13px] font-semibold leading-tight [overflow-wrap:anywhere]">
            {tile.name}
          </h4>
        )}
        {onReturn && (
          <button
            type="button"
            data-return-tile={tile.id}
            title="Back to the toolbox"
            aria-label={`Put ${tile.name} back in the toolbox`}
            onClick={(event) => {
              // Sends the tile back; it is not a click that selects the tile.
              event.stopPropagation()
              onReturn(tile.id)
            }}
            className="-mt-1 -mr-1 flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors outline-none hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Undo2 aria-hidden className="size-3.5" />
          </button>
        )}
      </div>

      <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{tile.summary}</p>

      <dl className="mt-2 space-y-1.5 border-t pt-2">
        {tile.methods.map((method) => (
          <div key={method.signature}>
            <dt className="font-mono text-[11px] leading-snug [overflow-wrap:anywhere]">
              {breakable(method.signature)}
            </dt>
            <dd className="text-[11px] leading-snug text-muted-foreground">{method.description}</dd>
          </div>
        ))}
      </dl>

      {hasDependencies && (
        <p className={cn("mt-2 border-t pt-1.5 text-[11px] leading-snug text-muted-foreground", dependenciesClassName)}>
          {dependencies.implements.length > 0 && (
            <span className="block">
              implements <span className="font-mono text-foreground">{dependencies.implements.join(", ")}</span>
            </span>
          )}
          {dependencies.uses.length > 0 && (
            <span className="block">
              uses <span className="font-mono text-foreground">{dependencies.uses.join(", ")}</span>
            </span>
          )}
        </p>
      )}
    </div>
  )
}
