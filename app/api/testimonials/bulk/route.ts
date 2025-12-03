import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { VIDEO_CREDIT_COST } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { action, ids } = await request.json();

    if (!action || !ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: 400 }
      );
    }

    // Verify all testimonials belong to the user
    const testimonials = await prisma.testimonial.findMany({
      where: {
        id: { in: ids },
        space: {
          userId: session.user.id,
        },
      },
    });

    if (testimonials.length !== ids.length) {
      return NextResponse.json(
        { error: "Some testimonials not found or unauthorized" },
        { status: 404 }
      );
    }

    // Perform the bulk action
    switch (action) {
      case "APPROVE": {
        // Count video testimonials that need credit deduction
        const videoTestimonials = testimonials.filter(
          (t) => t.type === "VIDEO" && t.status !== "APPROVED" && !t.creditDeducted
        );
        const creditsNeeded = videoTestimonials.length * VIDEO_CREDIT_COST;

        if (creditsNeeded > 0) {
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
          if (user.videoCredits < creditsNeeded) {
            return NextResponse.json(
              {
                error: "Insufficient credits",
                message: `You need ${creditsNeeded} credit(s) to approve ${videoTestimonials.length} video testimonial(s). You currently have ${user.videoCredits} credit(s). Please purchase more credits.`,
                creditsNeeded,
                currentBalance: user.videoCredits,
                videoCount: videoTestimonials.length,
              },
              { status: 402 } // Payment Required
            );
          }

          // Use a transaction to ensure atomicity
          await prisma.$transaction(async (tx) => {
            // Deduct credits from user
            await tx.user.update({
              where: { id: session.user.id },
              data: {
                videoCredits: {
                  decrement: creditsNeeded,
                },
              },
            });

            // Create credit transaction records for each video
            for (const video of videoTestimonials) {
              await tx.creditTransaction.create({
                data: {
                  userId: session.user.id,
                  amount: -VIDEO_CREDIT_COST,
                  type: "DEDUCTION",
                  description: `Approved video testimonial from ${video.customerName}`,
                },
              });
            }

            // Update video testimonials with credit deduction
            await tx.testimonial.updateMany({
              where: {
                id: { in: videoTestimonials.map((v) => v.id) },
              },
              data: {
                status: "APPROVED",
                approvedAt: new Date(),
                creditDeducted: true,
              },
            });

            // Update non-video testimonials without credit deduction
            const nonVideoIds = testimonials
              .filter((t) => t.type !== "VIDEO" || t.creditDeducted)
              .map((t) => t.id);

            if (nonVideoIds.length > 0) {
              await tx.testimonial.updateMany({
                where: { id: { in: nonVideoIds } },
                data: {
                  status: "APPROVED",
                  approvedAt: new Date(),
                },
              });
            }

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
          });
        } else {
          // No video testimonials requiring credits, just approve all
          await prisma.testimonial.updateMany({
            where: { id: { in: ids } },
            data: {
              status: "APPROVED",
              approvedAt: new Date(),
            },
          });
        }
        break;
      }

      case "REJECT":
        await prisma.testimonial.updateMany({
          where: { id: { in: ids } },
          data: { status: "REJECTED" },
        });
        break;

      case "DELETE":
        await prisma.testimonial.deleteMany({
          where: { id: { in: ids } },
        });
        break;

      case "FEATURE":
        await prisma.testimonial.updateMany({
          where: { id: { in: ids } },
          data: { isFeatured: true },
        });
        break;

      case "UNFEATURE":
        await prisma.testimonial.updateMany({
          where: { id: { in: ids } },
          data: { isFeatured: false },
        });
        break;

      default:
        return NextResponse.json(
          { error: "Invalid action" },
          { status: 400 }
        );
    }

    return NextResponse.json({ success: true, count: ids.length });
  } catch (error) {
    console.error("Error performing bulk action:", error);
    return NextResponse.json(
      { error: "Failed to perform bulk action" },
      { status: 500 }
    );
  }
}
