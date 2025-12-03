import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Public endpoint to fetch space by slug (no auth required)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const space = await prisma.space.findFirst({
      where: {
        slug: slug,
        status: "ACTIVE", // Only return active spaces
      },
      select: {
        id: true,
        name: true,
        slug: true,
        logo: true,
        headerTitle: true,
        customMessage: true,
        primaryColor: true,
        wallOfLove: true, // This replaces include
        // Don't expose sensitive fields like userId, email settings, etc.
      },
    });

    if (!space) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 });
    }

    return NextResponse.json(space);
  } catch (error) {
    console.error("Error fetching public space:", error);
    return NextResponse.json(
      { error: "Failed to fetch space" },
      { status: 500 }
    );
  }
}
