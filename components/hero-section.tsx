import { Button } from "@/components/ui/button"
import { GitHubLogoIcon, LinkedInLogoIcon } from "@radix-ui/react-icons"
import { Mail, ArrowDown } from "lucide-react"
import Image from "next/image"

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
                alt="Profile"
                fill
                className="rounded-full object-cover shadow-lg"
                priority
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-balance">
              Hi, I'm <span className="text-primary">Dillon Harless</span>
            </h1>

            <p className="text-xl sm:text-2xl text-muted-foreground max-w-3xl mx-auto text-balance">
              Fullstack Developer | Software Engineer
            </p>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed text-pretty">
              Full-stack engineer building scalable systems and leading teams to deliver with clarity and speed. <br /> <br />
              {/* TODO: Add a link to the AI page and style it as a link */}
              <a href="/ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline hover:no-underline transition-all duration-200">Ask my AI about me!</a>
            </p>

            {/* Social Links */}
            <div className="flex items-center justify-center space-x-6 pt-4">
              <Button variant="ghost" size="icon" className="w-12 h-12">
                <a href="https://github.com/dillonharless18" target="_blank" rel="noopener noreferrer">
                  <GitHubLogoIcon className="w-6 h-6" />
                </a>
                <span className="sr-only">GitHub</span>
              </Button>
              <Button variant="ghost" size="icon" className="w-12 h-12">
                <a href="https://www.linkedin.com/in/dillon-harless-2b91a4b8/" target="_blank" rel="noopener noreferrer">
                  <LinkedInLogoIcon className="w-6 h-6" />
                </a>
                <span className="sr-only">LinkedIn</span>
              </Button>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button size="lg" className="w-full sm:w-auto" asChild>
                <a href="#projects">View My Work</a>
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent" asChild>
                <a href="#contact">Get In Touch</a>
              </Button>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <ArrowDown className="w-6 h-6 text-muted-foreground" />
          </div>
        </div>
      </div>
    </section>
  )
}
