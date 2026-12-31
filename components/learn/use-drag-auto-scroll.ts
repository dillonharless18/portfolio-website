"use client"

import { useEffect, type RefObject } from "react"
import { edgeScrollSpeed } from "@/lib/learn/drag-scroll"

/** The nearest ancestor that scrolls up and down on its own, or null when the window does the scrolling. */
const scrollingAncestor = (element: HTMLElement): HTMLElement | null => {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) return node
  }
  return null
}

// The longest gap between two frames that still counts in full. A longer one (a tab that was in the background)
// scrolls as if it were this long, so the view does not jump.
const LONGEST_FRAME_MS = 250

/**
 * Scrolls whatever holds `contentRef` while something is dragged near its top or bottom edge, so a drop target
 * that is off screen can be reached without letting go. A browser's own scrolling during a drag is unreliable
 * inside a pane that scrolls on its own, and bars pinned at the top cover the strip where it would start.
 *
 * `pinnedRef` is a bar that sticks to the top of the view. While it is stuck, the top edge is taken under it.
 */
export function useDragAutoScroll(
  active: boolean,
  contentRef: RefObject<HTMLElement>,
  pinnedRef: RefObject<HTMLElement>,
) {
  useEffect(() => {
    const content = contentRef.current
    if (!active || !content) return

    const scroller = scrollingAncestor(content)
    // A pinned bar sticks below its scroller's top padding, so that padding is part of where it sticks.
    const scrollerPaddingTop = scroller ? parseFloat(getComputedStyle(scroller).paddingTop) || 0 : 0
    let pointerY: number | null = null
    let frame = 0
    let lastFrameAt = performance.now()
    // The part of a pixel not scrolled yet: a slow scroll moves less than a pixel a frame.
    let owed = 0

    const followPointer = (event: DragEvent) => {
      pointerY = event.clientY
    }

    const scrollIfAtAnEdge = (now: number) => {
      frame = requestAnimationFrame(scrollIfAtAnEdge)
      const elapsed = Math.min(now - lastFrameAt, LONGEST_FRAME_MS)
      lastFrameAt = now
      if (pointerY === null) return

      const view = scroller?.getBoundingClientRect()
      const viewTop = view?.top ?? 0
      const viewBottom = view?.bottom ?? window.innerHeight

      let top = viewTop
      const pinned = pinnedRef.current
      if (pinned) {
        const pinnedAt = viewTop + scrollerPaddingTop + (parseFloat(getComputedStyle(pinned).top) || 0)
        const bar = pinned.getBoundingClientRect()
        const isStuck = bar.top <= pinnedAt + 1
        top = isStuck ? bar.bottom : pinnedAt
      }

      const speed = edgeScrollSpeed(pointerY, top, viewBottom)
      if (speed === 0) {
        owed = 0
        return
      }
      owed += (speed * elapsed) / 1000
      const step = Math.trunc(owed)
      owed -= step
      if (step !== 0) (scroller ?? window).scrollBy({ top: step, behavior: "instant" })
    }

    document.addEventListener("dragover", followPointer, true)
    frame = requestAnimationFrame(scrollIfAtAnEdge)

    return () => {
      document.removeEventListener("dragover", followPointer, true)
      cancelAnimationFrame(frame)
    }
  }, [active, contentRef, pinnedRef])
}
