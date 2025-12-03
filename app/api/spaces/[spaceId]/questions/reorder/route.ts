import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// PUT: Reorder questions
export async function PUT(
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

    // Verify user owns the space
    const space = await prisma.space.findUnique({
      where: {
        id: spaceId,
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (!space) {
      return NextResponse.json(
        { error: "Space not found or unauthorized" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { questions } = body;

    if (!Array.isArray(questions)) {
      return NextResponse.json(
        { error: "Questions array is required" },
        { status: 400 }
      );
    }

    // Update all questions with new order
    const updatePromises = questions.map((q: { id: string; order: number }) =>
      prisma.question.update({
        where: {
          id: q.id,
          spaceId, // Ensure question belongs to this space
        },
        data: {
          order: q.order,
        },
      })
    );

    await Promise.all(updatePromises);

    // Fetch and return updated questions
    const updatedQuestions = await prisma.question.findMany({
      where: { spaceId },
      orderBy: { order: "asc" },
    });

    return NextResponse.json(updatedQuestions);
  } catch (error) {
    console.error("Error reordering questions:", error);
    return NextResponse.json(
      { error: "Failed to reorder questions" },
      { status: 500 }
    );
  }
}
