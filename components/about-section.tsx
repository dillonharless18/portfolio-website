import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"

const skills = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Python",
  "PostgreSQL",
  "MongoDB",
  "AWS",
  "Docker",
  "GraphQL",
  "Tailwind CSS",
  "Git",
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
                With over 5 years of experience in fullstack development, I specialize in building modern web
                applications that are both performant and user-friendly. My journey began with a curiosity for how
                things work, which led me to pursue computer science and eventually become a software engineer.
              </p>

              <p className="text-lg leading-relaxed text-pretty">
                I believe in writing clean, maintainable code and staying up-to-date with the latest technologies. When
                I'm not coding, you can find me contributing to open-source projects, writing technical articles, or
                exploring new frameworks.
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
                <Image src="/developer-multiple-monitors.png" alt="About me" fill className="object-cover" />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
