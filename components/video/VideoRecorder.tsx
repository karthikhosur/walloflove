"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Video, Square, RotateCcw, Check, Loader2 } from "lucide-react";

interface VideoRecorderProps {
  onVideoRecorded: (videoBlob: Blob, duration: number) => void;
  maxDuration?: number; // in seconds
}

export function VideoRecorder({ onVideoRecorded, maxDuration = 120 }: VideoRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const durationRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
      if (timerRef.current) clearInterval(timerRef.current);
      if (durationRef.current) clearInterval(durationRef.current);
    };
  }, []);

  const startCamera = async () => {
    try {
      setError(null);
      setIsLoading(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setIsLoading(false);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Unable to access camera. Please grant camera permissions.");
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const startCountdown = () => {
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          startRecording();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startRecording = () => {
    if (!streamRef.current) return;

    try {
      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType: "video/webm;codecs=vp8,opus",
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        setRecordedBlob(blob);
        stopCamera();
        setIsPreviewing(true);

        if (videoRef.current) {
          videoRef.current.src = URL.createObjectURL(blob);
          videoRef.current.play();
        }
      };

      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);
      setDuration(0);

      // Update duration counter
      durationRef.current = setInterval(() => {
        setDuration((prev) => {
          const newDuration = prev + 1;
          if (newDuration >= maxDuration) {
            stopRecording();
          }
          return newDuration;
        });
      }, 1000);
    } catch (err) {
      console.error("Error starting recording:", err);
      setError("Failed to start recording. Please try again.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (durationRef.current) {
        clearInterval(durationRef.current);
        durationRef.current = null;
      }
    }
  };

  const handleRetry = () => {
    setRecordedBlob(null);
    setIsPreviewing(false);
    setDuration(0);
    startCamera();
  };

  const handleAccept = () => {
    if (recordedBlob) {
      onVideoRecorded(recordedBlob, duration);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={() => { setError(null); startCamera(); }}>
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Video Preview */}
          <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: "16/9" }}>
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              muted={!isPreviewing}
            />

            {/* Countdown Overlay */}
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <div className="text-white text-8xl font-bold animate-pulse">
                  {countdown}
                </div>
              </div>
            )}

            {/* Recording Indicator */}
            {isRecording && (
              <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                <span className="text-sm font-medium">{formatTime(duration)}</span>
              </div>
            )}

            {/* Duration Limit */}
            {isRecording && (
              <div className="absolute bottom-4 left-4 text-white text-sm bg-black/50 px-3 py-1 rounded">
                Max: {formatTime(maxDuration)}
              </div>
            )}

            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Loader2 className="w-12 h-12 text-white animate-spin" />
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-2">
            {!streamRef.current && !isPreviewing && (
              <Button onClick={startCamera} size="lg">
                <Video className="w-4 h-4 mr-2" />
                Start Camera
              </Button>
            )}

            {streamRef.current && !isRecording && !isPreviewing && (
              <>
                <Button onClick={startCountdown} size="lg">
                  <Video className="w-4 h-4 mr-2" />
                  Start Recording
                </Button>
                <Button onClick={stopCamera} variant="outline" size="lg">
                  Cancel
                </Button>
              </>
            )}

            {isRecording && (
              <Button onClick={stopRecording} variant="destructive" size="lg">
                <Square className="w-4 h-4 mr-2" />
                Stop Recording
              </Button>
            )}

            {isPreviewing && (
              <>
                <Button onClick={handleRetry} variant="outline" size="lg">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Re-record
                </Button>
                <Button onClick={handleAccept} size="lg">
                  <Check className="w-4 h-4 mr-2" />
                  Use This Video
                </Button>
              </>
            )}
          </div>

          {/* Instructions */}
          <div className="text-center text-sm text-muted-foreground">
            {!streamRef.current && !isPreviewing && (
              <p>Click "Start Camera" to begin recording your video testimonial</p>
            )}
            {streamRef.current && !isRecording && !isPreviewing && (
              <p>Position yourself in the frame and click "Start Recording" when ready</p>
            )}
            {isRecording && (
              <p>Recording in progress... Click "Stop Recording" when finished</p>
            )}
            {isPreviewing && (
              <p>Review your video. Re-record if needed or click "Use This Video" to continue</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
