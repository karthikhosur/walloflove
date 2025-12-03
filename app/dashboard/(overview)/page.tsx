import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  TrendingUp,
  Video,
  MessageSquare,
  CheckCircle2,
  Clock,
  Star,
  ArrowRight,
  Eye
} from "lucide-react";
import { redirect } from "next/navigation";

export default async function DashboardOverview() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  // Fetch overview statistics
  const [
    totalSpaces,
    totalTestimonials,
    pendingTestimonials,
    approvedTestimonials,
    videoTestimonials,
    recentSpaces,
    recentTestimonials,
    user
  ] = await Promise.all([
    prisma.space.count({
      where: { userId: session.user.id },
    }),
    prisma.testimonial.count({
      where: {
        space: { userId: session.user.id },
      },
    }),
    prisma.testimonial.count({
      where: {
        space: { userId: session.user.id },
        status: "PENDING",
      },
    }),
    prisma.testimonial.count({
      where: {
        space: { userId: session.user.id },
        status: "APPROVED",
      },
    }),
    prisma.testimonial.count({
      where: {
        space: { userId: session.user.id },
        type: "VIDEO",
      },
    }),
    prisma.space.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: {
        _count: {
          select: { testimonials: true },
        },
      },
    }),
    prisma.testimonial.findMany({
      where: {
        space: { userId: session.user.id },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        space: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { videoCredits: true },
    }),
  ]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Welcome back! Here's an overview of your testimonials.
          </p>
        </div>
        <Link href="/dashboard/spaces/new">
          <Button size="lg" className="shadow-md hover:shadow-lg transition-shadow">
            <Plus className="h-4 w-4 mr-2" />
            New Space
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow duration-200 border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spaces</CardTitle>
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <Eye className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalSpaces}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Active collections
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow duration-200 border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Testimonials</CardTitle>
            <div className="p-2 bg-green-500/10 rounded-lg">
              <MessageSquare className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTestimonials}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-green-600 font-medium">{approvedTestimonials}</span> approved
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow duration-200 border-l-4 border-l-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <div className="p-2 bg-yellow-500/10 rounded-lg">
              <Clock className="h-4 w-4 text-yellow-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingTestimonials}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting approval
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow duration-200 border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Video Credits</CardTitle>
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Video className="h-4 w-4 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{user?.videoCredits || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {videoTestimonials} video testimonials
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Spaces */}
        <Card className="hover:shadow-md transition-shadow duration-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Spaces</CardTitle>
              <Link href="/dashboard/spaces">
                <Button variant="ghost" size="sm">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            <CardDescription>Your most recently created spaces</CardDescription>
          </CardHeader>
          <CardContent>
            {recentSpaces.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground mb-4">
                  No spaces yet. Create your first one to start collecting testimonials.
                </p>
                <Link href="/dashboard/spaces/new">
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Space
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentSpaces.map((space) => (
                  <Link
                    key={space.id}
                    href={`/dashboard/spaces/${space.slug}`}
                    className="block"
                  >
                    <div className="flex items-center justify-between p-4 rounded-xl border hover:border-primary/50 hover:bg-accent/50 transition-all duration-200">
                      <div className="flex items-center gap-3">
                        {space.logo ? (
                          <img
                            src={space.logo}
                            alt={space.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <span className="text-lg font-semibold text-primary">
                              {space.name.charAt(0)}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{space.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {space._count.testimonials} testimonials
                          </p>
                        </div>
                      </div>
                      <Badge variant={space.status === "ACTIVE" ? "default" : "secondary"}>
                        {space.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Testimonials */}
        <Card className="hover:shadow-md transition-shadow duration-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Testimonials</CardTitle>
              <Link href="/dashboard/spaces">
                <Button variant="ghost" size="sm">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            <CardDescription>Latest submissions across all spaces</CardDescription>
          </CardHeader>
          <CardContent>
            {recentTestimonials.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">
                  No testimonials yet. Start collecting!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentTestimonials.map((testimonial) => (
                  <div
                    key={testimonial.id}
                    className="p-4 rounded-xl border hover:border-primary/50 hover:bg-accent/50 transition-all duration-200 space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {testimonial.customerPhoto ? (
                          <img
                            src={testimonial.customerPhoto}
                            alt={testimonial.customerName}
                            className="w-8 h-8 rounded-full"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-semibold">
                              {testimonial.customerName.charAt(0)}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium">{testimonial.customerName}</p>
                          <p className="text-xs text-muted-foreground">
                            {testimonial.space.name}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={
                          testimonial.status === "APPROVED"
                            ? "default"
                            : testimonial.status === "PENDING"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {testimonial.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {testimonial.content}
                    </p>
                    {testimonial.rating && (
                      <div className="flex gap-0.5">
                        {Array.from({ length: testimonial.rating }).map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      {pendingTestimonials > 0 && (
        <Card className="border-yellow-200 bg-gradient-to-r from-yellow-50 to-amber-50">
          <CardHeader>
            <CardTitle className="text-yellow-900">Action Required</CardTitle>
            <CardDescription className="text-yellow-700">
              You have {pendingTestimonials} testimonial{pendingTestimonials !== 1 ? 's' : ''} waiting for review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/spaces">
              <Button className="bg-yellow-600 hover:bg-yellow-700">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Review Testimonials
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
