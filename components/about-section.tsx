import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"

// Grouped the same way as the resume's Skills section.
const skillGroups = [
  { label: "Languages", skills: ["TypeScript", "Python", "Java", "C#", "SQL"] },
  { label: "Frameworks", skills: ["React", "Next.js", "Node.js", "GraphQL", ".NET", "ASP.NET Core"] },
  {
    label: "Cloud & DevOps",
    skills: ["AWS", "AWS CDK", "CloudFormation", "Terraform", "Docker", "Azure", "Airflow", "CI/CD"],
  },
  { label: "Data", skills: ["PostgreSQL", "SQL Server", "DynamoDB", "Redis"] },
  { label: "AI", skills: ["LangChain", "RAG", "RAGAS", "Vertex AI (Gemini)", "LLM evaluation", "AI coding agents"] },
]

export function AboutSection() {
  return (
    <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 scroll-mt-16">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">About Me</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            8+ years building cloud software for healthcare, disaster response, large enterprises, and startups
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-6">
            <div className="space-y-4">
              <p className="text-lg leading-relaxed text-pretty">
                I'm a software engineer with over 8 years of experience building cloud applications on AWS and Azure
                in TypeScript, Python, Java, and C#/.NET. My journey began as a sole developer building Alexa skills,
                and has since taken me through AWS, a software company I co-founded, and client work for healthcare
                and Fortune 500 companies.
              </p>

              <p className="text-lg leading-relaxed text-pretty">
                I architect and build new products from zero to production, modernize legacy systems without
                downtime, and lead teams along the way. I also teach teams to work effectively with AI coding
                agents. <a href="/ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline hover:no-underline transition-all duration-200">Ask my AI about me!</a>{" "}
                AI has made me far more productive, but it's not a replacement for human intelligence, and used
                carelessly it can just as easily slow a team down.
              </p>
            </div>

            {/* Skills */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Technologies I work with</h3>
              <dl className="space-y-3">
                {skillGroups.map((group) => (
                  <div key={group.label} className="sm:flex sm:items-baseline sm:gap-3">
                    <dt className="text-sm font-medium text-muted-foreground sm:w-32 sm:shrink-0 mb-1 sm:mb-0">
                      {group.label}
                    </dt>
                    <dd className="flex flex-wrap gap-2">
                      {group.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-sm">
                          {skill}
                        </Badge>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            <Card className="overflow-hidden">
              <div className="aspect-square relative">
                <Image src="/working_at_desk_ghibli.png" alt="Illustration of Dillon working at a desk" fill className="object-cover" />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
