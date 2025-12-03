import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { VIDEO_CREDIT_COST } from "@/lib/stripe";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const testimonial = await prisma.testimonial.findFirst({
      where: {
        id: id,
        space: {
          userId: session.user.id,
        },
      },
      include: {
        space: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });

    if (!testimonial) {
      return NextResponse.json(
        { error: "Testimonial not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(testimonial);
  } catch (error) {
    console.error("Error fetching testimonial:", error);
    return NextResponse.json(
      { error: "Failed to fetch testimonial" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Verify the testimonial belongs to the user
    const testimonial = await prisma.testimonial.findFirst({
      where: {
        id: id,
        space: {
          userId: session.user.id,
        },
      },
    });

    if (!testimonial) {
      return NextResponse.json(
        { error: "Testimonial not found" },
        { status: 404 }
      );
    }

    // Check if we need to deduct credits for video approval
    const isApprovingVideo =
      body.status === "APPROVED" &&
      testimonial.status !== "APPROVED" &&
      testimonial.type === "VIDEO" &&
      !testimonial.creditDeducted;

    if (isApprovingVideo) {
      // Get user's credit balance
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { videoCredits: true },
      });

      if (!user) {
        return NextResponse.json(
          { error: "User not found" },
          { status: 404 }
        );
      }

      // Check if user has enough credits
      if (user.videoCredits < VIDEO_CREDIT_COST) {
        return NextResponse.json(
          {
            error: "Insufficient credits",
            message: `You need ${VIDEO_CREDIT_COST} credit(s) to approve this video testimonial. You currently have ${user.videoCredits} credit(s). Please purchase more credits.`,
            creditsNeeded: VIDEO_CREDIT_COST,
            currentBalance: user.videoCredits,
          },
          { status: 402 } // Payment Required
        );
      }

      // Use a transaction to ensure atomicity
      const result = await prisma.$transaction(async (tx) => {
        // Deduct credits from user
        await tx.user.update({
          where: { id: session.user.id },
          data: {
            videoCredits: {
              decrement: VIDEO_CREDIT_COST,
            },
          },
        });

        // Create credit transaction record
        await tx.creditTransaction.create({
          data: {
            userId: session.user.id,
            amount: -VIDEO_CREDIT_COST,
            type: "DEDUCTION",
            description: `Approved video testimonial from ${testimonial.customerName}`,
          },
        });

        // Update the testimonial
        const updated = await tx.testimonial.update({
          where: { id: id },
          data: {
            ...body,
            approvedAt: new Date(),
            creditDeducted: true,
          },
        });

        // Check if user has low credits and create notification
        const updatedUser = await tx.user.findUnique({
          where: { id: session.user.id },
          select: { videoCredits: true },
        });

        if (updatedUser && updatedUser.videoCredits <= 5) {
          // Create low credit notification
          await tx.notification.create({
            data: {
              userId: session.user.id,
              type: "LOW_CREDITS",
              title: "Low Credit Balance",
              message: `You have ${updatedUser.videoCredits} video credits remaining. Consider purchasing more to continue approving video testimonials.`,
              actionUrl: "/dashboard/credits",
            },
          });
        }

        return updated;
      });

      return NextResponse.json(result);
    }

    // Regular update without credit deduction
    const updated = await prisma.testimonial.update({
      where: { id: id },
      data: {
        ...body,
        ...(body.status === "APPROVED" && { approvedAt: new Date() }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating testimonial:", error);
    return NextResponse.json(
      { error: "Failed to update testimonial" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Verify the testimonial belongs to the user
    const testimonial = await prisma.testimonial.findFirst({
      where: {
        id: id,
        space: {
          userId: session.user.id,
        },
      },
    });

    if (!testimonial) {
      return NextResponse.json(
        { error: "Testimonial not found" },
        { status: 404 }
      );
    }

    // Delete the testimonial
    await prisma.testimonial.delete({
      where: { id: id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting testimonial:", error);
    return NextResponse.json(
      { error: "Failed to delete testimonial" },
      { status: 500 }
    );
  }
}
