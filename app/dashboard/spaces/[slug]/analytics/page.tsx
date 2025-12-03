import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  MessageSquare,
  Video,
  Star,
  Eye,
  CheckCircle2,
  Clock
} from "lucide-react";

interface AnalyticsPageProps {
  params: Promise<{ slug: string }>;
}

export default async function AnalyticsPage({ params }: AnalyticsPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const { slug } = await params;

  const space = await prisma.space.findFirst({
    where: {
      slug: slug,
      userId: session.user.id,
    },
  });

  if (!space) {
    notFound();
  }

  // Fetch analytics data
  const [
    totalTestimonials,
    approvedTestimonials,
    pendingTestimonials,
    textTestimonials,
    videoTestimonials,
    averageRating,
    recentTestimonials,
  ] = await Promise.all([
    prisma.testimonial.count({
      where: { spaceId: space.id },
    }),
    prisma.testimonial.count({
      where: { spaceId: space.id, status: "APPROVED" },
    }),
    prisma.testimonial.count({
      where: { spaceId: space.id, status: "PENDING" },
    }),
    prisma.testimonial.count({
      where: { spaceId: space.id, type: "TEXT" },
    }),
    prisma.testimonial.count({
      where: { spaceId: space.id, type: "VIDEO" },
    }),
    prisma.testimonial.aggregate({
      where: { spaceId: space.id, rating: { not: null } },
      _avg: { rating: true },
    }),
    prisma.testimonial.findMany({
      where: { spaceId: space.id },
      orderBy: { createdAt: "desc" },
      take: 7,
      select: { createdAt: true },
    }),
  ]);

  const approvalRate = totalTestimonials > 0
    ? ((approvedTestimonials / totalTestimonials) * 100).toFixed(1)
    : 0;

  const avgRating = averageRating._avg.rating?.toFixed(1) || "N/A";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Analytics</h2>
        <p className="text-muted-foreground">
          Track performance and engagement metrics for this space
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Testimonials</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTestimonials}</div>
            <p className="text-xs text-muted-foreground">
              All time submissions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvalRate}%</div>
            <p className="text-xs text-muted-foreground">
              {approvedTestimonials} of {totalTestimonials} approved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgRating}</div>
            <p className="text-xs text-muted-foreground">
              Out of 5 stars
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Video Testimonials</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{videoTestimonials}</div>
            <p className="text-xs text-muted-foreground">
              {textTestimonials} text testimonials
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Submission Trends */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Submission Breakdown</CardTitle>
            <CardDescription>By type and status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Text</span>
                </div>
                <span className="font-semibold">{textTestimonials}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Video className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Video</span>
                </div>
                <span className="font-semibold">{videoTestimonials}</span>
              </div>
            </div>
            <div className="pt-4 border-t space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Approved</span>
                </div>
                <span className="font-semibold text-green-600">{approvedTestimonials}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm">Pending</span>
                </div>
                <span className="font-semibold text-yellow-600">{pendingTestimonials}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Space Settings</CardTitle>
            <CardDescription>Current configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm">Collection Type</span>
              <span className="font-medium text-sm">
                {space.collectionType}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm">Auto-Approve</span>
              <span className="font-medium text-sm">
                {space.autoApprove ? "Enabled" : "Disabled"}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm">Star Ratings</span>
              <span className="font-medium text-sm">
                {space.collectStarRating ? "Enabled" : "Disabled"}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm">Spam Protection</span>
              <span className="font-medium text-sm">
                {space.enableSpamProtection ? "Enabled" : "Disabled"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
