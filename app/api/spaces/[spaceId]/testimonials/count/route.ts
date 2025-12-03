import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const { spaceId } = await params;

    const count = await prisma.testimonial.count({
      where: {
        spaceId,
        status: "APPROVED",
      },
    });

    return NextResponse.json({ count });
  } catch (error) {
    console.error("Error fetching testimonial count:", error);
    return NextResponse.json(
      { error: "Failed to fetch count" },
      { status: 500 }
    );
  }
}
