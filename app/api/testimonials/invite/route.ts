import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { spaceSlug, emails, message, source = "EMAIL" } = await request.json();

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

    // Create invitations in database
    const invitations = await Promise.all(
      emails.map(async (email: string) => {
        return await prisma.invitation.create({
          data: {
            recipientEmail: email,
            customMessage: message,
            source: source,
            spaceId: space.id,
            status: "SENT",
          },
        });
      })
    );

    // Generate unique URLs for each invitation
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const invitationLinks = invitations.map((inv) => ({
      email: inv.recipientEmail,
      link: `${baseUrl}/${spaceSlug}/submit?token=${inv.token}`,
    }));

    // TODO: Integrate with email service (SendGrid, Resend, etc.)
    // For now, we'll just log the invitations
    console.log("Email invitations created:", {
      invitations: invitationLinks,
      message,
      spaceName: space.name,
    });

    // Here's where you'd integrate with your email provider:
    /*
    const emailService = new EmailService();
    await Promise.all(
      invitations.map((invitation) =>
        emailService.send({
          to: invitation.recipientEmail,
          subject: `Share your experience with ${space.name}`,
          html: `
            <div>
              ${message.replace(/\n/g, '<br>')}
              <br><br>
              <a href="${baseUrl}/${spaceSlug}/submit?token=${invitation.token}" style="background: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Share Your Testimonial
              </a>
            </div>
          `,
        })
      )
    );
    */

    return NextResponse.json({
      success: true,
      count: invitations.length,
      invitations: invitationLinks,
      message: "Invitations created successfully",
    });
  } catch (error) {
    console.error("Error creating invitations:", error);
    return NextResponse.json(
      { error: "Failed to create invitations" },
      { status: 500 }
    );
  }
}
