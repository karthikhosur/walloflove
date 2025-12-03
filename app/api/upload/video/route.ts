import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getPresignedUploadUrl, getPublicUrl } from "@/lib/s3-client";

export async function POST(request: NextRequest) {
  try {
    const { fileName, contentType, spaceId } = await request.json();

    if (!fileName || !contentType || !spaceId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Generate a unique file name
    const fileExtension = fileName.split(".").pop();
    const uniqueFileName = `videos/${spaceId}/${uuidv4()}.${fileExtension}`;

    // Generate thumbnail file name
    const thumbnailFileName = `thumbnails/${spaceId}/${uuidv4()}.jpg`;

    // Get presigned URL for direct upload
    const uploadUrl = await getPresignedUploadUrl(uniqueFileName, contentType);
    const publicUrl = getPublicUrl(uniqueFileName);
    const thumbnailUrl = getPublicUrl(thumbnailFileName);

    return NextResponse.json({
      uploadUrl,
      publicUrl,
      fileName: uniqueFileName,
      thumbnailUrl,
      thumbnailFileName,
    });
  } catch (error) {
    console.error("Error generating upload URL:", error);
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 }
    );
  }
}
