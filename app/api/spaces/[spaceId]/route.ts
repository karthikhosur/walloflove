import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const { spaceId } = await params;

    const space = await prisma.space.findUnique({
      where: { id: spaceId },
      select: {
        id: true,
        name: true,
        slug: true,
        logo: true,
        headerTitle: true,
        customMessage: true,
        thankYouMessage: true,
        primaryColor: true,
        collectStarRating: true,
        showSocialProofCounter: true,
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: "Space not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(space);
  } catch (error) {
    console.error("Error fetching space:", error);
    return NextResponse.json(
      { error: "Failed to fetch space" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { spaceId } = await params;
    const body = await request.json();

    // Verify the space belongs to the user
    const existingSpace = await prisma.space.findFirst({
      where: {
        id: spaceId,
        userId: session.user.id,
      },
    });

    if (!existingSpace) {
      return NextResponse.json(
        { error: "Space not found or unauthorized" },
        { status: 404 }
      );
    }

    // Update the space
    const updatedSpace = await prisma.space.update({
      where: { id: spaceId },
      data: {
        name: body.name,
        headerTitle: body.headerTitle,
        customMessage: body.customMessage,
        thankYouMessage: body.thankYouMessage,
        collectStarRating: body.collectStarRating,
        collectionType: body.collectionType,
        autoApprove: body.autoApprove,
        enableSpamProtection: body.enableSpamProtection,
        videoDurationLimit: body.videoDurationLimit,
      },
    });

    return NextResponse.json(updatedSpace);
  } catch (error) {
    console.error("Error updating space:", error);
    return NextResponse.json(
      { error: "Failed to update space" },
      { status: 500 }
    );
  }
}
