import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ExternalLink } from "lucide-react"
import Image from "next/image"
import { GitHubLogoIcon } from "@radix-ui/react-icons"

const projects = [
  {
    title: "Code-ified Lambda Factory",
    description:
      "A framework that streamlines Lambda creation in CDK apps by auto-discovering functions and wiring them into your infrastructure. It's a simple way to create Lambda functions in your CDK app, and drastically sped up our deployment time.",
    image: "/lambda_factory_ghiblified.png",
    technologies: ["Typescript", "Node.js", "AWS CDK", "Lambda", "DevOps", "Serverless"],
    liveUrl: "#",
    githubUrl: "https://github.com/dillonharless18/lambdas-erp",
  },
  {
    title: "CDK Infrastructure for a Serverless ERP",
    description:
      "A very robust AWS CDK application for creating and managing the infrastructure of a serverless ERP application I built for a customer. It happens to leverage the Code-ified Lambda Factory to create Lambda functions!",
    image: "/cdk_infra_ghiblified.png",
    technologies: ["TypeScript", "Node.js", "AWS CDK", "DevOps", "Serverless"],
    liveUrl: "#",
    githubUrl: "https://github.com/dillonharless18/cdk-infrastructure-serverless-erp",
  },
  {
    title: "Quickbooks Desktop Integration - Message-Driven Architecture",
    description:
      "A modular integration between Quickbooks Desktop and a third party application. It uses the Quickbooks Desktop SDK to read and write data to Quickbooks Desktop, and uses AWS SQS to send and receive messages between the two applications.",
    image: "/qbd_integration_ghiblified.png",
    technologies: [".NET", "C#", "Quickbooks Desktop SDK", "AWS", "SQS"],
    liveUrl: "#",
    githubUrl: "https://github.com/dillonharless18/QBD-integration-.NET",
  },
  {
    title: "Using ML to Predict Surf Conditions",
    description:
      "I used machine learning to predict surf conditions based on weather data and real historical human accounts I scraped from a local website called WBLiveSurf. I used a variety of methods to predict what's known as the Fun Factor. This was my graduate capstone project!",
    image: "/fun_factor_prediction_ghiblified.png",
    technologies: ["Python", "Pandas", "PyTorch", "Google Colab"],
    liveUrl: "#",
    githubUrl: "https://github.com/dillonharless18/TransformWBLiveSurfData",
  },
]

export function ProjectsSection() {
  return (
    <section id="projects" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">Featured Projects</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            A showcase of my recent work and the technologies I'm passionate about. Compiling info here is an ongoing process so please check back often!
            For some of these projects, I'll have the code, for others I'll maybe just have the website. I'm always adding more projects to this list!
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all duration-300">
              <div className="relative overflow-hidden">
                <Image
                  src={project.image || "/placeholder.svg"}
                  alt={project.title}
                  width={400}
                  height={300}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  style={{ objectPosition: 'center 20%' }} // 20% from top
                />
              </div>

              <CardHeader>
                <CardTitle className="text-xl">{project.title}</CardTitle>
                <CardDescription className="text-pretty">{project.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <Badge key={tech} variant="outline" className="text-xs">
                      {tech}
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-3">
                  {/* <Button size="sm" className="flex-1">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Live Demo
                  </Button> */}
                  <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                    <GitHubLogoIcon className="w-4 h-4 mr-2" />
                    Code
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg">
            View All Projects
          </Button>
        </div>
      </div>
    </section>
  )
}
