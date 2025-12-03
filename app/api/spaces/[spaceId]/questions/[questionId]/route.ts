import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// PUT: Update a question
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; questionId: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { spaceId, questionId } = await params;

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

    // Verify question exists and belongs to this space
    const existingQuestion = await prisma.question.findUnique({
      where: {
        id: questionId,
        spaceId,
      },
    });

    if (!existingQuestion) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const {
      question,
      type,
      options,
      required,
      enabled,
      placeholder,
      order,
    } = body;

    // Update question
    const updatedQuestion = await prisma.question.update({
      where: { id: questionId },
      data: {
        question: question !== undefined ? question : undefined,
        type: type !== undefined ? type : undefined,
        options: options !== undefined ? options : undefined,
        required: required !== undefined ? required : undefined,
        enabled: enabled !== undefined ? enabled : undefined,
        placeholder: placeholder !== undefined ? placeholder : undefined,
        order: order !== undefined ? order : undefined,
      },
    });

    return NextResponse.json(updatedQuestion);
  } catch (error) {
    console.error("Error updating question:", error);
    return NextResponse.json(
      { error: "Failed to update question" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a question
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; questionId: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { spaceId, questionId } = await params;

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

    // Verify question exists and belongs to this space
    const existingQuestion = await prisma.question.findUnique({
      where: {
        id: questionId,
        spaceId,
      },
    });

    if (!existingQuestion) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    // Delete question
    await prisma.question.delete({
      where: { id: questionId },
    });

    return NextResponse.json(
      { message: "Question deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting question:", error);
    return NextResponse.json(
      { error: "Failed to delete question" },
      { status: 500 }
    );
  }
}
