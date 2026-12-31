import { test } from "node:test"
import assert from "node:assert/strict"
import { scenarios, seams, sources, tiles, zones } from "../lib/learn/ports-and-adapters/data"
import {
  dependencyEdges,
  designCost,
  directDesign,
  evaluateScenario,
  openPorts,
  placeTile,
  removeTile,
  seamStatus,
  toolboxTiles,
  unusedAdapters,
} from "../lib/learn/ports-and-adapters/engine"
import { designNotices, placementMessage } from "../lib/learn/ports-and-adapters/messages"
import type { Design, Scenario, ScenarioResult } from "../lib/learn/ports-and-adapters/model"

const PAYMENT_PORT = "payment-gateway"
const PAYMENT_ADAPTER = "stripe-adapter"
const STORAGE_PORT = "order-repository"
const STORAGE_ADAPTER = "sql-order-repository"
const NOTIFICATION_PORT = "notifier"
const NOTIFICATION_ADAPTER = "email-notifier"
const TAX_INTERFACE = "tax-policy"

const design = (...placed: string[]): Design => ({ placed })

const paymentPorted = design(PAYMENT_PORT, PAYMENT_ADAPTER)
/** A port and an adapter in front of each of the three vendors, and nothing in front of the tax sums. */
const vendorsPorted = design(
  PAYMENT_PORT,
  PAYMENT_ADAPTER,
  STORAGE_PORT,
  STORAGE_ADAPTER,
  NOTIFICATION_PORT,
  NOTIFICATION_ADAPTER,
)
const everythingPorted = design(...vendorsPorted.placed, TAX_INTERFACE)

const scenario = (id: string): Scenario => {
  const found = scenarios.find((candidate) => candidate.id === id)
  assert.ok(found, `no scenario called ${id}`)
  return found
}

const run = (scenarioId: string, on: Design) => evaluateScenario(scenario(scenarioId), on)

/** The tiles a result says to edit or write, sorted so the order the engine lists them in does not matter. */
const touchedTiles = (result: ScenarioResult) => result.impacts.map((impact) => impact.tileId).sort()

// --- Placing tiles ---

test("a tile is accepted in the zone it belongs to", () => {
  const result = placeTile(directDesign, PAYMENT_PORT, "ports")

  assert.equal(result.ok, true)
  assert.deepEqual(result.design.placed, [PAYMENT_PORT])
})

test("a tile dropped in the wrong zone is refused with the reason it belongs elsewhere", () => {
  const result = placeTile(directDesign, PAYMENT_PORT, "core")

  assert.equal(result.ok, false)
  assert.deepEqual(result.design, directDesign)
  assert.match(result.reason, /PaymentGateway does not go in Core/)
  assert.match(result.reason, /That makes it a port/)
})

test("the starting tiles cannot be moved", () => {
  assert.equal(placeTile(directDesign, "order-service", "ports").ok, false)
})

test("placing a tile twice leaves one copy on the board", () => {
  const once = placeTile(directDesign, PAYMENT_PORT, "ports").design

  assert.deepEqual(placeTile(once, PAYMENT_PORT, "ports").design.placed, [PAYMENT_PORT])
})

test("a removed tile goes back to the toolbox", () => {
  const afterRemoval = removeTile(paymentPorted, PAYMENT_ADAPTER)

  assert.deepEqual(afterRemoval.placed, [PAYMENT_PORT])
  assert.ok(toolboxTiles(afterRemoval).some((tile) => tile.id === PAYMENT_ADAPTER))
})

// --- Seams and arrows ---

test("a seam is direct until its port is placed, open until the adapter follows, then ported", () => {
  const payment = seams.find((seam) => seam.id === "payment")
  assert.ok(payment)

  assert.equal(seamStatus(directDesign, payment), "direct")
  assert.equal(seamStatus(design(PAYMENT_PORT), payment), "open")
  assert.equal(seamStatus(paymentPorted, payment), "ported")
})

test("the tax interface needs no adapter, because TaxCalculator implements it itself", () => {
  const tax = seams.find((seam) => seam.id === "tax")
  assert.ok(tax)

  assert.equal(seamStatus(design(TAX_INTERFACE), tax), "ported")
})

test("a port without an adapter is reported as open", () => {
  assert.deepEqual(openPorts(design(PAYMENT_PORT, STORAGE_PORT, STORAGE_ADAPTER)), [PAYMENT_PORT])
})

test("an adapter without its port is reported as unused", () => {
  assert.deepEqual(unusedAdapters(design(PAYMENT_ADAPTER)), [PAYMENT_ADAPTER])
  assert.deepEqual(unusedAdapters(paymentPorted), [])
})

test("with direct calls, both services point straight at the vendor", () => {
  const edges = dependencyEdges(directDesign)

  assert.ok(edges.some((edge) => edge.from === "order-service" && edge.to === "stripe-sdk" && edge.kind === "uses"))
  assert.ok(edges.some((edge) => edge.from === "refund-service" && edge.to === "stripe-sdk" && edge.kind === "uses"))
})

test("a port turns the arrows round: the services and the adapter both point at the port", () => {
  const edges = dependencyEdges(paymentPorted)
  const pointsAt = (from: string, to: string, kind: string) =>
    edges.some((edge) => edge.from === from && edge.to === to && edge.kind === kind)

  assert.ok(pointsAt("order-service", PAYMENT_PORT, "uses"))
  assert.ok(pointsAt("refund-service", PAYMENT_PORT, "uses"))
  assert.ok(pointsAt(PAYMENT_ADAPTER, PAYMENT_PORT, "implements"))
  assert.ok(pointsAt(PAYMENT_ADAPTER, "stripe-sdk", "uses"))
  assert.equal(pointsAt("order-service", "stripe-sdk", "uses"), false)
})

test("the cost of a design is the files we maintain and the arrows from business rules to vendors", () => {
  assert.deepEqual(designCost(directDesign), { files: 4, coreToVendorArrows: 6 })
  assert.deepEqual(designCost(paymentPorted), { files: 6, coreToVendorArrows: 4 })
  assert.deepEqual(designCost(vendorsPorted), { files: 10, coreToVendorArrows: 0 })
  assert.deepEqual(designCost(everythingPorted), { files: 11, coreToVendorArrows: 0 })
})

// --- Scenario: switch payment provider ---

test("switching payment provider with direct calls rewrites both services and the wiring", () => {
  const result = run("switch-payment-provider", directDesign)

  assert.deepEqual(touchedTiles(result), ["main", "order-service", "refund-service"])
  assert.equal(result.touched, 3)
  assert.equal(result.coreTouched, 2)
  assert.equal(result.outcome, "direct")
})

test("switching payment provider behind a port rewrites the adapter and the wiring, and no business rule", () => {
  const result = run("switch-payment-provider", vendorsPorted)

  assert.deepEqual(touchedTiles(result), ["main", PAYMENT_ADAPTER])
  assert.equal(result.coreTouched, 0)
  assert.equal(result.outcome, "ported")
})

test("switching payment provider is helped only by the payment port", () => {
  const storageOnly = design(STORAGE_PORT, STORAGE_ADAPTER)

  assert.equal(run("switch-payment-provider", storageOnly).touched, 3)
  assert.equal(run("switch-payment-provider", paymentPorted).touched, 2)
})

test("switching payment provider retires Stripe and brings in Adyen, pointed at by whoever called Stripe", () => {
  const result = run("switch-payment-provider", paymentPorted)

  assert.deepEqual(result.retired, ["stripe-sdk"])
  assert.deepEqual(result.ghosts.map((ghost) => ghost.id), ["adyen-sdk"])
  assert.deepEqual(result.ghostEdges, [{ from: PAYMENT_ADAPTER, to: "adyen-sdk", kind: "uses" }])
})

test("an adapter nobody calls is still rewritten when its vendor goes", () => {
  const result = run("switch-payment-provider", design(PAYMENT_ADAPTER))

  assert.deepEqual(touchedTiles(result), ["main", "order-service", "refund-service", PAYMENT_ADAPTER])
})

// --- Scenario: test the order logic alone ---

test("testing the order logic with direct calls needs all three vendors running", () => {
  const result = run("test-order-logic", directDesign)

  assert.deepEqual(result.liveSystems, ["stripe-sdk", "postgres-client", "postmark-sdk"])
  assert.equal(result.touched, 0)
  assert.equal(result.outcome, "direct")
})

test("testing the order logic behind ports needs no vendor, and one fake per port", () => {
  const result = run("test-order-logic", vendorsPorted)

  assert.deepEqual(result.liveSystems, [])
  assert.deepEqual(touchedTiles(result), ["fake-payment-gateway", "in-memory-order-repository", "recording-notifier"])
  assert.equal(result.coreTouched, 0)
  assert.equal(result.outcome, "ported")
})

test("each port takes one vendor out of the test", () => {
  const result = run("test-order-logic", paymentPorted)

  assert.deepEqual(result.liveSystems, ["postgres-client", "postmark-sdk"])
  assert.deepEqual(touchedTiles(result), ["fake-payment-gateway"])
  assert.equal(result.outcome, "mixed")
})

test("the tax interface changes nothing about the test: the real calculator runs either way", () => {
  assert.deepEqual(run("test-order-logic", design(TAX_INTERFACE)), run("test-order-logic", directDesign))
  assert.deepEqual(run("test-order-logic", everythingPorted), run("test-order-logic", vendorsPorted))
})

// --- Scenario: add SMS next to email ---

test("adding SMS with direct calls edits both services and the wiring", () => {
  const result = run("add-sms", directDesign)

  assert.deepEqual(touchedTiles(result), ["main", "order-service", "refund-service"])
  assert.equal(result.coreTouched, 2)
})

test("adding SMS behind the notifier port adds one adapter and edits the wiring", () => {
  const result = run("add-sms", vendorsPorted)

  assert.deepEqual(touchedTiles(result), ["main", "sms-notifier"])
  assert.equal(result.coreTouched, 0)
  assert.deepEqual(
    result.impacts.find((impact) => impact.tileId === "sms-notifier"),
    { tileId: "sms-notifier", change: "add", role: "new-adapter" },
  )
})

// --- Scenario: add partial refunds (the port's own methods change) ---

test("partial refunds with direct calls edit the refund service alone", () => {
  const result = run("partial-refunds", directDesign)

  assert.deepEqual(touchedTiles(result), ["refund-service"])
})

test("partial refunds behind a port edit the port and the adapter as well: the port costs more here", () => {
  const result = run("partial-refunds", vendorsPorted)

  assert.deepEqual(touchedTiles(result), [PAYMENT_PORT, "refund-service", PAYMENT_ADAPTER])
  assert.equal(result.coreTouched, 1)
  assert.ok(result.touched > run("partial-refunds", directDesign).touched)
})

// --- Scenario: tax depends on region (the interface that never pays) ---

test("a tax change edits the calculator and its caller, whatever ports the vendors have", () => {
  assert.deepEqual(touchedTiles(run("tax-by-region", directDesign)), ["order-service", "tax-calculator"])
  assert.deepEqual(run("tax-by-region", vendorsPorted), run("tax-by-region", directDesign))
})

test("the tax interface adds a third file to the tax change", () => {
  const result = run("tax-by-region", design(TAX_INTERFACE))

  assert.deepEqual(touchedTiles(result), ["order-service", "tax-calculator", TAX_INTERFACE])
  assert.equal(result.outcome, "ported")
})

test("no scenario touches fewer files because the tax interface is there", () => {
  for (const { id } of scenarios) {
    const without = run(id, vendorsPorted)
    const withInterface = run(id, everythingPorted)

    assert.ok(withInterface.touched >= without.touched, `${id}: the tax interface saved files`)
    assert.deepEqual(withInterface.liveSystems, without.liveSystems, `${id}: the tax interface changed the test`)
  }
})

// --- Incomplete designs ---

test("while a port has no adapter, no scenario is worked out", () => {
  const result = run("switch-payment-provider", design(PAYMENT_PORT))

  assert.deepEqual(result.openPorts, [PAYMENT_PORT])
  assert.equal(result.touched, 0)
})

// --- The data hangs together ---

test("every tile a seam or scenario names exists", () => {
  const tileIds = new Set(tiles.map((tile) => tile.id))
  const named = [
    ...seams.flatMap((seam) => [...seam.clients, seam.provider, seam.port, ...(seam.adapter ? [seam.adapter] : [])]),
    ...scenarios.flatMap((each) => ("clients" in each ? each.clients : [])),
    ...scenarios.flatMap((each) => ("subject" in each ? [each.subject] : [])),
  ]

  for (const tileId of named) assert.ok(tileIds.has(tileId), `unknown tile ${tileId}`)
})

test("every toolbox tile belongs to a zone and says why", () => {
  const zoneIds = new Set<string>(zones.map((zone) => zone.id))

  for (const tile of toolboxTiles(directDesign)) {
    assert.ok(zoneIds.has(tile.home), `${tile.id} has no zone`)
    assert.ok(tile.belongs, `${tile.id} does not say why it belongs there`)
  }
})

test("every scenario verdict that makes a claim about the pattern cites sources that exist", () => {
  const sourceIds = new Set(sources.map((source) => source.id))

  for (const each of scenarios) {
    for (const verdict of Object.values(each.verdicts)) {
      for (const sourceId of verdict.sourceIds) assert.ok(sourceIds.has(sourceId), `${each.id} cites ${sourceId}`)
    }
  }
})

test("every outcome a scenario can reach has a verdict and a reason for each kind of change", () => {
  const designs = [directDesign, paymentPorted, vendorsPorted, everythingPorted, design(TAX_INTERFACE)]

  for (const each of scenarios) {
    for (const on of designs) {
      const result = evaluateScenario(each, on)

      assert.ok(each.verdicts[result.outcome], `${each.id} has no verdict for ${result.outcome}`)
      for (const impact of result.impacts) {
        assert.ok(each.reasons[impact.role], `${each.id} has no reason for ${impact.role}`)
      }
    }
  }
})

// --- What the playground says ---

test("placing a port alone says who now calls it and what is still missing", () => {
  assert.equal(
    placementMessage(design(PAYMENT_PORT), PAYMENT_PORT),
    "PaymentGateway is in Ports. OrderService and RefundService now call it instead of StripeSdk. Nothing implements it yet: add StripeAdapter.",
  )
})

test("placing an adapter behind its port says it is the only file that knows the vendor", () => {
  assert.equal(
    placementMessage(paymentPorted, PAYMENT_ADAPTER),
    "StripeAdapter is in Adapters. It implements PaymentGateway and is now the only file that calls StripeSdk.",
  )
})

test("placing an adapter before its port says nothing calls it yet", () => {
  assert.match(placementMessage(design(PAYMENT_ADAPTER), PAYMENT_ADAPTER), /nothing calls it yet/)
})

test("placing the tax interface says the calculator implements it", () => {
  assert.equal(
    placementMessage(design(TAX_INTERFACE), TAX_INTERFACE),
    "TaxPolicy is in Ports. OrderService now calls it instead of TaxCalculator. TaxCalculator implements it.",
  )
})

test("an unfinished design says what to add; a finished one says nothing", () => {
  assert.deepEqual(designNotices(design(PAYMENT_PORT)), [
    "PaymentGateway has nothing behind it, so the app cannot start. Add StripeAdapter, or take the port away.",
  ])
  assert.deepEqual(designNotices(design(PAYMENT_ADAPTER)), [
    "StripeAdapter is not called by anything. Add PaymentGateway, or take the adapter away.",
  ])
  assert.deepEqual(designNotices(vendorsPorted), [])
})
