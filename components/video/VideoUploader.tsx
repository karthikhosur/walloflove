"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, X, FileVideo, AlertCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface VideoUploaderProps {
  onVideoSelected: (file: File) => void;
  maxSizeMB?: number;
  maxDurationSeconds?: number;
}

export function VideoUploader({
  onVideoSelected,
  maxSizeMB = 100,
  maxDurationSeconds = 120,
}: VideoUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const validateVideo = async (file: File): Promise<boolean> => {
    setIsValidating(true);
    setError(null);

    // Check file size
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > maxSizeMB) {
      setError(`File size must be less than ${maxSizeMB}MB. Your file is ${sizeMB.toFixed(1)}MB.`);
      setIsValidating(false);
      return false;
    }

    // Check file type
    if (!file.type.startsWith("video/")) {
      setError("Please upload a valid video file.");
      setIsValidating(false);
      return false;
    }

    // Check duration
    try {
      const duration = await getVideoDuration(file);
      if (duration > maxDurationSeconds) {
        setError(
          `Video must be less than ${maxDurationSeconds} seconds. Your video is ${Math.round(duration)} seconds.`
        );
        setIsValidating(false);
        return false;
      }
    } catch (err) {
      console.error("Error validating video:", err);
      setError("Unable to validate video. Please try a different file.");
      setIsValidating(false);
      return false;
    }

    setIsValidating(false);
    return true;
  };

  const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.preload = "metadata";

      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        resolve(video.duration);
      };

      video.onerror = () => {
        reject(new Error("Failed to load video metadata"));
      };

      video.src = URL.createObjectURL(file);
    });
  };

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      const isValid = await validateVideo(file);
      if (!isValid) return;

      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
    },
    [maxSizeMB, maxDurationSeconds]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "video/*": [".mp4", ".webm", ".mov", ".avi"],
    },
    maxFiles: 1,
    multiple: false,
  });

  const handleRemove = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setError(null);
  };

  const handleUseVideo = () => {
    if (selectedFile) {
      onVideoSelected(selectedFile);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        {!selectedFile ? (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-gray-300 hover:border-primary/50"
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            {isDragActive ? (
              <p className="text-lg font-medium">Drop your video here...</p>
            ) : (
              <>
                <p className="text-lg font-medium mb-2">
                  Drag & drop your video here
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  or click to browse files
                </p>
                <Button type="button" variant="outline">
                  Choose Video
                </Button>
              </>
            )}
            <p className="text-xs text-muted-foreground mt-4">
              Max size: {maxSizeMB}MB • Max duration: {maxDurationSeconds}s • Formats: MP4, WebM,
              MOV
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Video Preview */}
            <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: "16/9" }}>
              {previewUrl && (
                <video
                  src={previewUrl}
                  controls
                  className="w-full h-full object-cover"
                />
              )}
              <button
                onClick={handleRemove}
                className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* File Info */}
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
              <FileVideo className="w-5 h-5 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button onClick={handleUseVideo} className="flex-1" size="lg">
                Use This Video
              </Button>
              <Button onClick={handleRemove} variant="outline" size="lg">
                Remove
              </Button>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Validating */}
        {isValidating && (
          <div className="mt-4">
            <p className="text-sm text-muted-foreground mb-2">Validating video...</p>
            <Progress value={undefined} className="h-1" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
