import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { spaceId } = await params;
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get("days") || "30");

    // Verify space ownership
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        userId: session.user.id,
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: "Space not found" },
        { status: 404 }
      );
    }

    const endDate = new Date();
    const startDate = subDays(endDate, days);

    // Get all testimonials in the period
    const testimonials = await prisma.testimonial.findMany({
      where: {
        spaceId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        id: true,
        type: true,
        status: true,
        rating: true,
        createdAt: true,
        approvedAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // Get previous period data for comparison
    const previousPeriodStart = subDays(startDate, days);
    const previousPeriodTestimonials = await prisma.testimonial.findMany({
      where: {
        spaceId,
        createdAt: {
          gte: previousPeriodStart,
          lt: startDate,
        },
      },
      select: {
        id: true,
        status: true,
      },
    });

    // Get space analytics records
    const spaceAnalytics = await prisma.spaceAnalytics.findMany({
      where: {
        spaceId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        date: "asc",
      },
    });

    return NextResponse.json({
      testimonials,
      previousPeriodTestimonials,
      spaceAnalytics,
      period: {
        days,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
