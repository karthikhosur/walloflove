"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  XCircle,
  Star,
  Video,
  MessageSquare,
  Heart,
  Archive,
  MoreVertical,
  Eye
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface Testimonial {
  id: string;
  type: string;
  content: string;
  rating: number | null;
  customerName: string;
  customerEmail: string;
  customerPhoto: string | null;
  customerTitle: string | null;
  customerCompany: string | null;
  status: string;
  isLiked: boolean;
  isFeatured: boolean;
  isArchived: boolean;
  videoUrl: string | null;
  createdAt: Date;
}

interface TestimonialsListProps {
  testimonials: Testimonial[];
  spaceSlug: string;
  spaceId: string;
}

export function TestimonialsList({
  testimonials,
  spaceSlug,
  spaceId,
}: TestimonialsListProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const handleAction = async (
    testimonialId: string,
    action: string,
    value?: any
  ) => {
    setLoading(testimonialId);
    try {
      const response = await fetch(`/api/testimonials/${testimonialId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [action]: value }),
      });

      if (!response.ok) {
        throw new Error("Failed to update testimonial");
      }

      toast.success("Testimonial updated successfully");
      router.refresh();
    } catch (error) {
      toast.error("Failed to update testimonial");
    } finally {
      setLoading(null);
    }
  };

  if (testimonials.length === 0) {
    return (
      <div className="text-center py-12">
        <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">No testimonials yet</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Start collecting testimonials from your customers
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {testimonials.map((testimonial) => (
        <div
          key={testimonial.id}
          className="border rounded-lg p-4 hover:shadow-sm transition-shadow"
        >
          <div className="flex items-start justify-between gap-4">
            {/* Customer Info */}
            <div className="flex items-start gap-3 flex-1 min-w-0">
              {testimonial.customerPhoto ? (
                <img
                  src={testimonial.customerPhoto}
                  alt={testimonial.customerName}
                  className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg font-semibold">
                    {testimonial.customerName.charAt(0)}
                  </span>
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold truncate">
                    {testimonial.customerName}
                  </h4>
                  {testimonial.type === "VIDEO" && (
                    <Badge variant="secondary" className="gap-1">
                      <Video className="h-3 w-3" />
                      Video
                    </Badge>
                  )}
                </div>
                {(testimonial.customerTitle || testimonial.customerCompany) && (
                  <p className="text-sm text-muted-foreground truncate">
                    {testimonial.customerTitle}
                    {testimonial.customerTitle && testimonial.customerCompany && " at "}
                    {testimonial.customerCompany}
                  </p>
                )}
                <p className="text-sm text-muted-foreground mt-2 line-clamp-3">
                  {testimonial.content}
                </p>
                {testimonial.rating && (
                  <div className="flex gap-0.5 mt-2">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-2 mt-2">
                  {testimonial.isLiked && (
                    <Badge variant="outline" className="gap-1">
                      <Heart className="h-3 w-3 fill-red-500 text-red-500" />
                      Liked
                    </Badge>
                  )}
                  {testimonial.isFeatured && (
                    <Badge variant="outline" className="gap-1">
                      <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                      Featured
                    </Badge>
                  )}
                  {testimonial.isArchived && (
                    <Badge variant="outline" className="gap-1">
                      <Archive className="h-3 w-3" />
                      Archived
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Status Badge */}
            <Badge
              variant={
                testimonial.status === "APPROVED"
                  ? "default"
                  : testimonial.status === "PENDING"
                  ? "secondary"
                  : "destructive"
              }
            >
              {testimonial.status}
            </Badge>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 mt-4 pt-4 border-t">
            {testimonial.status === "PENDING" && (
              <>
                <Button
                  size="sm"
                  onClick={() => handleAction(testimonial.id, "status", "APPROVED")}
                  disabled={loading === testimonial.id}
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAction(testimonial.id, "status", "REJECTED")}
                  disabled={loading === testimonial.id}
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Reject
                </Button>
              </>
            )}

            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                handleAction(testimonial.id, "isLiked", !testimonial.isLiked)
              }
              disabled={loading === testimonial.id}
            >
              <Heart
                className={`h-4 w-4 mr-1 ${
                  testimonial.isLiked ? "fill-red-500 text-red-500" : ""
                }`}
              />
              {testimonial.isLiked ? "Liked" : "Like"}
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                handleAction(testimonial.id, "isFeatured", !testimonial.isFeatured)
              }
              disabled={loading === testimonial.id}
            >
              <Star
                className={`h-4 w-4 mr-1 ${
                  testimonial.isFeatured ? "fill-yellow-500 text-yellow-500" : ""
                }`}
              />
              {testimonial.isFeatured ? "Featured" : "Feature"}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => router.push(`/dashboard/testimonials/${testimonial.id}`)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleAction(testimonial.id, "isArchived", !testimonial.isArchived)
                  }
                >
                  <Archive className="h-4 w-4 mr-2" />
                  {testimonial.isArchived ? "Unarchive" : "Archive"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ))}
    </div>
  );
}
