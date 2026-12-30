import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { exercises } from "@/lib/learn/exercises"
import { authorSurnames } from "@/lib/learn/sources"
import { site } from "@/lib/site"

const description =
  "Interactive exercises on software design. Each one is built from named sources, including the ones that disagree, and lets you test the argument yourself."

export const metadata: Metadata = {
  title: `Learn | ${site.name}`,
  description,
  alternates: { canonical: "/learn" },
  openGraph: { title: `Learn | ${site.name}`, description, url: "/learn" },
}

export default function LearnIndex() {
  return (
    <>
      <Navigation />
      <main className="mx-auto w-full max-w-4xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight">Learn</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground text-pretty">
          Exercises on software design questions I wanted a straight answer to. Each one pairs a short article
          with a playground, so you can check the argument yourself, and each is built from named sources,
          including the ones that disagree.
        </p>

        <ul className="mt-10 grid gap-6">
          {exercises.map((exercise) => {
            const href = `/learn/${exercise.slug}`
            const authors = authorSurnames(exercise.sources)

            return (
              <li key={exercise.slug}>
                <Card className="gap-4 transition-colors hover:border-primary/50">
                  <CardHeader>
                    <CardDescription>{exercise.title}</CardDescription>
                    <CardTitle className="text-2xl leading-tight">
                      <Link href={href} className="underline-offset-4 hover:underline">
                        {exercise.question}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground text-pretty">{exercise.summary}</p>
                    <div className="flex flex-wrap gap-2">
                      {exercise.topics.map((topic) => (
                        <Badge key={topic} variant="outline">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Built from{" "}
                      <Link href={`${href}#sources`} className="font-medium text-foreground underline underline-offset-2">
                        {exercise.sources.length} sources
                      </Link>
                      : {authors.join(", ")}.
                    </p>
                    <Link
                      href={href}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Open the exercise
                      <ArrowRight className="size-4" />
                    </Link>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      </main>
    </>
  )
}
