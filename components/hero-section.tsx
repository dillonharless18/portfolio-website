import { Button } from "@/components/ui/button"
import { GitHubLogoIcon, LinkedInLogoIcon } from "@radix-ui/react-icons"
import { Download } from "lucide-react"
import Image from "next/image"
import { site } from "@/lib/site"

export function HeroSection() {
  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-16 lg:pt-20 scroll-mt-20 lg:scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          {/* Profile Image */}
          <div className="mb-8">
            <div className="relative w-48 h-48 mx-auto mb-8">
              <Image
                src="/dillonharless.jpeg"
                alt={site.name}
                fill
                className="rounded-full object-cover shadow-lg"
                priority
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-balance">
              Hi, I'm <span className="text-primary">{site.name}</span>
            </h1>

            <p className="text-xl sm:text-2xl text-muted-foreground max-w-3xl mx-auto text-balance">
              {site.title} | {site.focus}
            </p>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed text-pretty">
              8+ years building cloud applications on AWS and Azure. I architect and build new products from zero to
              production, and modernize legacy systems without downtime. <br /> <br />
              <a href="/ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline hover:no-underline transition-all duration-200">Ask my AI about me!</a>
            </p>

            {/* Social Links */}
            <div className="flex items-center justify-center space-x-6 pt-4">
              <Button variant="ghost" size="icon" className="w-12 h-12" asChild>
                <a href={site.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <GitHubLogoIcon className="w-6 h-6" />
                </a>
              </Button>
              <Button variant="ghost" size="icon" className="w-12 h-12" asChild>
                <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <LinkedInLogoIcon className="w-6 h-6" />
                </a>
              </Button>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button size="lg" className="w-full sm:w-auto" asChild>
                <a href="#experience">View My Experience</a>
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent" asChild>
                <a href={site.resume.href} download={site.resume.fileName}>
                  <Download className="w-4 h-4" />
                  Download CV
                </a>
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent" asChild>
                <a href="#contact">Get In Touch</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
