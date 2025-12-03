import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSlug, addRandomSuffix } from "@/lib/utils/slug";
import { auth } from "@/auth";

// POST: Create a new space
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      name,
      slug,
      logo,
      headerTitle,
      customMessage,
      thankYouMessage,
      videoIntroUrl,
      collectStarRating = true,
      primaryColor = "#000000",
      language = "en",
      collectionType = "BOTH",
      autoApprove = false,
      enableSpamProtection = true,
      videoDurationLimit = 120,
      notificationEmail,
      emailOnNewTestimonial = true,
      showSocialProofCounter = true,
    } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Space name is required" },
        { status: 400 }
      );
    }

    // Generate or validate slug
    let finalSlug = slug || generateSlug(name);

    // Check if slug is already taken
    const existingSpace = await prisma.space.findUnique({
      where: { slug: finalSlug },
    });

    if (existingSpace) {
      // Add random suffix to make it unique
      finalSlug = addRandomSuffix(finalSlug);
    }

    // Create space
    const space = await prisma.space.create({
      data: {
        name,
        slug: finalSlug,
        logo: logo || undefined,
        headerTitle: headerTitle || undefined,
        customMessage: customMessage || undefined,
        thankYouMessage: thankYouMessage || undefined,
        videoIntroUrl: videoIntroUrl || undefined,
        collectStarRating,
        primaryColor,
        language,
        collectionType,
        status: "ACTIVE",
        autoApprove,
        enableSpamProtection,
        videoDurationLimit,
        notificationEmail: notificationEmail || undefined,
        emailOnNewTestimonial,
        showSocialProofCounter,
        userId: session.user.id,
      },
    });

    // Create default wall of love for this space
    await prisma.wallOfLove.create({
      data: {
        spaceId: space.id,
        title: `${name} - Wall of Love`,
        theme: "LIGHT",
        publicPageSlug: finalSlug,
      },
    });

    return NextResponse.json(space, { status: 201 });
  } catch (error) {
    console.error("Error creating space:", error);
    return NextResponse.json(
      { error: "Failed to create space" },
      { status: 500 }
    );
  }
}

// GET: Fetch all spaces
export async function GET() {
  try {
    const spaces = await prisma.space.findMany({
      include: {
        _count: {
          select: { testimonials: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(spaces);
  } catch (error) {
    console.error("Error fetching spaces:", error);
    return NextResponse.json(
      { error: "Failed to fetch spaces" },
      { status: 500 }
    );
  }
}
