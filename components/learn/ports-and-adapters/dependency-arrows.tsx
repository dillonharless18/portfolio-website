"use client"

import { useCallback, useEffect, useState, type RefObject } from "react"
import { cn } from "@/lib/utils"
import type { EdgeKind } from "@/lib/learn/ports-and-adapters/model"

/** Below this board width the zones stack and arrows give way to the "uses" lines on each tile. */
export const ARROWS_MIN_WIDTH = 768

export type ArrowTone = "plain" | "warning" | "scenario"

export interface Arrow {
  from: string
  to: string
  kind: EdgeKind
  tone: ArrowTone
}

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

type Side = "left" | "right"

interface Shape {
  key: string
  path: string
  /** The three corners of the arrowhead. */
  head: string
  arrow: Arrow
}

// Arrows leaving or entering the same side of a tile are spread this far apart.
const SLOT_GAP = 8
// How far from a tile an arrow has finished bending towards its target's height.
const BEND = 40
// How far a same-column arrow swings out to the left.
const LOOP_REACH = 26
const HEAD_LENGTH = 7
const HEAD_HALF_WIDTH = 3.5

const TONE_STYLES: Record<ArrowTone, string> = {
  plain: "text-muted-foreground",
  warning: "text-red-600 dark:text-red-400",
  scenario: "text-sky-600 dark:text-sky-400",
}

const centreY = (box: Box) => (box.top + box.bottom) / 2

/** Which side of each tile an arrow leaves from and arrives at. Arrows run between columns, never through a tile. */
const sidesFor = (from: Box, to: Box): { out: Side; into: Side } => {
  if (to.left >= from.right) return { out: "right", into: "left" }
  if (to.right <= from.left) return { out: "left", into: "right" }
  return { out: "left", into: "left" } // same column: loop round the left
}

/**
 * Spreads the arrows that share one side of a tile, ordered by where their other end is,
 * so they fan out instead of lying on top of each other.
 */
const slotOffsets = (ends: { key: string; anchor: string; otherY: number }[]) => {
  const byAnchor = new Map<string, { key: string; otherY: number }[]>()
  for (const end of ends) byAnchor.set(end.anchor, [...(byAnchor.get(end.anchor) ?? []), end])

  const offsets = new Map<string, number>()
  for (const group of byAnchor.values()) {
    group.sort((first, second) => first.otherY - second.otherY)
    group.forEach((end, index) => offsets.set(end.key, (index - (group.length - 1) / 2) * SLOT_GAP))
  }
  return offsets
}

const layOut = (arrows: Arrow[], boxes: Map<string, Box>): Shape[] => {
  const drawable = arrows.flatMap((arrow, index) => {
    const from = boxes.get(arrow.from)
    const to = boxes.get(arrow.to)
    return from && to ? [{ arrow, from, to, key: `${arrow.from}>${arrow.to}>${index}`, ...sidesFor(from, to) }] : []
  })

  const startOffsets = slotOffsets(
    drawable.map((each) => ({ key: each.key, anchor: `${each.arrow.from}:${each.out}`, otherY: centreY(each.to) })),
  )
  const endOffsets = slotOffsets(
    drawable.map((each) => ({ key: each.key, anchor: `${each.arrow.to}:${each.into}`, otherY: centreY(each.from) })),
  )

  return drawable.map(({ arrow, from, to, key, out, into }) => {
    const startX = out === "right" ? from.right : from.left
    const startY = centreY(from) + (startOffsets.get(key) ?? 0)
    const endX = into === "left" ? to.left : to.right
    const endY = centreY(to) + (endOffsets.get(key) ?? 0)
    // The arrow always arrives horizontally: from the left into a left side, from the right into a right side.
    const direction = into === "left" ? 1 : -1
    const tipBaseX = endX - direction * HEAD_LENGTH
    const head = `${endX},${endY} ${tipBaseX},${endY - HEAD_HALF_WIDTH} ${tipBaseX},${endY + HEAD_HALF_WIDTH}`

    if (out === into) {
      const reach = Math.min(startX, endX) - LOOP_REACH
      return { key, arrow, head, path: `M ${startX} ${startY} C ${reach} ${startY}, ${reach} ${endY}, ${tipBaseX} ${endY}` }
    }

    // Bend to the target's height right beside the source, then run level along the target's row.
    const bend = Math.min(BEND, Math.abs(tipBaseX - startX))
    const levelX = startX + direction * bend
    const midX = startX + (direction * bend) / 2
    return {
      key,
      arrow,
      head,
      path: `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${levelX} ${endY} L ${tipBaseX} ${endY}`,
    }
  })
}

interface DependencyArrowsProps {
  /** The element the tiles sit in. Arrows are drawn in its coordinates. */
  boardRef: RefObject<HTMLElement | null>
  arrows: Arrow[]
  /** Arrows touching this tile are drawn stronger. */
  emphasisedTileId: string | null
}

/** Lines between the tiles on the board: who uses whom, and who implements which port. */
export function DependencyArrows({ boardRef, arrows, emphasisedTileId }: DependencyArrowsProps) {
  const [shapes, setShapes] = useState<Shape[]>([])

  const measure = useCallback(() => {
    const board = boardRef.current
    if (!board || board.offsetWidth < ARROWS_MIN_WIDTH) {
      setShapes([])
      return
    }

    const origin = board.getBoundingClientRect()
    const boxes = new Map<string, Box>()
    board.querySelectorAll<HTMLElement>("[data-tile-id]").forEach((element) => {
      const rect = element.getBoundingClientRect()
      boxes.set(element.dataset.tileId ?? "", {
        left: rect.left - origin.left,
        right: rect.right - origin.left,
        top: rect.top - origin.top,
        bottom: rect.bottom - origin.top,
      })
    })
    setShapes(layOut(arrows, boxes))
  }, [arrows, boardRef])

  // An effect, not a layout effect: a child's layout effects run before the parent's ref to the board is set.
  useEffect(() => {
    measure()
    const board = boardRef.current
    if (!board) return

    // Tiles move when the board is resized or when its text reflows.
    const observer = new ResizeObserver(measure)
    observer.observe(board)
    board.querySelectorAll("[data-tile-id]").forEach((tile) => observer.observe(tile))
    return () => observer.disconnect()
  }, [measure, boardRef])

  if (shapes.length === 0) return null

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible">
      {shapes.map(({ key, path, head, arrow }) => {
        const isEmphasised = emphasisedTileId !== null && (arrow.from === emphasisedTileId || arrow.to === emphasisedTileId)
        const isFaded = emphasisedTileId !== null && !isEmphasised

        return (
          <g key={key} className={cn(TONE_STYLES[arrow.tone], isFaded && "opacity-25")}>
            <path
              d={path}
              fill="none"
              stroke="currentColor"
              strokeWidth={isEmphasised ? 2.25 : 1.5}
              strokeDasharray={arrow.kind === "implements" ? "5 4" : undefined}
            />
            <polygon
              points={head}
              stroke="currentColor"
              strokeWidth={1.25}
              strokeLinejoin="round"
              className={arrow.kind === "implements" ? "fill-background" : "fill-current"}
            />
          </g>
        )
      })}
    </svg>
  )
}
