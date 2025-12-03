import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { TestimonialsList } from "@/components/testimonials-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Plus, MessageSquare, CheckCircle2, Clock, XCircle } from "lucide-react";

interface SpaceTestimonialsPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ status?: string; type?: string }>;
}

export default async function SpaceTestimonialsPage({
  params,
  searchParams,
}: SpaceTestimonialsPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const { slug } = await params;
  const search = await searchParams;

  const space = await prisma.space.findFirst({
    where: {
      slug: slug,
      userId: session.user.id,
    },
  });

  if (!space) {
    notFound();
  }

  // Build filter conditions
  const statusFilter = search.status || "all";
  const typeFilter = search.type || "all";

  const whereCondition: any = {
    spaceId: space.id,
  };

  if (statusFilter !== "all") {
    whereCondition.status = statusFilter.toUpperCase();
  }

  if (typeFilter !== "all") {
    whereCondition.type = typeFilter.toUpperCase();
  }

  // Fetch testimonials and stats
  const [testimonials, stats] = await Promise.all([
    prisma.testimonial.findMany({
      where: whereCondition,
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.testimonial.groupBy({
      by: ["status"],
      where: { spaceId: space.id },
      _count: true,
    }),
  ]);

  const statsMap = {
    total: testimonials.length,
    approved: stats.find((s) => s.status === "APPROVED")?._count || 0,
    pending: stats.find((s) => s.status === "PENDING")?._count || 0,
    rejected: stats.find((s) => s.status === "REJECTED")?._count || 0,
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsMap.total}</div>
            <p className="text-xs text-muted-foreground">All testimonials</p>
          </CardContent>
        </Card>

        <Link href={`/dashboard/spaces/${slug}?status=approved`}>
          <Card className="cursor-pointer hover:bg-accent transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {statsMap.approved}
              </div>
              <p className="text-xs text-muted-foreground">Ready to display</p>
            </CardContent>
          </Card>
        </Link>

        <Link href={`/dashboard/spaces/${slug}?status=pending`}>
          <Card className="cursor-pointer hover:bg-accent transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {statsMap.pending}
              </div>
              <p className="text-xs text-muted-foreground">Needs review</p>
            </CardContent>
          </Card>
        </Link>

        <Link href={`/dashboard/spaces/${slug}?status=rejected`}>
          <Card className="cursor-pointer hover:bg-accent transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {statsMap.rejected}
              </div>
              <p className="text-xs text-muted-foreground">Not approved</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Testimonials List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>
                {statusFilter === "all"
                  ? "All Testimonials"
                  : `${statusFilter.charAt(0).toUpperCase()}${statusFilter.slice(1)} Testimonials`}
              </CardTitle>
              <CardDescription>
                Manage and moderate your customer testimonials
              </CardDescription>
            </div>
            <Link href={`/dashboard/spaces/${slug}/collect`}>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Collect More
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <TestimonialsList
            testimonials={testimonials}
            spaceSlug={slug}
            spaceId={space.id}
          />
        </CardContent>
      </Card>
    </div>
  );
}
