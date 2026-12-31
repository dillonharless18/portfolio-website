"use client"

import type { ReactNode } from "react"
import { Play } from "lucide-react"
import { ANCHOR_OFFSET, Cite } from "@/components/learn/cite"
import { SourceList } from "@/components/learn/source-list"
import { cn } from "@/lib/utils"
import { scenarios, sources } from "@/lib/learn/ports-and-adapters/data"

// Written to local_documentation/learn-section/writing-guide.md. The reader: a working developer who has
// called a vendor's client from business rules, has heard "ports and adapters" and "dependency inversion",
// and has been told both that interfaces are essential and that they are clutter.
// The article informs in a plain, impersonal voice: it does not stage a scene around the reader, and it does
// not talk about itself as "this page".

interface ArticleProps {
  activeScenarioId: string
  onTry: (scenarioId: string) => void
}

/** A citation of this page's sources. */
function C({ ids }: { ids: string[] }) {
  return <Cite sources={sources} ids={ids} />
}

export function Article({ activeScenarioId, onTry }: ArticleProps) {
  const tryIt = (scenarioId: string) => {
    const scenario = scenarios.find((candidate) => candidate.id === scenarioId)
    if (!scenario) return null
    const isActive = scenarioId === activeScenarioId

    return (
      <button
        key={scenarioId}
        type="button"
        aria-pressed={isActive}
        onClick={() => onTry(scenarioId)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent",
          isActive ? "border-primary bg-primary/10" : "hover:border-primary/60 hover:bg-primary/5",
        )}
      >
        <Play aria-hidden className="size-3 shrink-0" />
        Try it: {scenario.title}
      </button>
    )
  }

  return (
    <article className="text-[15px] leading-7">
      <header>
        <p className="text-xs font-medium text-muted-foreground">
          <a href="/learn" className="underline underline-offset-2 hover:text-foreground">
            Learn
          </a>{" "}
          / Ports and adapters
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-balance">
          When is an interface worth its cost?
        </h1>
        <p className="mt-3 text-muted-foreground">
          Ports and adapters, also called hexagonal architecture, keeps an application&rsquo;s business rules
          apart from the outside systems they use, such as a payment provider or a database. The rules call an
          interface, called a port, and a separate class behind the port calls the vendor.
        </p>
        <p className="mt-3 text-muted-foreground">
          The article explains how the pattern works, then gives the argument for it and the argument about what
          an interface costs, each from the engineers who made it. The playground lets you test the main claims
          on a small codebase.
        </p>
        <p className="mt-3">
          In short: a port tends to pay where your code meets something you do not control, and to cost where it
          only repeats your own code.
        </p>
      </header>

      <Section id="the-question" title="Direct calls work until something changes">
        <p>
          The playground opens on an order service with no interfaces in it. <Code>OrderService</Code> charges
          the card through Stripe&rsquo;s client, saves the order with SQL and sends a receipt through SendGrid.{" "}
          <Code>RefundService</Code> uses the same three vendors. It is four files, and it works.
        </p>
        <p>
          The trouble only shows when something changes. Pick a change in the playground and it marks every file
          you would have to edit.
        </p>
        <TryRow>{tryIt("switch-payment-provider")}</TryRow>
      </Section>

      <Section id="the-pattern" title="A port says what you need; an adapter gets it from one vendor">
        <p>
          Alistair Cockburn published the pattern in 2005 as hexagonal architecture, also known as ports and
          adapters. He wanted an application that users, other programs and automated tests could all drive. He
          also wanted to build and test it apart from its devices and databases.
          <C ids={["cockburn-2005"]} />
        </p>
        <p>In the playground the pattern is two kinds of file.</p>
        <p>
          A <strong>port</strong> is an interface that belongs to the business rules. It names what they need in
          their own words. <Code>PaymentGateway.charge(amount, card)</Code> does not mention Stripe.
        </p>
        <p>
          An <strong>adapter</strong> is a class that implements a port by calling one vendor.{" "}
          <Code>StripeAdapter</Code> is the only file that knows Stripe exists.
        </p>
        <p>
          To see it, move <Code>PaymentGateway</Code> from the toolbox into Ports and <Code>StripeAdapter</Code>{" "}
          into Adapters.
        </p>
      </Section>

      <Section id="the-arrows" title="The arrows decide how far a change spreads">
        <p>
          Each arrow on the board is a dependency. <Code>OrderService</Code> uses <Code>StripeSdk</Code>, so a
          change to Stripe can force a change to <Code>OrderService</Code>. Robert Martin described this cost in
          1996. He called a design rigid when one change sets off a run of further changes in the modules that
          depend on the changed one.
          <C ids={["martin-1996"]} />
        </p>
        <p>
          His answer was the dependency inversion principle: high-level code should not depend on low-level
          code, and both should depend on an abstraction. By high-level he means the code that holds an
          application&rsquo;s policy decisions and business models.
          <C ids={["martin-1996"]} /> On the board the high-level code is the services, the low-level code is the
          vendor clients, and the abstraction is the port. In 2012 he gave a related rule in terms of direction: source code
          dependencies can only point inward, toward the business rules.
          <C ids={["martin-2012"]} />
        </p>
        <p>
          Watch the arrows when you place a port and its adapter. The services now point at the port. The
          adapter points at the port as well, back toward the business rules. That turned-round arrow is the
          inversion in the principle&rsquo;s name.
          <C ids={["martin-1996"]} />
        </p>
        <p>
          Now change vendor. With direct calls you edit both services. With the port in place the change stops
          at the adapter.
        </p>
        <TryRow>
          {tryIt("switch-payment-provider")}
          {tryIt("add-sms")}
        </TryRow>
      </Section>

      <Section id="testing" title="A port lets a test run without the vendor">
        <p>
          A port also lets a test of <Code>placeOrder</Code> run without a live database. Cockburn&rsquo;s
          article gives the way: put a second adapter on the database port, one that keeps its data in memory.
          <C ids={["cockburn-2005"]} /> Martin Fowler, using Gerard Meszaros&rsquo;s vocabulary, calls such a
          stand-in a <strong>fake</strong>: a working implementation that takes a shortcut.
          <C ids={["fowler-test-double"]} />
        </p>
        <p>
          The other option is to imitate Stripe&rsquo;s client in the test, and Steve Freeman, Nat Pryce and
          their co-authors advise against it. Their rule is to mock only types you own, where to mock a type
          is to imitate it in a test. Their reason is that you cannot reshape a vendor&rsquo;s types to suit
          your design. They say to wrap the vendor in a thin class written in your application&rsquo;s terms,
          and to mock that class.
          <C ids={["freeman-2004"]} />
        </p>
        <TryRow>{tryIt("test-order-logic")}</TryRow>
      </Section>

      <Section id="wiring" title="Some file still has to pick the adapter">
        <p>
          If <Code>OrderService</Code> knows only <Code>PaymentGateway</Code>, another file must create the{" "}
          <Code>StripeAdapter</Code> and hand it over. Mark Seemann calls that file the composition root: one
          place, close to the program&rsquo;s entry point, where the modules are put together.
          <C ids={["seemann-composition-root"]} /> In the playground it is <Code>main.ts</Code>. You edit it
          whenever you swap or add a vendor, and both vendor scenarios mark it. With ports in place, it is the
          only file outside the adapters that you edit.
        </p>
      </Section>

      <Section id="the-case-against" title="The case against: every interface costs something">
        <p>
          The critics below do not say interfaces are useless. They say each one has a price, and that the price
          is often paid for nothing.
        </p>
        <p>
          <strong>A layer added for the tests can hurt the code.</strong> David Heinemeier Hansson argued in
          2014 that a change made to ease testing damages a design when it makes the code less clear. His
          example was this pattern applied to a Rails app, where a controller could no longer talk to the
          database layer directly.
          <C ids={["dhh-2014"]} /> In recorded conversations with Kent Beck and Martin Fowler he held that every
          layer of indirection, meaning every extra step between a caller and the code that does the work,
          carries a cost. Beck and Fowler replied that the fault lay in particular design decisions, to be
          judged case by case. The three did not settle the question.
          <C ids={["fowler-tdd-dead"]} />
        </p>
        <p>
          <strong>An interface is one more thing to learn.</strong> John Ousterhout teaches that every class and
          method adds complexity through its interface. A module with little behind its interface, which he
          calls shallow, can cost more to learn than it saves.
          <C ids={["ousterhout-2018"]} /> His notes are about design in general and never mention this pattern.
          He does not apply them to ports; this article does.
        </p>
        <p>
          <strong>One implementation is a warning sign.</strong> Fowler dislikes giving every class a matching
          interface. With a single implementation, he says, the interface is extra work to keep in step with
          the class, and in an application you can extract one when you need it.
          <C ids={["fowler-pair"]} /> Seemann goes further and calls a single implementation a code smell.
          <C ids={["seemann-interfaces"]} />
        </p>
        <p>
          Fowler also names two kinds of interface. A header interface copies a class&rsquo;s public methods.
          <C ids={["fowler-header-interface"]} /> A role interface is shaped by what one client needs.
          <C ids={["fowler-role-interface"]} /> In those terms <Code>PaymentGateway</Code> is a role interface,
          and <Code>TaxPolicy</Code> in the toolbox is a header interface.
        </p>
        <p>
          <strong>Code built ahead of need has a running cost.</strong> Fowler&rsquo;s essay on &ldquo;you
          aren&rsquo;t gonna need it&rdquo; lists what you pay for code written for a need you only expect. One
          item is the cost of carry: the added complexity slows all other work.
          <C ids={["fowler-yagni"]} />
        </p>
        <p>The next two changes each touch more files with an interface in between than without one.</p>
        <TryRow>
          {tryIt("partial-refunds")}
          {tryIt("tax-by-region")}
        </TryRow>
      </Section>

      <Section id="where-they-meet" title="Where the two sides meet">
        <p>Each side gives ground to the other.</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Hansson grants that the pattern may have proper uses outside web apps, such as a system whose
            other interfaces cannot go through a web API.
            <C ids={["dhh-2014"]} />
          </li>
          <li>
            Fowler&rsquo;s advice is to extract the interface when you need it. He does not say never.
            <C ids={["fowler-pair"]} />
          </li>
          <li>
            Fowler also says &ldquo;you aren&rsquo;t gonna need it&rdquo; does not cover effort that keeps code
            easy to change.
            <C ids={["fowler-yagni"]} />
          </li>
          <li>
            Cockburn&rsquo;s stated aim is about the edge of the application: its devices and databases.
            <C ids={["cockburn-2005"]} />
          </li>
        </ul>

        <div className="rounded-lg border border-primary/40 bg-primary/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            In summary
          </p>
          <p className="mt-2 font-medium">A port is a bet about where change will come from.</p>
          <p className="mt-2">In the playground the bet pays in three scenarios, when the other side is:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>outside your control, like a vendor;</li>
            <li>slow or unpredictable to test against, like a database or a network;</li>
            <li>about to get a second implementation.</li>
          </ul>
          <p className="mt-2">It loses in two, when:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>what the business rules ask for changes, so the port itself has to change;</li>
            <li>there is one implementation, in your own code, that a test can already run.</li>
          </ul>
        </div>

        <p className="text-sm text-muted-foreground">
          The counts in the playground come from a model of one small codebase, built for this exercise. They
          show the shape of the trade. They are not measurements, and none of the sources gives these numbers.
        </p>
      </Section>

      <section id="sources" className={cn("mt-10 border-t pt-6", ANCHOR_OFFSET)}>
        <h2 className="text-lg font-semibold">Sources</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          Each was read for this article. The line under each is a paraphrase of what the article takes from it.
        </p>
        <SourceList sources={sources} />
      </section>
    </article>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("mt-9 space-y-3", ANCHOR_OFFSET)}>
      <h2 className="text-lg font-semibold leading-snug text-balance">{title}</h2>
      {children}
    </section>
  )
}

function TryRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-2 pt-1">{children}</div>
}

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted/40 px-1 py-0.5 font-mono text-[0.85em] [overflow-wrap:anywhere] dark:bg-muted">
      {children}
    </code>
  )
}
