import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { spaceSlug, source = "LINK", metadata } = await request.json();

    // Verify space ownership
    const space = await prisma.space.findFirst({
      where: {
        slug: spaceSlug,
        userId: session.user.id,
      },
    });

    if (!space) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 });
    }

    // Create invitation
    const invitation = await prisma.invitation.create({
      data: {
        recipientEmail: "public",  // For public links
        source: source,
        sourceMetadata: metadata,
        spaceId: space.id,
        status: "SENT",
      },
    });

    // Generate unique URL
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const invitationLink = `${baseUrl}/${spaceSlug}/submit?token=${invitation.token}`;

    return NextResponse.json({
      success: true,
      link: invitationLink,
      token: invitation.token,
      source: invitation.source,
    });
  } catch (error) {
    console.error("Error creating invitation link:", error);
    return NextResponse.json(
      { error: "Failed to create invitation link" },
      { status: 500 }
    );
  }
}
