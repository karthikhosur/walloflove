import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// GET - List all team members for a space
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

    // Verify user has access to this space
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        userId: session.user.id,
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: "Space not found or unauthorized" },
        { status: 404 }
      );
    }

    // Get all team members
    const teamMembers = await prisma.teamMember.findMany({
      where: {
        spaceId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profilePhoto: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(teamMembers);
  } catch (error) {
    console.error("Error fetching team members:", error);
    return NextResponse.json(
      { error: "Failed to fetch team members" },
      { status: 500 }
    );
  }
}

// POST - Invite a new team member
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { spaceId } = await params;
    const body = await request.json();
    const { userEmail, role } = body;

    if (!userEmail || !role) {
      return NextResponse.json(
        { error: "User email and role are required" },
        { status: 400 }
      );
    }

    // Verify user owns the space
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        userId: session.user.id,
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: "Space not found or unauthorized" },
        { status: 404 }
      );
    }

    // Find the user to invite
    const invitedUser = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!invitedUser) {
      return NextResponse.json(
        { error: "User with that email not found" },
        { status: 404 }
      );
    }

    // Check if already a team member
    const existing = await prisma.teamMember.findUnique({
      where: {
        userId_spaceId: {
          userId: invitedUser.id,
          spaceId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "User is already a team member" },
        { status: 400 }
      );
    }

    // Create team member
    const teamMember = await prisma.teamMember.create({
      data: {
        userId: invitedUser.id,
        spaceId,
        role,
        invitedBy: session.user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profilePhoto: true,
          },
        },
      },
    });

    // Create notification for the invited user
    await prisma.notification.create({
      data: {
        userId: invitedUser.id,
        type: "SYSTEM",
        title: "Team Invitation",
        message: `You've been invited to join "${space.name}" as a ${role}`,
        actionUrl: `/dashboard/spaces/${spaceId}`,
      },
    });

    return NextResponse.json(teamMember, { status: 201 });
  } catch (error) {
    console.error("Error inviting team member:", error);
    return NextResponse.json(
      { error: "Failed to invite team member" },
      { status: 500 }
    );
  }
}

// DELETE - Remove a team member
export async function DELETE(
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
    const memberId = searchParams.get("memberId");

    if (!memberId) {
      return NextResponse.json(
        { error: "Member ID is required" },
        { status: 400 }
      );
    }

    // Verify user owns the space
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        userId: session.user.id,
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: "Space not found or unauthorized" },
        { status: 404 }
      );
    }

    // Delete the team member
    await prisma.teamMember.delete({
      where: {
        id: memberId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error removing team member:", error);
    return NextResponse.json(
      { error: "Failed to remove team member" },
      { status: 500 }
    );
  }
}

// PATCH - Update team member role
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { spaceId } = await params;
    const body = await request.json();
    const { memberId, role } = body;

    if (!memberId || !role) {
      return NextResponse.json(
        { error: "Member ID and role are required" },
        { status: 400 }
      );
    }

    // Verify user owns the space
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        userId: session.user.id,
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: "Space not found or unauthorized" },
        { status: 404 }
      );
    }

    // Update the team member role
    const updated = await prisma.teamMember.update({
      where: {
        id: memberId,
      },
      data: {
        role,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profilePhoto: true,
          },
        },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating team member:", error);
    return NextResponse.json(
      { error: "Failed to update team member" },
      { status: 500 }
    );
  }
}
