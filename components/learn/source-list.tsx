import { citationNumber, stanceLabels, type Source, type Stance } from "@/lib/learn/sources"
import { ANCHOR_OFFSET, sourceAnchor } from "@/components/learn/cite"
import { cn } from "@/lib/utils"

const STANCE_ORDER: Stance[] = ["for", "against", "context"]

/** The works a Learn page is built from, grouped by which side of its question they argue. */
export function SourceList({ sources }: { sources: readonly Source[] }) {
  return (
    <div className="space-y-6">
      {STANCE_ORDER.map((stance) => {
        const group = sources.filter((source) => source.stance === stance)
        if (group.length === 0) return null

        return (
          <section key={stance} aria-label={stanceLabels[stance]}>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {stanceLabels[stance]}
            </h3>
            <ol className="mt-2 space-y-3">
              {group.map((source) => (
                <li
                  key={source.id}
                  id={sourceAnchor(source.id)}
                  className={cn("flex gap-2 rounded-md text-sm leading-relaxed target:bg-accent/10", ANCHOR_OFFSET)}
                >
                  <span className="shrink-0 font-mono text-xs leading-relaxed text-muted-foreground">
                    [{citationNumber(sources, source.id)}]
                  </span>
                  <span>
                    {source.authors},{" "}
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium underline underline-offset-2 hover:text-accent dark:hover:text-sky-400"
                    >
                      {source.title}
                    </a>
                    . {source.published}, {source.year}.
                    {source.section && <span className="text-muted-foreground"> See: {source.section}.</span>}
                    <span className="mt-0.5 block text-muted-foreground">{source.citedFor}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
