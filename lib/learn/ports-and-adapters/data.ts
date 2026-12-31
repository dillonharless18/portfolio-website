// The words of the ports-and-adapters exercise: the tiles of a small order service, the seams where
// its business rules meet the outside world, the change scenarios, and the sources behind the claims.
// The rules that turn these into results are in engine.ts.

import type { Source } from "../sources"
import type { Scenario, Seam, Tile, Zone } from "./model"

export const zones: { id: Zone; name: string; description: string }[] = [
  { id: "core", name: "Core", description: "Business rules. The reason the app exists." },
  { id: "ports", name: "Ports", description: "Interfaces the core owns, in its own words." },
  { id: "adapters", name: "Adapters", description: "Code that turns a port into one vendor's calls." },
  { id: "outside", name: "Outside world", description: "Vendors and infrastructure you do not control." },
]

const PORT_BELONGS =
  "It is an interface written in the core's own words, with no vendor named in it. That makes it a port."
const ADAPTER_BELONGS =
  "It turns a port's methods into one vendor's calls. Code that knows a vendor belongs in Adapters."

export const tiles: Tile[] = [
  // Core: here from the start.
  {
    id: "order-service",
    name: "OrderService",
    kind: "class",
    home: "core",
    summary: "Takes an order from cart to paid.",
    methods: [
      {
        signature: "placeOrder(cart, card)",
        description: "Adds up the cart, charges the card, saves the order and sends a receipt.",
      },
    ],
  },
  {
    id: "refund-service",
    name: "RefundService",
    kind: "class",
    home: "core",
    summary: "Gives customers their money back.",
    methods: [
      {
        signature: "refund(orderId)",
        description: "Loads the order, returns the payment, marks it refunded and tells the customer.",
      },
    ],
  },
  {
    id: "tax-calculator",
    name: "TaxCalculator",
    kind: "class",
    home: "core",
    summary: "Works out the tax on an order.",
    methods: [
      {
        signature: "taxFor(order)",
        description: "Pure arithmetic on the order lines. No network, no database.",
      },
    ],
  },

  // Outside world: here from the start.
  {
    id: "stripe-sdk",
    name: "StripeSdk",
    kind: "vendor",
    home: "outside",
    seamId: "payment",
    summary: "Stripe's own client library.",
    methods: [
      { signature: "paymentIntents.create(params)", description: "Charges a card through Stripe." },
      { signature: "refunds.create(params)", description: "Returns money for an earlier charge." },
    ],
  },
  {
    id: "postgres-client",
    name: "PostgresClient",
    kind: "vendor",
    home: "outside",
    seamId: "storage",
    summary: "The database driver.",
    methods: [{ signature: "query(sql, params)", description: "Runs SQL against the orders database." }],
  },
  {
    id: "postmark-sdk",
    name: "PostmarkSdk",
    kind: "vendor",
    home: "outside",
    seamId: "notification",
    summary: "Postmark's own client library.",
    methods: [{ signature: "sendEmail(message)", description: "Sends one email through Postmark." }],
  },

  // Wiring: here from the start.
  {
    id: "main",
    name: "main.ts",
    kind: "wiring",
    home: "wiring",
    summary: "Builds the app once, at startup.",
    methods: [
      {
        signature: "main()",
        description: "Creates the vendor clients and adapters and hands them to the services.",
      },
    ],
  },

  // Ports: in the toolbox until the player places them.
  {
    id: "payment-gateway",
    name: "PaymentGateway",
    kind: "interface",
    home: "ports",
    seamId: "payment",
    optional: true,
    belongs: PORT_BELONGS,
    summary: "What the core needs from any payment provider.",
    methods: [
      { signature: "charge(amount, card)", description: "Takes a payment and returns its id." },
      { signature: "refund(paymentId)", description: "Returns the money for a payment." },
    ],
  },
  {
    id: "order-repository",
    name: "OrderRepository",
    kind: "interface",
    home: "ports",
    seamId: "storage",
    optional: true,
    belongs: PORT_BELONGS,
    summary: "Where the core keeps orders.",
    methods: [
      { signature: "save(order)", description: "Stores an order." },
      { signature: "findById(orderId)", description: "Returns the order, or nothing if there is none." },
    ],
  },
  {
    id: "notifier",
    name: "Notifier",
    kind: "interface",
    home: "ports",
    seamId: "notification",
    optional: true,
    belongs: PORT_BELONGS,
    summary: "How the core tells a customer something.",
    methods: [
      {
        signature: "notify(customer, event)",
        description: "Tells the customer what happened to their order.",
      },
    ],
  },
  {
    id: "tax-policy",
    name: "TaxPolicy",
    kind: "interface",
    home: "ports",
    seamId: "tax",
    optional: true,
    belongs:
      "It is an interface the core would call, so it sits with the ports, even though nothing outside the core is behind it.",
    summary: "TaxCalculator's one method, declared a second time.",
    methods: [{ signature: "taxFor(order)", description: "Whatever TaxCalculator does." }],
  },

  // Adapters: in the toolbox until the player places them.
  {
    id: "stripe-adapter",
    name: "StripeAdapter",
    kind: "class",
    home: "adapters",
    seamId: "payment",
    optional: true,
    belongs: ADAPTER_BELONGS,
    summary: "PaymentGateway, written in Stripe calls.",
    methods: [
      {
        signature: "charge(amount, card)",
        description: "Calls paymentIntents.create and returns the payment id.",
      },
      { signature: "refund(paymentId)", description: "Calls refunds.create." },
    ],
  },
  {
    id: "sql-order-repository",
    name: "SqlOrderRepository",
    kind: "class",
    home: "adapters",
    seamId: "storage",
    optional: true,
    belongs: ADAPTER_BELONGS,
    summary: "OrderRepository, written in SQL.",
    methods: [
      { signature: "save(order)", description: "Turns the order into an INSERT or UPDATE." },
      { signature: "findById(orderId)", description: "Runs a SELECT and rebuilds the order." },
    ],
  },
  {
    id: "email-notifier",
    name: "EmailNotifier",
    kind: "class",
    home: "adapters",
    seamId: "notification",
    optional: true,
    belongs: ADAPTER_BELONGS,
    summary: "Notifier, written as Postmark email.",
    methods: [
      {
        signature: "notify(customer, event)",
        description: "Builds the email for the event and sends it.",
      },
    ],
  },
]

export const seams: Seam[] = [
  {
    id: "payment",
    clients: ["order-service", "refund-service"],
    provider: "stripe-sdk",
    port: "payment-gateway",
    adapter: "stripe-adapter",
    fake: {
      id: "fake-payment-gateway",
      name: "FakePaymentGateway",
      kind: "class",
      home: "adapters",
      seamId: "payment",
      summary: "PaymentGateway for tests.",
      methods: [
        { signature: "charge(amount, card)", description: "Remembers the charge and returns a made-up id." },
      ],
    },
  },
  {
    id: "storage",
    clients: ["order-service", "refund-service"],
    provider: "postgres-client",
    port: "order-repository",
    adapter: "sql-order-repository",
    fake: {
      id: "in-memory-order-repository",
      name: "FakeOrderRepository",
      kind: "class",
      home: "adapters",
      seamId: "storage",
      summary: "OrderRepository for tests.",
      methods: [{ signature: "save(order)", description: "Keeps the order in a Map." }],
    },
  },
  {
    id: "notification",
    clients: ["order-service", "refund-service"],
    provider: "postmark-sdk",
    port: "notifier",
    adapter: "email-notifier",
    fake: {
      id: "recording-notifier",
      name: "RecordingNotifier",
      kind: "class",
      home: "adapters",
      seamId: "notification",
      summary: "Notifier for tests.",
      methods: [
        { signature: "notify(customer, event)", description: "Remembers what it was asked to send." },
      ],
    },
  },
  {
    // The trap: TaxCalculator is our own pure code, so the "port" has nothing outside the core behind it.
    id: "tax",
    clients: ["order-service"],
    provider: "tax-calculator",
    port: "tax-policy",
    adapter: null,
    fake: null,
  },
]

export const scenarios: Scenario[] = [
  {
    id: "switch-payment-provider",
    kind: "swap-provider",
    seamId: "payment",
    title: "Switch payment provider",
    prompt: "Stripe raises its fees and the business moves to Adyen. Which files change?",
    sectionId: "the-arrows",
    newVendor: {
      id: "adyen-sdk",
      name: "AdyenSdk",
      kind: "vendor",
      home: "outside",
      seamId: "payment",
      summary: "Adyen's own client library.",
      methods: [{ signature: "payments(request)", description: "Charges a card through Adyen." }],
    },
    reasons: {
      client: "Calls Stripe itself, so its payment code is rewritten for Adyen.",
      adapter: "Rewritten in Adyen calls. No other file knows which vendor it is.",
      wiring: "Builds the Adyen client in place of the Stripe one.",
    },
    verdicts: {
      direct: {
        text: "Both services know Stripe, so the change reaches into the business rules and their tests. Martin calls this rigidity: one change sets off further changes in every module that depends on the changed one.",
        sourceIds: ["martin-1996"],
      },
      ported: {
        text: "The change stops at the adapter. The services know only PaymentGateway, and PaymentGateway did not change. This is what Cockburn designed the pattern for: each outside technology plugs in through its own adapter.",
        sourceIds: ["cockburn-2005", "martin-2012"],
      },
    },
  },
  {
    id: "test-order-logic",
    kind: "test-in-isolation",
    subject: "order-service",
    title: "Test the order logic alone",
    prompt: "You want a fast test of placeOrder that needs no database and no network.",
    sectionId: "testing",
    reasons: {
      fake: "A few lines that implement the port in memory. Written once, for the tests.",
    },
    verdicts: {
      direct: {
        text: "placeOrder cannot run unless Stripe, Postgres and Postmark all answer. A test can swap in imitations of the vendor clients, but then it imitates code you cannot change, which Freeman and his co-authors advise against.",
        sourceIds: ["freeman-2004"],
      },
      mixed: {
        text: "Each port takes one live system out of the test. The vendors the service still calls itself still have to answer.",
        sourceIds: ["cockburn-2005"],
      },
      ported: {
        text: "The test hands OrderService three small stand-ins and runs in memory. Cockburn describes this very move: an in-memory adapter in place of the real database. Fowler's word for a working stand-in like this is a fake.",
        sourceIds: ["cockburn-2005", "fowler-test-double"],
      },
    },
    note: "TaxCalculator is on neither list. It is pure arithmetic, so the test runs the real one, with or without TaxPolicy.",
  },
  {
    id: "add-sms",
    kind: "add-provider",
    seamId: "notification",
    title: "Add SMS next to email",
    prompt: "Customers ask for a text message as well as the email.",
    sectionId: "the-arrows",
    newVendor: {
      id: "twilio-sdk",
      name: "TwilioSdk",
      kind: "vendor",
      home: "outside",
      seamId: "notification",
      summary: "Twilio's own client library.",
      methods: [{ signature: "messages.create(params)", description: "Sends one text message." }],
    },
    newAdapter: {
      id: "sms-notifier",
      name: "SmsNotifier",
      kind: "class",
      home: "adapters",
      seamId: "notification",
      summary: "Notifier, written as Twilio text messages.",
      methods: [
        { signature: "notify(customer, event)", description: "Builds the text for the event and sends it." },
      ],
    },
    reasons: {
      client: "Gains a second set of calls, this time to Twilio.",
      "new-adapter": "A new file. The services do not change.",
      wiring: "Builds the Twilio pieces and plugs them in.",
    },
    verdicts: {
      direct: {
        text: "Every service that sends email grows a second branch for SMS, and a third channel would reach into all of them again. It is the same run of changes Martin describes.",
        sourceIds: ["martin-1996"],
      },
      ported: {
        text: "A second implementation plugs into the port that is already there. Notifier now has two implementations, so it is no longer the single-implementation interface that Seemann calls a code smell.",
        sourceIds: ["cockburn-2005", "seemann-interfaces"],
      },
    },
  },
  {
    id: "partial-refunds",
    kind: "change-contract",
    seamId: "payment",
    clients: ["refund-service"],
    title: "Add partial refunds",
    prompt: "Support wants to refund part of an order, so refund() needs an amount.",
    sectionId: "the-case-against",
    reasons: {
      client: "Passes the amount.",
      port: "refund() gains an amount parameter.",
      adapter: "Passes the amount on to Stripe.",
    },
    verdicts: {
      direct: {
        text: "One file. RefundService already talks to Stripe, and Stripe can already refund part of a charge.",
        sourceIds: [],
      },
      ported: {
        text: "Three files for one new parameter. A port makes changes behind it cheaper and changes to the port itself dearer. Hansson's objection in the “Is TDD Dead?” conversations is that every layer of indirection has a cost; this is one place it shows. Fowler names the standing price of extra structure the cost of carry.",
        sourceIds: ["fowler-tdd-dead", "fowler-yagni"],
      },
    },
  },
  {
    id: "tax-by-region",
    kind: "change-contract",
    seamId: "tax",
    clients: ["order-service"],
    title: "Tax depends on region",
    prompt: "Tax now depends on where the customer lives, so taxFor() needs a region.",
    sectionId: "the-case-against",
    reasons: {
      client: "Passes the region.",
      provider: "Uses the region in its sums.",
      port: "The second declaration of taxFor() changes too.",
    },
    verdicts: {
      direct: {
        text: "Two files: the calculator and its one caller. No vendor is involved, so none of the three vendor ports could have made this smaller.",
        sourceIds: [],
      },
      ported: {
        text: "TaxPolicy made this change bigger and made no change smaller. It has one implementation, nothing outside the core is behind it, and the test never needed a stand-in for it. Fowler says a one-implementation interface is extra work to keep in step, Seemann calls it a code smell, and Ousterhout points out that every interface is one more thing to learn.",
        sourceIds: ["fowler-pair", "seemann-interfaces", "ousterhout-2018"],
      },
    },
  },
]

// Each source was read before it was cited here. `citedFor` is this exercise's paraphrase.
export const sources: Source[] = [
  {
    id: "cockburn-2005",
    authors: "Alistair Cockburn",
    title: "Hexagonal architecture",
    year: 2005,
    published: "HaT Technical Report 2005.02, alistair.cockburn.us",
    section: "Intent; the mock database in the application notes",
    url: "https://alistair.cockburn.us/hexagonal-architecture/",
    citedFor:
      "The pattern's stated intent: an application that users, programs and tests can drive alike, built and tested apart from its devices and databases. Ports, adapters, and an in-memory stand-in for the database.",
    stance: "for",
  },
  {
    id: "martin-1996",
    authors: "Robert C. Martin",
    title: "The Dependency Inversion Principle",
    year: 1996,
    published: "The C++ Report",
    section: "The statement of the principle; “The Cause of Bad Design”",
    url: "https://www.cs.utexas.edu/~downing/papers/DIP-1996.pdf",
    citedFor:
      "High-level modules should not depend on low-level ones; both should depend on abstractions. Rigidity: a change that sets off a run of changes in dependent modules.",
    stance: "for",
  },
  {
    id: "martin-2012",
    authors: "Robert C. Martin",
    title: "The Clean Architecture",
    year: 2012,
    published: "The Clean Code Blog",
    section: "The Dependency Rule",
    url: "https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html",
    citedFor: "Source code dependencies point inward only; inner code names nothing in the outer layers.",
    stance: "for",
  },
  {
    id: "freeman-2004",
    authors: "Steve Freeman, Nat Pryce, Tim Mackinnon, Joe Walnes",
    title: "Mock Roles, not Objects",
    year: 2004,
    published: "OOPSLA 2004",
    section: "4.1 Only Mock Types You Own",
    url: "http://jmock.org/oopsla2004.pdf",
    citedFor:
      "Do not mock types you cannot change, such as external libraries. Wrap them in thin classes written in the application's own terms.",
    stance: "for",
  },
  {
    id: "fowler-test-double",
    authors: "Martin Fowler",
    title: "Test Double",
    year: 2006,
    published: "martinfowler.com",
    url: "https://martinfowler.com/bliki/TestDouble.html",
    citedFor:
      "The names for test stand-ins, after Gerard Meszaros. A fake is a working implementation with a shortcut, such as an in-memory database.",
    stance: "context",
  },
  {
    id: "seemann-composition-root",
    authors: "Mark Seemann",
    title: "Composition Root",
    year: 2011,
    published: "blog.ploeh.dk",
    url: "https://blog.ploeh.dk/2011/07/28/CompositionRoot/",
    citedFor: "One place, close to the application's entry point, where its modules are put together.",
    stance: "context",
  },
  {
    id: "dhh-2014",
    authors: "David Heinemeier Hansson",
    title: "Test-induced design damage",
    year: 2014,
    published: "dhh.dk",
    url: "https://dhh.dk/2014/test-induced-design-damage.html",
    citedFor:
      "A change made to ease testing damages a design when it harms the code's clarity, usually through needless indirection. His example is hexagonal architecture applied to a Rails app. He grants the pattern may have proper uses outside web apps.",
    stance: "against",
  },
  {
    id: "fowler-tdd-dead",
    authors: "Martin Fowler, Kent Beck, David Heinemeier Hansson",
    title: "Is TDD Dead?",
    year: 2014,
    published: "martinfowler.com (Fowler's notes on five recorded conversations)",
    section: "The second conversation, on test-induced design damage",
    url: "https://martinfowler.com/articles/is-tdd-dead/",
    citedFor:
      "The disagreement, left unresolved: Hansson on the cost of every layer of indirection; Beck and Fowler treating it as a design trade-off to judge case by case.",
    stance: "context",
  },
  {
    id: "ousterhout-2018",
    authors: "John Ousterhout",
    title: "Modular Design",
    year: 2018,
    published: "Lecture notes for CS 190, Stanford University",
    url: "https://web.stanford.edu/~ouster/cgi-bin/cs190-winter18/lecture.php?topic=modularDesign",
    citedFor:
      "Every class and method adds complexity through its interface, so a shallow one can cost more than it saves. About module design in general; the notes do not discuss ports or testing.",
    stance: "against",
  },
  {
    id: "fowler-pair",
    authors: "Martin Fowler",
    title: "Interface Implementation Pair",
    year: 2005,
    published: "martinfowler.com",
    url: "https://martinfowler.com/bliki/InterfaceImplementationPair.html",
    citedFor:
      "An interface with a single implementation is extra work to keep in step. In an application, extract an interface when you need one.",
    stance: "against",
  },
  {
    id: "seemann-interfaces",
    authors: "Mark Seemann",
    title: "Interfaces are not abstractions",
    year: 2010,
    published: "blog.ploeh.dk",
    url: "https://blog.ploeh.dk/2010/12/02/Interfacesarenotabstractions/",
    citedFor:
      "Extracting an interface does not by itself make an abstraction, and a single implementation of an interface is a code smell.",
    stance: "against",
  },
  {
    id: "fowler-header-interface",
    authors: "Martin Fowler",
    title: "Header Interface",
    year: 2006,
    published: "martinfowler.com",
    url: "https://martinfowler.com/bliki/HeaderInterface.html",
    citedFor: "An interface that copies a class's public methods, so the class can be swapped.",
    stance: "context",
  },
  {
    id: "fowler-role-interface",
    authors: "Martin Fowler",
    title: "Role Interface",
    year: 2006,
    published: "martinfowler.com",
    url: "https://martinfowler.com/bliki/RoleInterface.html",
    citedFor: "An interface defined by what one kind of client needs from its supplier.",
    stance: "context",
  },
  {
    id: "fowler-yagni",
    authors: "Martin Fowler",
    title: "Yagni",
    year: 2015,
    published: "martinfowler.com",
    url: "https://martinfowler.com/bliki/Yagni.html",
    citedFor:
      "Code built for a need you only expect has a cost of carry: its added complexity slows other work. The rule does not cover effort that keeps code easy to change.",
    stance: "against",
  },
]
