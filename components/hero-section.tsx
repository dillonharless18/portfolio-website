import { Button } from "@/components/ui/button"
import { Github, Linkedin, Mail, ArrowDown } from "lucide-react"
import Image from "next/image"

export function HeroSection() {
  return (
    <section id="home" className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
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
              <a href="https://www.dillonharless.com/ai" target="_blank" rel="noopener noreferrer">Ask my AI about me!</a>
            </p>

            {/* Social Links */}
            <div className="flex items-center justify-center space-x-6 pt-4">
              <Button variant="ghost" size="icon" className="w-12 h-12">
                <Github className="w-6 h-6" />
                <span className="sr-only">GitHub</span>
              </Button>
              <Button variant="ghost" size="icon" className="w-12 h-12">
                <Linkedin className="w-6 h-6" />
                <span className="sr-only">LinkedIn</span>
              </Button>
              <Button variant="ghost" size="icon" className="w-12 h-12">
                <Mail className="w-6 h-6" />
                <span className="sr-only">Email</span>
              </Button>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button size="lg" className="w-full sm:w-auto">
                View My Work
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                Get In Touch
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
