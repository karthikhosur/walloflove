import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// GET: Fetch testimonials for the wall of love
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const { spaceId } = await params;

    // Fetch space with wall config
    const space = await prisma.space.findUnique({
      where: { id: spaceId },
      include: {
        wallOfLove: true,
      },
    });

    if (!space) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 });
    }

    // Fetch approved testimonials
    const where: any = {
      spaceId,
      status: "APPROVED",
      isArchived: false,
      permissionGiven: true,
    };

    // Apply wall filters
    if (space.wallOfLove) {
      if (space.wallOfLove.showOnlyFeatured) {
        where.isFeatured = true;
      }
      if (space.wallOfLove.showOnlyLiked) {
        where.isLiked = true;
      }
      if (space.wallOfLove.filterByTags.length > 0) {
        where.tags = {
          hasSome: space.wallOfLove.filterByTags,
        };
      }
    }

    const testimonials = await prisma.testimonial.findMany({
      where,
      orderBy: [
        { isFeatured: "desc" },
        { rating: "desc" },
        { createdAt: "desc" },
      ],
      take: space.wallOfLove?.maxTestimonials || 20,
      select: {
        id: true,
        content: true,
        rating: true,
        customerName: true,
        customerEmail: true,
        customerPhoto: true,
        customerTitle: true,
        customerCompany: true,
        customerWebsite: true,
        isFeatured: true,
        tags: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      testimonials,
      config: space.wallOfLove || {
        title: "Wall of Love",
        theme: "LIGHT",
      },
    });
  } catch (error) {
    console.error("Error fetching wall testimonials:", error);
    return NextResponse.json(
      { error: "Failed to fetch testimonials" },
      { status: 500 }
    );
  }
}

// PUT: Update wall configuration
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { spaceId } = await params;

    // Verify space ownership
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        userId: session.user.id,
      },
    });

    if (!space) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 });
    }

    const body = await request.json();

    // Update or create wall config
    const wallConfig = await prisma.wallOfLove.upsert({
      where: { spaceId },
      create: {
        ...body,
        spaceId,
      },
      update: body,
    });

    return NextResponse.json(wallConfig);
  } catch (error) {
    console.error("Error updating wall config:", error);
    return NextResponse.json(
      { error: "Failed to update wall config" },
      { status: 500 }
    );
  }
}
