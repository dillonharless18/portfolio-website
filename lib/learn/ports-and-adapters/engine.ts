// The rules of the ports-and-adapters exercise: where a tile may go, who depends on whom in a
// given design, and which tiles a change scenario touches. Pure functions over the data in data.ts.

import { seams, tiles, zones } from "./data"
import type {
  Design,
  DesignCost,
  Edge,
  Home,
  Impact,
  Outcome,
  PlacementResult,
  Scenario,
  ScenarioResult,
  Seam,
  SeamStatus,
  Tile,
  Zone,
} from "./model"

const WIRING_TILE = "main"

export const directDesign: Design = { placed: [] }

const tileById = new Map(tiles.map((tile) => [tile.id, tile]))

export const findTile = (tileId: string): Tile => {
  const tile = tileById.get(tileId)
  if (!tile) throw new Error(`Unknown tile: ${tileId}`)
  return tile
}

export const findSeam = (seamId: string): Seam => {
  const seam = seams.find((candidate) => candidate.id === seamId)
  if (!seam) throw new Error(`Unknown seam: ${seamId}`)
  return seam
}

const isPlaced = (design: Design, tileId: string) => design.placed.includes(tileId)

/** A tile is on the board when it was there from the start or the player has placed it. */
export const isOnBoard = (design: Design, tile: Tile) => !tile.optional || isPlaced(design, tile.id)

export const boardTiles = (design: Design) => tiles.filter((tile) => isOnBoard(design, tile))

export const toolboxTiles = (design: Design) => tiles.filter((tile) => !isOnBoard(design, tile))

/** Our own code, as opposed to a vendor's. Only our own code counts as a file to maintain or change. */
const isOwnCode = (tile: Tile) => tile.kind !== "vendor"

const zoneName = (zone: Zone) => zones.find((candidate) => candidate.id === zone)?.name ?? zone

/** Puts a toolbox tile on the board, or says why it does not belong in that zone. */
export const placeTile = (design: Design, tileId: string, zone: Zone): PlacementResult => {
  const tile = findTile(tileId)
  if (!tile.optional) {
    return { ok: false, design, reason: `${tile.name} is part of the starting code and stays where it is.` }
  }
  if (tile.home !== zone) {
    return { ok: false, design, reason: `${tile.name} does not go in ${zoneName(zone)}. ${tile.belongs ?? ""}`.trim() }
  }
  if (isPlaced(design, tileId)) return { ok: true, design, reason: "" }
  return { ok: true, design: { placed: [...design.placed, tileId] }, reason: "" }
}

/** Sends a placed tile back to the toolbox. */
export const removeTile = (design: Design, tileId: string): Design => ({
  placed: design.placed.filter((placedId) => placedId !== tileId),
})

/**
 * "direct": the core calls the provider itself. "ported": the core calls the port and something implements it.
 * "open": the port is there but nothing implements it, so the app cannot start.
 */
export const seamStatus = (design: Design, seam: Seam): SeamStatus => {
  if (!isPlaced(design, seam.port)) return "direct"
  const isImplemented = seam.adapter === null || isPlaced(design, seam.adapter)
  return isImplemented ? "ported" : "open"
}

/** Ports on the board that nothing implements. */
export const openPorts = (design: Design) =>
  seams.filter((seam) => seamStatus(design, seam) === "open").map((seam) => seam.port)

/** Adapters on the board whose port is missing: they wrap a vendor, but nothing calls them. */
export const unusedAdapters = (design: Design) =>
  seams
    .filter((seam) => seam.adapter !== null && isPlaced(design, seam.adapter) && !isPlaced(design, seam.port))
    .map((seam) => seam.adapter as string)

/**
 * Who depends on whom. "uses": calls it. "implements": provides a port's methods.
 * "wires": main.ts builds it at startup.
 */
export const dependencyEdges = (design: Design): Edge[] => {
  const edges: Edge[] = []

  for (const seam of seams) {
    const hasPort = isPlaced(design, seam.port)
    const target = hasPort ? seam.port : seam.provider
    for (const client of seam.clients) edges.push({ from: client, to: target, kind: "uses" })

    if (seam.adapter === null) {
      if (hasPort) edges.push({ from: seam.provider, to: seam.port, kind: "implements" })
      continue
    }
    if (isPlaced(design, seam.adapter)) {
      if (hasPort) edges.push({ from: seam.adapter, to: seam.port, kind: "implements" })
      edges.push({ from: seam.adapter, to: seam.provider, kind: "uses" })
    }
  }

  // main.ts builds everything concrete except pure logic that a service creates for itself.
  for (const tile of boardTiles(design)) {
    const isBuiltByMain =
      tile.id !== WIRING_TILE && tile.kind !== "interface" && !isSelfBuiltProvider(design, tile.id)
    if (isBuiltByMain) edges.push({ from: WIRING_TILE, to: tile.id, kind: "wires" })
  }

  return edges
}

/** Our own provider with no port in front of it: its client creates it, so main.ts never sees it. */
const isSelfBuiltProvider = (design: Design, tileId: string) =>
  seams.some(
    (seam) => seam.provider === tileId && isOwnCode(findTile(tileId)) && !isPlaced(design, seam.port),
  )

export const designCost = (design: Design): DesignCost => {
  const coreToVendorArrows = dependencyEdges(design).filter(
    (edge) =>
      edge.kind === "uses" && findTile(edge.from).home === "core" && findTile(edge.to).kind === "vendor",
  ).length

  return { files: boardTiles(design).filter(isOwnCode).length, coreToVendorArrows }
}

/** Works out what a change scenario does to a design. */
export const evaluateScenario = (scenario: Scenario, design: Design): ScenarioResult => {
  const blockedBy = openPorts(design)
  if (blockedBy.length > 0) return summarise({ openPorts: blockedBy })

  switch (scenario.kind) {
    case "swap-provider":
      return swapProvider(findSeam(scenario.seamId), scenario.newVendor, design)
    case "add-provider":
      return addProvider(findSeam(scenario.seamId), scenario.newVendor, scenario.newAdapter, design)
    case "test-in-isolation":
      return testInIsolation(scenario.subject, design)
    case "change-contract":
      return changeContract(findSeam(scenario.seamId), scenario.clients, design)
  }
}

/** One vendor replaces another. Every file of ours that names the old vendor has to change. */
const swapProvider = (seam: Seam, newVendor: Tile, design: Design): ScenarioResult => {
  const dependents = dependencyEdges(design).filter((edge) => edge.to === seam.provider)

  const impacts: Impact[] = dependents.map((edge) => ({
    tileId: edge.from,
    change: "edit",
    role: edge.kind === "wires" ? "wiring" : edge.from === seam.adapter ? "adapter" : "client",
  }))

  return summarise({
    outcome: seamOutcome(design, seam),
    impacts,
    retired: [seam.provider],
    ghosts: [newVendor],
    ghostEdges: dependents
      .filter((edge) => edge.kind === "uses")
      .map((edge) => ({ from: edge.from, to: newVendor.id, kind: "uses" })),
  })
}

/** A second vendor does the same job next to the first. */
const addProvider = (seam: Seam, newVendor: Tile, newAdapter: Tile, design: Design): ScenarioResult => {
  const wiring: Impact = { tileId: WIRING_TILE, change: "edit", role: "wiring" }

  if (seamStatus(design, seam) === "ported") {
    return summarise({
      outcome: "ported",
      impacts: [{ tileId: newAdapter.id, change: "add", role: "new-adapter" }, wiring],
      ghosts: [newAdapter, newVendor],
      ghostEdges: [
        { from: newAdapter.id, to: seam.port, kind: "implements" },
        { from: newAdapter.id, to: newVendor.id, kind: "uses" },
      ],
    })
  }

  return summarise({
    outcome: "direct",
    impacts: [...seam.clients.map((client): Impact => ({ tileId: client, change: "edit", role: "client" })), wiring],
    ghosts: [newVendor],
    ghostEdges: seam.clients.map((client) => ({ from: client, to: newVendor.id, kind: "uses" })),
  })
}

/** A unit test of one core tile. A vendor it calls directly has to be running; a port takes a fake instead. */
const testInIsolation = (subject: string, design: Design): ScenarioResult => {
  // Our own pure logic runs as it is in a test, so only seams with a vendor behind them matter.
  const vendorSeams = seams.filter(
    (seam) => seam.clients.includes(subject) && !isOwnCode(findTile(seam.provider)),
  )
  const ported = vendorSeams.filter((seam) => seamStatus(design, seam) === "ported")
  const direct = vendorSeams.filter((seam) => seamStatus(design, seam) === "direct")
  const fakes = ported.flatMap((seam) => (seam.fake ? [{ fake: seam.fake, port: seam.port }] : []))

  return summarise({
    outcome: outcomeOf(ported.length, vendorSeams.length),
    impacts: fakes.map(({ fake }) => ({ tileId: fake.id, change: "add", role: "fake" })),
    liveSystems: direct.map((seam) => seam.provider),
    ghosts: fakes.map(({ fake }) => fake),
    ghostEdges: fakes.map(({ fake, port }) => ({ from: fake.id, to: port, kind: "implements" })),
  })
}

/** What the core asks for changes shape: a method gains a parameter. */
const changeContract = (seam: Seam, clients: string[], design: Design): ScenarioResult => {
  const isPorted = seamStatus(design, seam) === "ported"
  const impacts: Impact[] = clients.map((client) => ({ tileId: client, change: "edit", role: "client" }))

  // A vendor already offers the new shape. Our own provider has to be taught it.
  if (isOwnCode(findTile(seam.provider))) impacts.push({ tileId: seam.provider, change: "edit", role: "provider" })
  if (isPorted) {
    impacts.push({ tileId: seam.port, change: "edit", role: "port" })
    if (seam.adapter !== null) impacts.push({ tileId: seam.adapter, change: "edit", role: "adapter" })
  }

  return summarise({ outcome: isPorted ? "ported" : "direct", impacts })
}

const seamOutcome = (design: Design, seam: Seam): Outcome =>
  seamStatus(design, seam) === "ported" ? "ported" : "direct"

const outcomeOf = (portedCount: number, total: number): Outcome => {
  if (portedCount === 0) return "direct"
  return portedCount === total ? "ported" : "mixed"
}

/** Fills in the counts and the empty lists, so each scenario kind states only what it found. */
const summarise = (found: Partial<ScenarioResult>): ScenarioResult => {
  const impacts = found.impacts ?? []
  const ghosts = found.ghosts ?? []
  const homeOf = (tileId: string): Home | undefined =>
    (tileById.get(tileId) ?? ghosts.find((ghost) => ghost.id === tileId))?.home

  return {
    openPorts: found.openPorts ?? [],
    outcome: found.outcome ?? "direct",
    impacts,
    touched: impacts.length,
    coreTouched: impacts.filter((impact) => homeOf(impact.tileId) === "core").length,
    liveSystems: found.liveSystems ?? [],
    retired: found.retired ?? [],
    ghosts,
    ghostEdges: found.ghostEdges ?? [],
  }
}
