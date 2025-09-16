import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, ArrowRight } from "lucide-react"
import Image from "next/image"

const blogPosts = [
  {
    title: "Using Styled Components in React - Advantages and Disadvantages",
    excerpt:
      "Coming Soon!",
    image: "/blog_styled_components.png",
    category: "React",
    date: "10-01-2025",
    // readTime: "8 min read",
  },
  {
    title: "CDK Infrastructure Dos and Don'ts",
    excerpt:
      "Also coming soon, heh...",
    image: "/blog_cdk_dos_and_donts.png",
    category: "AWS CDK",
    date: "10-08-2025",
    // readTime: "6 min read",
  },
  {
    title: "API Design Best Practices",
    excerpt: "You guessed it, coming soon!",
    image: "/api_design_best_practices.png",
    category: "API",
    date: "10-15-2025",
    // readTime: "10 min read",
  },
  // {
  //   title: "Building Scalable React Applications",
  //   excerpt:
  //     "Learn the best practices for structuring large React applications with proper state management and component architecture.",
  //   image: "/react-code-screen.png",
  //   category: "React",
  //   date: "2024-01-15",
  //   readTime: "8 min read",
  // },
  // {
  //   title: "Modern CSS Techniques for 2024",
  //   excerpt:
  //     "Explore the latest CSS features including container queries, cascade layers, and modern layout techniques.",
  //   image: "/placeholder-5n23j.png",
  //   category: "CSS",
  //   date: "2024-01-10",
  //   readTime: "6 min read",
  // },
  // {
  //   title: "API Design Best Practices",
  //   excerpt: "A comprehensive guide to designing RESTful APIs that are maintainable, scalable, and developer-friendly.",
  //   image: "/placeholder-o4cis.png",
  //   category: "Backend",
  //   date: "2024-01-05",
  //   readTime: "10 min read",
  // },
]

export function BlogSection() {
  return (
    <section id="blog" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">Latest Articles</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            Sharing insights, tutorials, and thoughts on web development and technology. Coming Soon!
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all duration-300 cursor-pointer">
              <div className="relative overflow-hidden">
                <Image
                  src={post.image || "/placeholder.svg"}
                  alt={post.title}
                  width={300}
                  height={200}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <Badge className="absolute top-4 left-4" variant="secondary">
                  {post.category}
                </Badge>
              </div>

              <CardHeader>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(post.date).toLocaleDateString()}</span>
                  <span>•</span>
                  {/* <span>{post.readTime}</span> */}
                </div>
                <CardTitle className="text-xl group-hover:text-primary transition-colors text-balance">
                  {post.title}
                </CardTitle>
                <CardDescription className="text-pretty">{post.excerpt}</CardDescription>
              </CardHeader>

              <CardContent>
                <Button variant="ghost" className="p-0 h-auto font-medium group-hover:text-primary">
                  Read More
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg">
            View All Articles
          </Button>
        </div>
      </div>
    </section>
  )
}
