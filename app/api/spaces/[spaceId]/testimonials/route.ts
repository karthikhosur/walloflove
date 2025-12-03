import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST: Create a new testimonial
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const { spaceId } = await params;
    const body = await request.json();

    const {
      type = "TEXT",
      content,
      videoUrl,
      rating,
      customerName,
      customerEmail,
      customerPhoto,
      customerTitle,
      customerCompany,
      permissionGiven,
      extraAnswers,
    } = body;

    // Validate required fields
    if (!content || !customerName || !customerEmail) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify space exists
    const space = await prisma.space.findUnique({
      where: { id: spaceId },
    });

    if (!space) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 });
    }

    // Create testimonial
    const testimonial = await prisma.testimonial.create({
      data: {
        type,
        content,
        videoUrl,
        rating,
        customerName,
        customerEmail,
        customerPhoto,
        customerTitle,
        customerCompany,
        permissionGiven: permissionGiven || false,
        extraAnswers,
        spaceId,
      },
    });

    return NextResponse.json(testimonial, { status: 201 });
  } catch (error) {
    console.error("Error creating testimonial:", error);
    return NextResponse.json(
      { error: "Failed to create testimonial" },
      { status: 500 }
    );
  }
}

// GET: Fetch all testimonials for a space
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const { spaceId } = await params;

    const testimonials = await prisma.testimonial.findMany({
      where: {
        spaceId,
        isArchived: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(testimonials);
  } catch (error) {
    console.error("Error fetching testimonials:", error);
    return NextResponse.json(
      { error: "Failed to fetch testimonials" },
      { status: 500 }
    );
  }
}
