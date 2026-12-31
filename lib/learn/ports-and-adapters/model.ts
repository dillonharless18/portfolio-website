// Types for the ports-and-adapters exercise. The words live in data.ts, the rules in engine.ts.

export type Zone = "core" | "ports" | "adapters" | "outside"

/** Where a tile sits. "wiring" is the strip under the board; it is not a zone tiles can be dropped in. */
export type Home = Zone | "wiring"

export type TileKind = "class" | "interface" | "vendor" | "wiring"

export interface Method {
  signature: string
  description: string
}

export interface Tile {
  id: string
  name: string
  kind: TileKind
  home: Home
  summary: string
  methods: Method[]
  /** True for tiles that start in the toolbox and that the player may place or take away. */
  optional?: boolean
  /** Why the tile belongs in its home zone. Shown when it is dropped anywhere else. */
  belongs?: string
  /** The seam whose row the tile sits in on the board. Core and wiring tiles have none. */
  seamId?: string
}

/**
 * A place where the core needs something done for it: taking payment, storing orders.
 * A seam is "direct" when the core calls the provider itself and "ported" when an interface stands between.
 */
export interface Seam {
  id: string
  /** Core tiles that need this done. */
  clients: string[]
  /** What does the work when the core calls it directly. */
  provider: string
  /** The interface the player can put in front of the provider. */
  port: string
  /** The class that implements the port by calling the provider. Null when the provider implements it itself. */
  adapter: string | null
  /** The in-memory stand-in a test would use once the seam has a port. Null when the provider is pure logic. */
  fake: Tile | null
}

export type SeamStatus = "direct" | "ported" | "open"

/** The optional tiles the player has put on the board. */
export interface Design {
  placed: readonly string[]
}

export type EdgeKind = "uses" | "implements" | "wires"

export interface Edge {
  from: string
  to: string
  kind: EdgeKind
}

/** How a scenario came out for the seams it concerns. */
export type Outcome = "direct" | "ported" | "mixed"

/** Why a tile is on a scenario's list. The words for each role are in the scenario's `reasons`. */
export type ImpactRole = "client" | "provider" | "port" | "adapter" | "wiring" | "new-adapter" | "fake"

export interface Impact {
  tileId: string
  /** "edit": a file that exists is changed. "add": a file is written. */
  change: "edit" | "add"
  role: ImpactRole
}

interface ScenarioWords {
  id: string
  title: string
  /** The situation, in a sentence or two. */
  prompt: string
  /** The article section that argues this scenario's point. */
  sectionId: string
  reasons: Partial<Record<ImpactRole, string>>
  /** What the result means, for each way it can come out. Each names its sources. */
  verdicts: Partial<Record<Outcome, Verdict>>
  /** An extra line shown under the verdict whatever the outcome. */
  note?: string
}

export interface Verdict {
  text: string
  sourceIds: string[]
}

export type Scenario = ScenarioWords &
  (
    | { kind: "swap-provider"; seamId: string; newVendor: Tile }
    | { kind: "add-provider"; seamId: string; newVendor: Tile; newAdapter: Tile }
    | { kind: "test-in-isolation"; subject: string }
    | { kind: "change-contract"; seamId: string; clients: string[] }
  )

export interface ScenarioResult {
  /** Ports that nothing implements. While there are any, the app cannot start and nothing else is worked out. */
  openPorts: string[]
  outcome: Outcome
  impacts: Impact[]
  /** Files of our own that are edited or written. */
  touched: number
  /** How many of those are business rules. */
  coreTouched: number
  /** Vendor systems that have to be running. Only a test scenario has any. */
  liveSystems: string[]
  /** A vendor that the scenario takes out of use. */
  retired: string[]
  /** Tiles that exist only in this scenario: a new vendor, a new adapter, test fakes. */
  ghosts: Tile[]
  /** Arrows to and from those tiles, plus arrows the scenario adds between existing ones. */
  ghostEdges: Edge[]
}

export interface PlacementResult {
  ok: boolean
  design: Design
  /** Why the tile was refused. Empty when it was placed. */
  reason: string
}

export interface DesignCost {
  /** Files of our own on the board. Vendor code is not ours to maintain. */
  files: number
  /** Arrows from a business-rule tile straight to a vendor. */
  coreToVendorArrows: number
}
