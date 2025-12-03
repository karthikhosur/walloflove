import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  CheckCircle2,
  Clock,
  XCircle
} from "lucide-react";
import { redirect } from "next/navigation";

export default async function SpacesPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const spaces = await prisma.space.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      _count: {
        select: {
          testimonials: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Get testimonial stats for each space
  const spacesWithStats = await Promise.all(
    spaces.map(async (space) => {
      const [approved, pending, rejected] = await Promise.all([
        prisma.testimonial.count({
          where: { spaceId: space.id, status: "APPROVED" },
        }),
        prisma.testimonial.count({
          where: { spaceId: space.id, status: "PENDING" },
        }),
        prisma.testimonial.count({
          where: { spaceId: space.id, status: "REJECTED" },
        }),
      ]);

      return {
        ...space,
        stats: { approved, pending, rejected },
      };
    })
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Spaces</h1>
          <p className="text-muted-foreground">
            Manage your testimonial collection spaces
          </p>
        </div>
        <Link href="/dashboard/spaces/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Space
          </Button>
        </Link>
      </div>

      {/* Spaces Grid */}
      {spaces.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Plus className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">No spaces yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  Create your first space to start collecting testimonials from your customers
                </p>
              </div>
              <Link href="/dashboard/spaces/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Space
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {spacesWithStats.map((space) => (
            <Link key={space.id} href={`/dashboard/spaces/${space.slug}`}>
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:scale-[1.02]">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      {space.logo ? (
                        <img
                          src={space.logo}
                          alt={space.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <span className="text-xl font-semibold">
                            {space.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate">{space.name}</CardTitle>
                        <CardDescription className="truncate">
                          /{space.slug}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge
                      variant={
                        space.status === "ACTIVE"
                          ? "default"
                          : space.status === "PAUSED"
                          ? "secondary"
                          : "outline"
                      }
                    >
                      {space.status}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent>
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-green-50">
                      <div className="flex items-center justify-center gap-1 text-green-700">
                        <CheckCircle2 className="h-3 w-3" />
                        <span className="text-sm font-semibold">
                          {space.stats.approved}
                        </span>
                      </div>
                      <p className="text-[10px] text-green-600">Approved</p>
                    </div>
                    <div className="p-2 rounded-lg bg-yellow-50">
                      <div className="flex items-center justify-center gap-1 text-yellow-700">
                        <Clock className="h-3 w-3" />
                        <span className="text-sm font-semibold">
                          {space.stats.pending}
                        </span>
                      </div>
                      <p className="text-[10px] text-yellow-600">Pending</p>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-50">
                      <div className="flex items-center justify-center gap-1 text-gray-700">
                        <XCircle className="h-3 w-3" />
                        <span className="text-sm font-semibold">
                          {space.stats.rejected}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-600">Rejected</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
