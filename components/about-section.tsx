import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"

const skills = [
  "React",
  "Next.js",
  "TypeScript",
  "AI (Cursor, Claude, GPT, etc.)",
  "RAGAS",
  "DeepEval",
  "Node.js",
  "Python",
  "PostgreSQL",
  "NoSQL",
  "AWS",
  "Docker",
  "GraphQL",
  "Tailwind CSS",
  "Git"
]

export function AboutSection() {
  return (
    <section id="about" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">About Me</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            Passionate about creating digital solutions that bridge the gap between design and functionality
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-6">
            <div className="space-y-4">
              <p className="text-lg leading-relaxed text-pretty">
                With over 8 years of experience in fullstack development, I specialize in building modern web
                applications that are both performant and user-friendly. My journey began as a sole developer building Alexa skills,
                and eventually led me to become a full-stack engineer working for startups and large corporations.
              </p>

              {/* TODO: Add a link to the AI page and style it as a link */}
              <p className="text-lg leading-relaxed text-pretty">
                I believe in writing clean, maintainable code and staying up-to-date with the latest technologies. I also love working 
                with AI and using it to build better products. <a href="https://www.dillonharless.com/ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline hover:no-underline transition-all duration-200"> Ask my AI about me! </a>
                It has made me 10x more productive, however, it's not a replacement for human intelligence. It can just as easily be used to make us 10x less productive!
              </p>
            </div>

            {/* Skills */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Technologies I work with</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            <Card className="overflow-hidden">
              <div className="aspect-square relative">
                {/* <Image src="/developer-multiple-monitors.png" alt="About me" fill className="object-cover" /> */}
                <Image src="/working_at_desk_ghibli.png" alt="About me" fill className="object-cover" />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
