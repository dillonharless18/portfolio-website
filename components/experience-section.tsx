import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Award, GraduationCap } from "lucide-react"

// Curated from the resume PDF in public/ (the AI chat reads the full resume; this is the short version).
// Update it by hand when the resume changes.

const certifications = [
  "AWS Certified Solutions Architect - Professional",
  "AWS Certified AI Practitioner",
  "AWS Certified Developer - Associate",
]

type Role = {
  title: string
  company: string
  period: string
  note?: string
  highlights: string[]
  stack?: string[]
}

const roles: Role[] = [
  {
    title: "Software Engineer III",
    company: "7Factor",
    period: "October 2025 - Present",
    note: "Promoted from Software Engineer II in September 2026",
    highlights: [
      "Led large parts of a six-team (~20 engineers), zero-downtime migration of a healthcare client's multi-million-dollar platform, moving business logic out of stored procedures into test-driven .NET",
      "Served as acting team lead for a 4-engineer team during the lead's extended absence",
      "Cut UI page loads from 30+ second timeouts to under 2 seconds by introducing Redis caching, moving filtering from memory into SQL, and adding paging",
      "Drove AI coding-agent adoption: built an agentic pipeline used by 3 teams and ran weekly workshops for 20-30 engineers",
    ],
    stack: ["C#", ".NET", "SQL Server", "Redis", "React", "TypeScript", "Azure", "Terraform"],
  },
  {
    title: "Career Break",
    company: "",
    period: "February 2025 - October 2025",
    highlights: ["Family leave after the birth of a child, plus self-directed technical study"],
  },
  {
    title: "Senior Software Engineer",
    company: "DMI",
    period: "April 2024 - February 2025",
    highlights: [
      "Built a centralized LLM platform for a Fortune 500 pharmaceutical client that unified AI chat across internal products with use-case-specific prompt suites and RAG, growing adoption from 2 to 4+ products",
      "Enabled streaming chat responses with Gemini by tracing LangChain's Vertex AI client source and finding async streaming support the docs said didn't exist",
      "Helped launch an LLM evaluation tool using RAGAS to baseline platform quality",
    ],
    stack: ["Python", "LangChain", "Vertex AI (Gemini)", "RAGAS"],
  },
  {
    title: "Co-founder & Lead Engineer",
    company: "CloudFruit",
    period: "October 2022 - April 2024",
    note: "Concurrent with AWS; full-time from October 2023",
    highlights: [
      "Co-founded a software company with two partners and led three offshore developers using Scrum and TDD, building custom ERP and planning software for a roughly 200-person client",
      "Architected and built a three-module ERP integrating AI-driven OCR and QuickBooks Desktop",
      "Cut time to deploy a fully permissioned API endpoint by about 70% by creating a serverless API framework on AWS CDK",
    ],
    stack: ["TypeScript", "React", "AWS CDK", "C#/.NET"],
  },
  {
    title: "Software Development Engineer",
    company: "AWS",
    period: "October 2022 - October 2023",
    highlights: [
      "Developed and maintained a large-scale ETL application in Java that processed over 100 TB of data daily",
      "Saved roughly 4,000 Data Engineer hours per month by rebuilding a slow, unreliable Python tool every data engineer depended on into a fast, resilient one",
      "Cut recurring P1 incidents, including data corruption and overnight pages, from several a week to about one every other month",
    ],
    stack: ["Java", "Python", "Scala", "Airflow", "TypeScript", "AWS CDK"],
  },
  {
    title: "Lead Software Engineer",
    company: "CORE",
    period: "June 2021 - October 2022",
    highlights: [
      "Co-built COREConnect, a disaster response platform that let people in need and the responders helping them share information once instead of resubmitting it to several organizations, cutting duplicative work by up to 90%",
      "Hired and led three offshore developers as the product grew, running the team with Scrum",
      "Architected, developed, and deployed the serverless application with infrastructure as code (AWS CDK) and CI/CD",
    ],
    stack: ["TypeScript", "React", "Next.js", "GraphQL", "AWS CDK", "PostgreSQL"],
  },
  {
    title: "Full Stack Software Developer",
    company: "New Hanover Regional Medical Center",
    period: "November 2018 - June 2021",
    highlights: [
      "Saved $20,000 a month by redesigning a proposed DynamoDB data model that full-scanned on every query, using composite keys and GSIs so access patterns ran as queries",
      "Delivered a cryptocurrency rewards application (React Native, Python) to about 7,000 hospital employees",
      "Created Alexa skills and Lex chatbots that supported nurses' hourly rounding and let patients give feedback on their stay",
    ],
    stack: ["TypeScript", "React", "Python", "Alexa Skills Kit"],
  },
  {
    title: "Software Developer Intern",
    company: "Liberty Healthcare",
    period: "May 2017 - November 2018",
    highlights: ["Built ASP.NET Core (C#) web applications and T-SQL stored procedures feeding SAP Crystal Reports"],
  },
]

const education = [
  { degree: "M.S. in Computer Science and Information Systems", school: "University of North Carolina Wilmington", year: "May 2022" },
  { degree: "B.S. in Computer Science and Information Systems", school: "University of North Carolina Wilmington", year: "2017" },
]

export function ExperienceSection() {
  return (
    <section id="experience" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30 scroll-mt-16">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">Experience</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            Where I've worked and what changed because of it
          </p>
        </div>

        {/* Certifications */}
        <ul className="grid sm:grid-cols-3 gap-4 mb-14">
          {certifications.map((certification) => (
            <li key={certification}>
              <Card className="h-full py-4">
                <CardContent className="flex items-center gap-3 px-4">
                  <Award className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="text-sm font-medium text-pretty">{certification}</span>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>

        {/* Roles */}
        <ol className="relative border-l border-border ml-2 space-y-10">
          {roles.map((role) => (
            <li key={`${role.title}-${role.period}`} className="relative pl-6 sm:pl-8">
              <span
                className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-primary"
                aria-hidden="true"
              />
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-4 gap-y-1">
                <h3 className="text-xl font-semibold text-balance">
                  {role.title}
                  {role.company && <span className="text-muted-foreground font-normal"> · {role.company}</span>}
                </h3>
                <p className="text-sm text-muted-foreground sm:shrink-0">{role.period}</p>
              </div>
              {role.note && <p className="text-sm text-muted-foreground italic mt-1">{role.note}</p>}

              <ul className="mt-3 space-y-2 list-disc pl-5 marker:text-muted-foreground">
                {role.highlights.map((highlight) => (
                  <li key={highlight} className="leading-relaxed text-pretty">
                    {highlight}
                  </li>
                ))}
              </ul>

              {role.stack && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {role.stack.map((tech) => (
                    <Badge key={tech} variant="outline" className="text-xs">
                      {tech}
                    </Badge>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>

        {/* Education */}
        <div className="mt-14">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary" aria-hidden="true" />
            Education
          </h3>
          <ul className="space-y-2">
            {education.map((item) => (
              <li key={item.degree} className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-4">
                <span>
                  <span className="font-medium">{item.degree}</span>
                  <span className="text-muted-foreground"> · {item.school}</span>
                </span>
                <span className="text-sm text-muted-foreground sm:shrink-0">{item.year}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
