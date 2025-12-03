import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET: Fetch all questions for a space
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const { spaceId } = await params;

    // Check if we should include all questions (for admin) or only enabled (for public)
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("includeAll") === "true";

    // Verify space exists
    const space = await prisma.space.findUnique({
      where: { id: spaceId },
      select: { id: true },
    });

    if (!space) {
      return NextResponse.json(
        { error: "Space not found" },
        { status: 404 }
      );
    }

    // Fetch questions ordered by their order field
    // If includeAll is true, fetch all questions (for admin)
    // Otherwise, only fetch enabled questions (for public submission form)
    const questions = await prisma.question.findMany({
      where: {
        spaceId,
        ...(includeAll ? {} : { enabled: true }),
      },
      orderBy: {
        order: "asc",
      },
    });

    return NextResponse.json(questions);
  } catch (error) {
    console.error("Error fetching questions:", error);
    return NextResponse.json(
      { error: "Failed to fetch questions" },
      { status: 500 }
    );
  }
}

// POST: Create a new question
export async function POST(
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
    const {
      question,
      type,
      options,
      required = false,
      enabled = true,
      placeholder,
      order,
    } = body;

    if (!question || !type) {
      return NextResponse.json(
        { error: "Question text and type are required" },
        { status: 400 }
      );
    }

    // Get the current max order to append new question at the end (if order not provided)
    let questionOrder = order;
    if (questionOrder === undefined) {
      const maxOrderQuestion = await prisma.question.findFirst({
        where: { spaceId },
        orderBy: { order: "desc" },
        select: { order: true },
      });
      questionOrder = maxOrderQuestion ? maxOrderQuestion.order + 1 : 0;
    }

    // Create question
    const newQuestion = await prisma.question.create({
      data: {
        question,
        type,
        options: options || undefined,
        required,
        enabled,
        placeholder: placeholder || undefined,
        order: questionOrder,
        spaceId,
      },
    });

    return NextResponse.json(newQuestion, { status: 201 });
  } catch (error) {
    console.error("Error creating question:", error);
    return NextResponse.json(
      { error: "Failed to create question" },
      { status: 500 }
    );
  }
}
