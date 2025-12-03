import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const demoTestimonials = [
  {
    id: "1",
    content: "This product completely transformed how we handle customer feedback. The interface is intuitive and our customers love how easy it is to share their experiences!",
    rating: 5,
    customerName: "Sarah Johnson",
    customerTitle: "Product Manager",
    customerCompany: "TechCorp",
    customerPhoto: null,
  },
  {
    id: "2",
    content: "Amazing tool! We've collected over 100 testimonials in just the first month. The Wall of Love feature makes it super easy to showcase them on our website.",
    rating: 5,
    customerName: "Michael Chen",
    customerTitle: "CEO",
    customerCompany: "StartupXYZ",
    customerPhoto: null,
  },
  {
    id: "3",
    content: "Simple, elegant, and effective. Exactly what we needed to build trust with potential customers. Highly recommend!",
    rating: 5,
    customerName: "Emily Rodriguez",
    customerTitle: "Marketing Director",
    customerCompany: "GrowthLabs",
    customerPhoto: null,
  },
];

const TestimonialCard = ({ testimonial }: { testimonial: typeof demoTestimonials[0] }) => {
  const initials = testimonial.customerName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Card className="h-full">
      <CardContent className="p-6">
        {/* Rating */}
        <div className="flex gap-1 mb-4">
          {[...Array(5)].map((_, i) => (
            <span key={i} className="text-lg text-yellow-400">
              ★
            </span>
          ))}
        </div>

        {/* Content */}
        <p className="text-muted-foreground mb-6 leading-relaxed">
          "{testimonial.content}"
        </p>

        {/* Customer Info */}
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{testimonial.customerName}</p>
            <p className="text-sm text-muted-foreground">
              {testimonial.customerTitle} at {testimonial.customerCompany}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function Demo() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <h1 className="text-2xl font-bold">Wall of Love</h1>
            </Link>
            <nav className="flex gap-4">
              <Link href="/spaces/new">
                <Button>Create Your Own</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Demo Header */}
      <section className="border-b bg-white">
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-4xl font-bold mb-4">Demo Wall of Love</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            This is an example of how your testimonials will look when displayed
            on your Wall of Love
          </p>
        </div>
      </section>

      {/* Testimonials Grid */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {demoTestimonials.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="max-w-3xl mx-auto text-center">
          <CardHeader>
            <CardTitle className="text-3xl">Create Your Own Wall of Love</CardTitle>
            <CardDescription className="text-lg">
              Start collecting and displaying testimonials in minutes
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <Link href="/spaces/new">
              <Button size="lg">Get Started Free</Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>Wall of Love - Built with Next.js and shadcn/ui</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
