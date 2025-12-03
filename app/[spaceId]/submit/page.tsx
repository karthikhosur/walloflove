"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Star, Video, MessageSquare, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SocialProofCounter } from "@/components/testimonial/SocialProofCounter";
import { VideoRecorder } from "@/components/video/VideoRecorder";
import { VideoUploader } from "@/components/video/VideoUploader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const StarRating = ({ rating, setRating }: { rating: number; setRating: (rating: number) => void }) => {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <motion.button
          key={star}
          type="button"
          onClick={() => setRating(star)}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
          className="focus:outline-none"
        >
          <Star
            className={`w-8 h-8 transition-all ${
              star <= rating
                ? "text-yellow-400 fill-yellow-400"
                : "text-gray-300 hover:text-yellow-200"
            }`}
          />
        </motion.button>
      ))}
    </div>
  );
};

interface Question {
  id: string;
  question: string;
  type: string;
  options?: string[];
  required: boolean;
  placeholder?: string;
  order: number;
}

interface Space {
  id: string;
  name: string;
  headerTitle?: string;
  customMessage?: string;
  thankYouMessage?: string;
  primaryColor?: string;
  showStarRating?: boolean;
}

export default function SubmitTestimonial() {
  const params = useParams();
  const slug = params.spaceId as string; // This is actually a slug, not an ID

  const [formData, setFormData] = useState({
    type: "TEXT",
    content: "",
    rating: 5,
    customerName: "",
    customerEmail: "",
    customerPhoto: "",
    customerTitle: "",
    customerCompany: "",
    customerWebsite: "",
    socialTwitter: "",
    socialLinkedin: "",
    permissionGiven: false,
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customQuestions, setCustomQuestions] = useState<Question[]>([]);
  const [extraAnswers, setExtraAnswers] = useState<Record<string, any>>({});
  const [space, setSpace] = useState<Space | null>(null);
  const [charCount, setCharCount] = useState(0);
  const maxChars = 1000;

  // Video state
  const [videoMode, setVideoMode] = useState<"record" | "upload" | null>(null);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // Fetch space settings using slug
  useEffect(() => {
    const fetchSpace = async () => {
      try {
        const response = await fetch(`/api/public/spaces/${slug}`);
        if (response.ok) {
          const spaceData = await response.json();
          setSpace(spaceData);
        }
      } catch (error) {
        console.error("Error fetching space:", error);
      }
    };

    fetchSpace();
  }, [slug]);

  // Fetch custom questions
  useEffect(() => {
    const fetchQuestions = async () => {
      if (!space?.id) return;
      try {
        const response = await fetch(`/api/spaces/${space.id}/questions`);
        if (response.ok) {
          const questions = await response.json();
          setCustomQuestions(questions);
        }
      } catch (error) {
        console.error("Error fetching questions:", error);
      }
    };

    fetchQuestions();
  }, [space?.id]);

  // Load draft from localStorage
  useEffect(() => {
    const savedDraft = localStorage.getItem(`testimonial-draft-${slug}`);
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setFormData(draft.formData);
        setExtraAnswers(draft.extraAnswers);
        setCharCount(draft.formData.content.length);
      } catch (error) {
        console.error("Error loading draft:", error);
      }
    }
  }, [slug]);

  // Auto-save draft to localStorage
  useEffect(() => {
    const saveDraft = () => {
      const draft = {
        formData,
        extraAnswers,
        timestamp: Date.now(),
      };
      localStorage.setItem(`testimonial-draft-${slug}`, JSON.stringify(draft));
    };

    const timer = setTimeout(saveDraft, 1000);
    return () => clearTimeout(timer);
  }, [formData, extraAnswers, slug]);

  // Render custom question based on type
  const renderQuestion = (question: Question) => {
    const value = extraAnswers[question.id] || "";

    const updateAnswer = (value: any) => {
      setExtraAnswers((prev) => ({
        ...prev,
        [question.id]: value,
      }));
    };

    switch (question.type) {
      case "TEXT":
      case "EMAIL":
      case "URL":
      case "PHONE":
        return (
          <Input
            type={question.type.toLowerCase()}
            placeholder={question.placeholder || "Your answer..."}
            value={value}
            onChange={(e) => updateAnswer(e.target.value)}
            required={question.required}
          />
        );

      case "NUMBER":
        return (
          <Input
            type="number"
            placeholder={question.placeholder || "Your answer..."}
            value={value}
            onChange={(e) => updateAnswer(e.target.value)}
            required={question.required}
          />
        );

      case "DATE":
        return (
          <Input
            type="date"
            value={value}
            onChange={(e) => updateAnswer(e.target.value)}
            required={question.required}
          />
        );

      case "TEXTAREA":
        return (
          <Textarea
            placeholder={question.placeholder || "Your answer..."}
            value={value}
            onChange={(e) => updateAnswer(e.target.value)}
            required={question.required}
            rows={4}
          />
        );

      case "RATING":
        return (
          <StarRating
            rating={value || 0}
            setRating={(rating) => updateAnswer(rating)}
          />
        );

      case "MULTIPLE_CHOICE":
        return (
          <Select
            value={value}
            onValueChange={(val) => updateAnswer(val)}
            required={question.required}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select an option..." />
            </SelectTrigger>
            <SelectContent>
              {question.options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "CHECKBOX":
        return (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => updateAnswer(e.target.checked)}
              required={question.required}
              className="mt-1"
            />
            <span className="text-sm">{question.placeholder || "Check this box"}</span>
          </div>
        );

      default:
        return null;
    }
  };

  const uploadVideoToS3 = async (file: Blob | File): Promise<{ videoUrl: string; fileName: string }> => {
    // Get presigned URL
    const uploadResponse = await fetch("/api/upload/video", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file instanceof File ? file.name : "recording.webm",
        contentType: file.type,
        spaceId: space?.id,
      }),
    });

    if (!uploadResponse.ok) {
      throw new Error("Failed to get upload URL");
    }

    const { uploadUrl, publicUrl, fileName } = await uploadResponse.json();

    // Upload file to S3
    const uploadFileResponse = await fetch(uploadUrl, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": file.type,
      },
    });

    if (!uploadFileResponse.ok) {
      throw new Error("Failed to upload video");
    }

    return { videoUrl: publicUrl, fileName };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validate required custom questions
    for (const question of customQuestions) {
      if (question.required && !extraAnswers[question.id]) {
        alert(`Please answer: ${question.question}`);
        setLoading(false);
        return;
      }
    }

    try {
      let videoUrl = undefined;
      let videoFileName = undefined;
      let submissionType = formData.type;

      // Handle video upload if video is present
      if (videoBlob || videoFile) {
        setUploadingVideo(true);
        const file = videoBlob || videoFile;
        if (file) {
          const { videoUrl: uploadedUrl, fileName } = await uploadVideoToS3(file);
          videoUrl = uploadedUrl;
          videoFileName = fileName;
          submissionType = "VIDEO";
        }
        setUploadingVideo(false);
      }

      const response = await fetch(`/api/spaces/${space?.id}/testimonials`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          type: submissionType,
          videoUrl,
          videoDuration: videoUrl ? videoDuration : undefined,
          extraAnswers: Object.keys(extraAnswers).length > 0 ? extraAnswers : undefined,
        }),
      });

      if (response.ok) {
        // Clear draft from localStorage on successful submission
        localStorage.removeItem(`testimonial-draft-${slug}`);
        setSubmitted(true);
      } else {
        alert("Failed to submit testimonial. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting testimonial:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
      setUploadingVideo(false);
    }
  };

  const handleVideoRecorded = (blob: Blob, duration: number) => {
    setVideoBlob(blob);
    setVideoDuration(duration);
    setFormData({ ...formData, type: "VIDEO" });
  };

  const handleVideoSelected = (file: File) => {
    setVideoFile(file);
    setFormData({ ...formData, type: "VIDEO" });
  };

  if (submitted) {
    const thankYouMessage = space?.thankYouMessage ||
      "Your testimonial has been submitted successfully. We appreciate you taking the time to share your feedback.";

    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full"
        >
          <Card className="max-w-2xl mx-auto text-center border-2 shadow-2xl bg-gradient-to-br from-primary/5 to-purple-500/5">
            <CardHeader className="space-y-6 pt-12 pb-12">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center"
              >
                <CheckCircle2 className="w-12 h-12 text-white" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <CardTitle className="text-4xl md:text-5xl mb-4 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Thank You!
                </CardTitle>
                <CardDescription className="text-lg whitespace-pre-line max-w-md mx-auto">
                  {thankYouMessage}
                </CardDescription>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
              >
                <Sparkles className="w-4 h-4 text-primary" />
                <span>Your feedback helps us improve</span>
              </motion.div>
            </CardHeader>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 p-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto"
      >
        {/* Social Proof Counter */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <SocialProofCounter spaceId={space?.id || slug} />
        </motion.div>

        <Card className="border-2 shadow-xl">
          <CardHeader className="space-y-4 pb-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-3xl md:text-4xl bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  {space?.headerTitle || "Share Your Experience"}
                </CardTitle>
              </div>
            </motion.div>
            <CardDescription className="text-base whitespace-pre-line">
              {space?.customMessage ||
                "We'd love to hear about your experience! Your testimonial helps others make informed decisions."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Rating */}
              <div className="space-y-2">
                <Label>Rate your experience</Label>
                <StarRating
                  rating={formData.rating}
                  setRating={(rating) => setFormData({ ...formData, rating })}
                />
              </div>

              {/* Text or Video Testimonial */}
              <Tabs defaultValue="text" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="text">Written Testimonial</TabsTrigger>
                  <TabsTrigger value="video">Video Testimonial</TabsTrigger>
                </TabsList>

                <TabsContent value="text" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="content">Your Testimonial *</Label>
                      <span className={`text-xs ${charCount > maxChars ? 'text-red-500' : 'text-muted-foreground'}`}>
                        {charCount} / {maxChars}
                      </span>
                    </div>
                    <Textarea
                      id="content"
                      placeholder="Tell us about your experience..."
                      value={formData.content}
                      onChange={(e) => {
                        setFormData({ ...formData, content: e.target.value, type: "TEXT" });
                        setCharCount(e.target.value.length);
                        setVideoBlob(null);
                        setVideoFile(null);
                      }}
                      required={!videoBlob && !videoFile}
                      rows={6}
                      maxLength={maxChars}
                      className="resize-none"
                    />
                    <p className="text-xs text-muted-foreground">
                      Share specific details about your experience, results, or what you loved most.
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="video" className="space-y-4 mt-4">
                  {!videoBlob && !videoFile ? (
                    <Tabs value={videoMode || undefined} onValueChange={(value) => setVideoMode(value as "record" | "upload")}>
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="record">Record Video</TabsTrigger>
                        <TabsTrigger value="upload">Upload Video</TabsTrigger>
                      </TabsList>

                      <TabsContent value="record" className="mt-4">
                        <VideoRecorder
                          onVideoRecorded={handleVideoRecorded}
                          maxDuration={space?.videoDurationLimit || 120}
                        />
                      </TabsContent>

                      <TabsContent value="upload" className="mt-4">
                        <VideoUploader
                          onVideoSelected={handleVideoSelected}
                          maxDurationSeconds={space?.videoDurationLimit || 120}
                        />
                      </TabsContent>
                    </Tabs>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-green-50 border border-green-200 rounded">
                        <p className="text-sm text-green-800 font-medium mb-2">
                          ✓ Video ready to submit
                        </p>
                        <p className="text-xs text-green-700">
                          Duration: {Math.round(videoDuration)}s
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setVideoBlob(null);
                          setVideoFile(null);
                          setVideoMode(null);
                          setFormData({ ...formData, type: "TEXT" });
                        }}
                      >
                        Remove Video & Start Over
                      </Button>

                      {/* Optional text message with video */}
                      <div className="space-y-2">
                        <Label htmlFor="video-message">Additional Message (Optional)</Label>
                        <Textarea
                          id="video-message"
                          placeholder="Add any additional context or details..."
                          value={formData.content}
                          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                          rows={3}
                          className="resize-none"
                        />
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              {/* Custom Questions */}
              {customQuestions.map((question) => (
                <div key={question.id} className="space-y-2">
                  <Label>
                    {question.question}
                    {question.required && <span className="text-red-500 ml-1">*</span>}
                  </Label>
                  {renderQuestion(question)}
                </div>
              ))}

              {/* Customer Information */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Your Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={formData.customerName}
                    onChange={(e) =>
                      setFormData({ ...formData, customerName: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Your Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.customerEmail}
                    onChange={(e) =>
                      setFormData({ ...formData, customerEmail: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Your Title (Optional)</Label>
                  <Input
                    id="title"
                    type="text"
                    placeholder="CEO"
                    value={formData.customerTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, customerTitle: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company">Company Name (Optional)</Label>
                  <Input
                    id="company"
                    type="text"
                    placeholder="Acme Inc"
                    value={formData.customerCompany}
                    onChange={(e) =>
                      setFormData({ ...formData, customerCompany: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Photo URL */}
              <div className="space-y-2">
                <Label htmlFor="photo">Profile Photo URL (Optional)</Label>
                <Input
                  id="photo"
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={formData.customerPhoto}
                  onChange={(e) =>
                    setFormData({ ...formData, customerPhoto: e.target.value })
                  }
                />
              </div>

              {/* Social Media & Website */}
              <div className="space-y-4">
                <Label className="text-base font-semibold">Social Links (Optional)</Label>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="website" className="text-sm font-normal">Website</Label>
                    <Input
                      id="website"
                      type="url"
                      placeholder="https://yoursite.com"
                      value={formData.customerWebsite}
                      onChange={(e) =>
                        setFormData({ ...formData, customerWebsite: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="twitter" className="text-sm font-normal">Twitter</Label>
                    <Input
                      id="twitter"
                      type="text"
                      placeholder="@username"
                      value={formData.socialTwitter}
                      onChange={(e) =>
                        setFormData({ ...formData, socialTwitter: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="linkedin" className="text-sm font-normal">LinkedIn</Label>
                    <Input
                      id="linkedin"
                      type="url"
                      placeholder="linkedin.com/in/username"
                      value={formData.socialLinkedin}
                      onChange={(e) =>
                        setFormData({ ...formData, socialLinkedin: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Permission */}
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="permission"
                  checked={formData.permissionGiven}
                  onChange={(e) =>
                    setFormData({ ...formData, permissionGiven: e.target.checked })
                  }
                  required
                  className="mt-1"
                />
                <Label htmlFor="permission" className="font-normal text-sm">
                  I give permission to use this testimonial on your website and
                  marketing materials. *
                </Label>
              </div>

              {/* Submit Button */}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  type="submit"
                  className="w-full group shadow-lg hover:shadow-xl transition-all"
                  size="lg"
                  disabled={loading || uploadingVideo}
                >
                  {uploadingVideo ? (
                    <>
                      <Video className="w-5 h-5 mr-2 animate-pulse" />
                      Uploading video...
                    </>
                  ) : loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Submit Testimonial
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </motion.div>

              {uploadingVideo && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-center text-muted-foreground"
                >
                  Please wait while we upload your video. This may take a moment...
                </motion.p>
              )}
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
