// Sentences the playground says about a design: what a placement just did, and what is unfinished.

import { seams } from "./data"
import { findTile, openPorts, seamStatus, unusedAdapters } from "./engine"
import type { Design, Seam } from "./model"

const nameOf = (tileId: string) => findTile(tileId).name

/** "OrderService" or "OrderService and RefundService". */
const namesOf = (tileIds: string[]) => tileIds.map(nameOf).join(" and ")

const callOrCalls = (tileIds: string[]) => (tileIds.length === 1 ? "calls" : "call")

const seamOf = (tileId: string): Seam | undefined =>
  seams.find((seam) => seam.port === tileId || seam.adapter === tileId)

/** What changed when a tile landed on the board. */
export const placementMessage = (design: Design, tileId: string): string => {
  const seam = seamOf(tileId)
  if (!seam) return `${nameOf(tileId)} is on the board.`

  const clients = namesOf(seam.clients)
  const provider = nameOf(seam.provider)
  const port = nameOf(seam.port)

  if (tileId === seam.port) {
    const rewired = `${port} is in Ports. ${clients} now ${callOrCalls(seam.clients)} it instead of ${provider}.`
    if (seam.adapter === null) return `${rewired} ${provider} implements it.`
    return seamStatus(design, seam) === "open"
      ? `${rewired} Nothing implements it yet: add ${nameOf(seam.adapter)}.`
      : `${rewired} ${nameOf(seam.adapter)} implements it.`
  }

  const adapter = nameOf(tileId)
  return design.placed.includes(seam.port)
    ? `${adapter} is in Adapters. It implements ${port} and is now the only file that calls ${provider}.`
    : `${adapter} is in Adapters, but nothing calls it yet: ${clients} still ${callOrCalls(seam.clients)} ${provider}. Add ${port}.`
}

/** What is unfinished about a design, one sentence each. Empty when the design is complete. */
export const designNotices = (design: Design): string[] => {
  const open = openPorts(design).map((portId) => {
    const adapter = seamOf(portId)?.adapter
    const fix = adapter ? `Add ${nameOf(adapter)}, or take the port away.` : "Take the port away."
    return `${nameOf(portId)} has nothing behind it, so the app cannot start. ${fix}`
  })
  const unused = unusedAdapters(design).map((adapterId) => {
    const seam = seamOf(adapterId)
    return `${nameOf(adapterId)} is not called by anything. Add ${seam ? nameOf(seam.port) : "its port"}, or take the adapter away.`
  })
  return [...open, ...unused]
}
