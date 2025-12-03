import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout";
import { auth } from "@/auth";
import { Video, MessageSquare, Star, Sparkles, Zap, Shield, Code, BarChart3, ArrowRight, Check } from "lucide-react";

export default async function Home() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-background">
      <Header session={session} />

      {/* Hero Section - Mainline Style */}
      <section className="container mx-auto px-4 lg:px-8 pt-20 lg:pt-32 pb-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-8">
            <Badge variant="secondary" className="px-4 py-1.5 rounded-full">
              <Sparkles className="w-3 h-3 mr-2 inline" />
              Trusted by 500+ businesses
            </Badge>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              Collect testimonials that{" "}
              <span className="bg-gradient-to-r from-primary via-purple-600 to-primary bg-clip-text text-transparent animate-gradient">
                convert
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              The easiest way to collect video and text testimonials from your customers.
              Build trust and social proof in minutes.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href={session ? "/spaces/new" : "/auth/signup"}>
                <Button size="lg" className="text-lg h-12 px-8 rounded-xl shadow-sm transition-all hover:shadow-md group">
                  Get Started Free
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/demo">
                <Button size="lg" variant="outline" className="text-lg h-12 px-8 rounded-xl transition-all hover:bg-accent">
                  <Video className="w-4 h-4 mr-2" />
                  Watch Demo
                </Button>
              </Link>
            </div>

            <p className="text-sm text-muted-foreground">
              No credit card required • Setup in 2 minutes
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section - Mainline Style */}
      <section className="container mx-auto px-4 lg:px-8 py-12">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              { value: "10K+", label: "Testimonials" },
              { value: "500+", label: "Companies" },
              { value: "4.9/5", label: "Rating" },
              { value: "99%", label: "Satisfaction" }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section - Mainline Style */}
      <section className="container mx-auto px-4 lg:px-8 py-20 lg:py-32">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <Badge variant="secondary" className="rounded-full">Features</Badge>
            <h2 className="text-4xl md:text-5xl font-bold">
              Everything you need
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Powerful features to collect, manage, and display customer testimonials
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Video,
                title: "Video Testimonials",
                description: "Record professional video testimonials directly in the browser. No software needed."
              },
              {
                icon: MessageSquare,
                title: "Text Testimonials",
                description: "Quick and easy text reviews. Let customers choose their preferred format."
              },
              {
                icon: Star,
                title: "Wall of Love",
                description: "Showcase testimonials with beautiful, customizable layouts and themes."
              },
              {
                icon: Code,
                title: "Easy Embed",
                description: "Copy-paste embed code that works on any platform. Fully responsive."
              },
              {
                icon: Sparkles,
                title: "Custom Branding",
                description: "Add your logo, colors, and custom messages to collection pages."
              },
              {
                icon: BarChart3,
                title: "Analytics",
                description: "Track views, conversions, and engagement metrics for all testimonials."
              },
              {
                icon: Shield,
                title: "Moderation",
                description: "Approve, edit, or archive testimonials. Complete control over content."
              },
              {
                icon: Zap,
                title: "Auto-Pilot",
                description: "Send automated email requests to customers. Track all responses."
              }
            ].map((feature, index) => (
              <Card key={index} className="bg-card rounded-xl border shadow-sm transition-all hover:shadow-md group">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works - Mainline Style */}
      <section className="container mx-auto px-4 lg:px-8 py-20 lg:py-32">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <Badge variant="secondary" className="rounded-full">Process</Badge>
            <h2 className="text-4xl md:text-5xl font-bold">
              How it works
            </h2>
            <p className="text-xl text-muted-foreground">
              Start collecting testimonials in 3 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {[
              {
                step: "01",
                title: "Create a Space",
                description: "Set up your testimonial collection page in under 2 minutes. Customize questions and branding."
              },
              {
                step: "02",
                title: "Share Your Link",
                description: "Send the link to your customers via email, social media, or add it to your website."
              },
              {
                step: "03",
                title: "Display & Convert",
                description: "Embed your Wall of Love on your website and watch conversions grow."
              }
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="mb-4">
                  <div className="text-5xl md:text-6xl font-bold text-primary/10">{item.step}</div>
                </div>
                <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof - Mainline Style */}
      <section className="container mx-auto px-4 lg:px-8 py-20">
        <div className="max-w-6xl mx-auto">
          <Card className="bg-card rounded-2xl border shadow-sm p-8 md:p-12">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <Badge variant="secondary" className="rounded-full">Testimonials</Badge>
                <h2 className="text-3xl md:text-4xl font-bold">
                  Loved by businesses worldwide
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Join hundreds of businesses that trust Wall of Love to collect
                  and showcase their customer testimonials.
                </p>
                <ul className="space-y-3">
                  {[
                    "Increase conversion rates by up to 34%",
                    "Build trust with authentic customer stories",
                    "Save hours with automated collection"
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid gap-4">
                {[
                  {
                    quote: "Wall of Love made it incredibly easy to collect video testimonials from our customers. The results speak for themselves!",
                    author: "Sarah Chen",
                    role: "Marketing Director"
                  },
                  {
                    quote: "Best testimonial tool we've used. Simple, powerful, and our conversion rate increased by 28%.",
                    author: "Michael Rodriguez",
                    role: "Founder"
                  }
                ].map((testimonial, index) => (
                  <Card key={index} className="bg-muted/50 rounded-xl border-0 shadow-none">
                    <CardContent className="p-6">
                      <p className="text-sm leading-relaxed mb-4">"{testimonial.quote}"</p>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-semibold text-primary">
                            {testimonial.author.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{testimonial.author}</div>
                          <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* CTA Section - Mainline Style */}
      <section className="container mx-auto px-4 lg:px-8 py-20 lg:py-32">
        <Card className="max-w-4xl mx-auto bg-card rounded-2xl border shadow-lg">
          <CardContent className="p-12 md:p-16 text-center space-y-8">
            <Badge variant="secondary" className="rounded-full">
              <Sparkles className="w-3 h-3 mr-2 inline" />
              Start Free Today
            </Badge>

            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-bold">
                Ready to collect testimonials?
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Join hundreds of businesses using Wall of Love to build trust and convert more customers
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href={session ? "/spaces/new" : "/auth/signup"}>
                <Button size="lg" className="text-lg h-12 px-8 rounded-xl shadow-sm transition-all hover:shadow-md group">
                  Get Started Free
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>

            <p className="text-sm text-muted-foreground">
              No credit card required • Free plan available forever
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Footer - Mainline Style */}
      <footer className="border-t bg-muted/30 mt-20">
        <div className="container mx-auto px-4 lg:px-8 py-12 md:py-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  <Star className="w-4 h-4 text-primary-foreground fill-current" />
                </div>
                <span className="font-bold text-lg">Wall of Love</span>
              </div>
              <p className="text-sm text-muted-foreground mb-4 max-w-sm">
                The easiest way to collect and display customer testimonials.
                Build trust and convert more customers.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="/features" className="hover:text-foreground transition-colors">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
                <li><Link href="/demo" className="hover:text-foreground transition-colors">Demo</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="/docs" className="hover:text-foreground transition-colors">Documentation</Link></li>
                <li><Link href="/guides" className="hover:text-foreground transition-colors">Guides</Link></li>
                <li><Link href="/support" className="hover:text-foreground transition-colors">Support</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="/about" className="hover:text-foreground transition-colors">About</Link></li>
                <li><Link href="/blog" className="hover:text-foreground transition-colors">Blog</Link></li>
                <li><Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2024 Wall of Love. Built with Next.js and shadcn/ui.
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
