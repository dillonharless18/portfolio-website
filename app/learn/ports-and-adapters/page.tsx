import type { Metadata } from "next"
import { Navigation } from "@/components/navigation"
import { PortsAndAdaptersLesson } from "@/components/learn/ports-and-adapters/lesson"
import { site } from "@/lib/site"

const title = "Ports and adapters: when is an interface worth its cost?"
const description =
  "An article that sets the case for ports and adapters beside the case against, with a playground: move the files of a small order service and count what each change touches."

export const metadata: Metadata = {
  title: `${title} | ${site.name}`,
  description,
  alternates: { canonical: "/learn/ports-and-adapters" },
  openGraph: { type: "article", title, description, url: "/learn/ports-and-adapters" },
}

export default function PortsAndAdaptersPage() {
  return (
    <>
      <Navigation />
      <main>
        <PortsAndAdaptersLesson />
      </main>
    </>
  )
}
