import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      spaceId,
      content,
      customerName,
      customerEmail,
      customerPhoto,
      customerTitle,
      customerCompany,
      customerWebsite,
      rating,
      importSource,
      importUrl,
      importedAt,
      importMetadata,
    } = await request.json();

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

    // Create testimonial with import metadata
    const testimonial = await prisma.testimonial.create({
      data: {
        type: "TEXT",
        content,
        customerName,
        customerEmail,
        customerPhoto,
        customerTitle,
        customerCompany,
        customerWebsite,
        rating,
        status: space.autoApprove ? "APPROVED" : "PENDING",
        permissionGiven: true, // Assume permission for imported testimonials
        importSource,
        importUrl,
        importedAt: importedAt ? new Date(importedAt) : new Date(),
        importMetadata,
        spaceId: space.id,
        tags: importSource ? [`imported-${importSource.toLowerCase()}`] : [],
      },
    });

    // Auto-approve timestamp if auto-approve is enabled
    if (space.autoApprove) {
      await prisma.testimonial.update({
        where: { id: testimonial.id },
        data: { approvedAt: new Date() },
      });
    }

    return NextResponse.json({
      success: true,
      testimonial: {
        id: testimonial.id,
        content: testimonial.content,
        customerName: testimonial.customerName,
        status: testimonial.status,
        importSource: testimonial.importSource,
      },
      message: "Testimonial imported successfully",
    });
  } catch (error: any) {
    console.error("Error importing testimonial:", error);
    return NextResponse.json(
      { error: error.message || "Failed to import testimonial" },
      { status: 500 }
    );
  }
}
