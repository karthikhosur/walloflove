"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Star, Check, X, Trash2, Save, ExternalLink } from "lucide-react";
import Link from "next/link";

interface Testimonial {
  id: string;
  content: string;
  rating: number;
  customerName: string;
  customerEmail: string;
  customerPhoto?: string;
  customerTitle?: string;
  customerCompany?: string;
  customerWebsite?: string;
  socialTwitter?: string;
  socialLinkedin?: string;
  status: string;
  type: string;
  isFeatured: boolean;
  isLiked: boolean;
  tags: string[];
  internalNotes?: string;
  extraAnswers?: Record<string, any>;
  createdAt: string;
  approvedAt?: string;
  space: {
    name: string;
    slug: string;
  };
}

export default function TestimonialDetailPage() {
  const params = useParams();
  const router = useRouter();
  const testimonialId = params.id as string;

  const [testimonial, setTestimonial] = useState<Testimonial | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [internalNotes, setInternalNotes] = useState("");
  const [tags, setTags] = useState("");

  useEffect(() => {
    fetchTestimonial();
  }, [testimonialId]);

  const fetchTestimonial = async () => {
    try {
      const response = await fetch(`/api/testimonials/${testimonialId}`);
      if (response.ok) {
        const data = await response.json();
        setTestimonial(data);
        setInternalNotes(data.internalNotes || "");
        setTags(data.tags?.join(", ") || "");
      }
    } catch (error) {
      console.error("Error fetching testimonial:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    setSaving(true);
    try {
      const response = await fetch(`/api/testimonials/${testimonialId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchTestimonial();
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/testimonials/${testimonialId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !testimonial?.isFeatured }),
      });

      if (response.ok) {
        fetchTestimonial();
      }
    } catch (error) {
      console.error("Error toggling featured:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/testimonials/${testimonialId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          internalNotes,
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        }),
      });

      if (response.ok) {
        fetchTestimonial();
        alert("Saved successfully!");
      }
    } catch (error) {
      console.error("Error saving notes:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this testimonial?")) return;

    try {
      const response = await fetch(`/api/testimonials/${testimonialId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/dashboard/testimonials");
      }
    } catch (error) {
      console.error("Error deleting testimonial:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Loading testimonial...</p>
      </div>
    );
  }

  if (!testimonial) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Testimonial not found</p>
        <Link href="/dashboard/testimonials">
          <Button>Back to Testimonials</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/dashboard/testimonials">
            <Button variant="ghost" className="mb-2">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Testimonials
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Testimonial Details</h1>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleFeatured}
            disabled={saving}
          >
            <Star
              className={`w-4 h-4 mr-2 ${
                testimonial.isFeatured ? "fill-yellow-400 text-yellow-400" : ""
              }`}
            />
            {testimonial.isFeatured ? "Unfeature" : "Feature"}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Testimonial Content */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Testimonial</CardTitle>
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
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Rating */}
              <div>
                <Label className="text-sm font-medium">Rating</Label>
                <div className="flex gap-1 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < testimonial.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Content */}
              <div>
                <Label className="text-sm font-medium">Message</Label>
                <p className="mt-2 text-sm whitespace-pre-wrap">{testimonial.content}</p>
              </div>

              {/* Extra Answers */}
              {testimonial.extraAnswers && Object.keys(testimonial.extraAnswers).length > 0 && (
                <div>
                  <Label className="text-sm font-medium">Custom Question Answers</Label>
                  <div className="mt-2 space-y-2">
                    {Object.entries(testimonial.extraAnswers).map(([key, value]) => (
                      <div key={key} className="text-sm">
                        <span className="font-medium">{key}:</span>{" "}
                        <span className="text-muted-foreground">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status Management */}
          <Card>
            <CardHeader>
              <CardTitle>Status Management</CardTitle>
              <CardDescription>Change the approval status of this testimonial</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button
                  variant={testimonial.status === "APPROVED" ? "default" : "outline"}
                  onClick={() => handleStatusChange("APPROVED")}
                  disabled={saving || testimonial.status === "APPROVED"}
                  className="flex-1"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Approve
                </Button>
                <Button
                  variant={testimonial.status === "REJECTED" ? "default" : "outline"}
                  onClick={() => handleStatusChange("REJECTED")}
                  disabled={saving || testimonial.status === "REJECTED"}
                  className="flex-1"
                >
                  <X className="w-4 h-4 mr-2" />
                  Reject
                </Button>
              </div>

              {testimonial.approvedAt && (
                <p className="text-sm text-muted-foreground">
                  Approved on {new Date(testimonial.approvedAt).toLocaleString()}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Internal Notes & Tags */}
          <Card>
            <CardHeader>
              <CardTitle>Internal Notes & Tags</CardTitle>
              <CardDescription>These are only visible to you</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Tags (comma-separated)</Label>
                <Input
                  placeholder="customer-success, case-study, featured"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Internal Notes</Label>
                <Textarea
                  placeholder="Add private notes about this testimonial..."
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  rows={4}
                />
              </div>

              <Button onClick={handleSaveNotes} disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                Save Notes
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {testimonial.customerPhoto && (
                <div className="flex justify-center">
                  <img
                    src={testimonial.customerPhoto}
                    alt={testimonial.customerName}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                </div>
              )}

              <div>
                <Label className="text-xs text-muted-foreground">Name</Label>
                <p className="font-medium">{testimonial.customerName}</p>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Email</Label>
                <p className="text-sm">{testimonial.customerEmail}</p>
              </div>

              {testimonial.customerTitle && (
                <div>
                  <Label className="text-xs text-muted-foreground">Title</Label>
                  <p className="text-sm">{testimonial.customerTitle}</p>
                </div>
              )}

              {testimonial.customerCompany && (
                <div>
                  <Label className="text-xs text-muted-foreground">Company</Label>
                  <p className="text-sm">{testimonial.customerCompany}</p>
                </div>
              )}

              {testimonial.customerWebsite && (
                <div>
                  <Label className="text-xs text-muted-foreground">Website</Label>
                  <a
                    href={testimonial.customerWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                  >
                    {testimonial.customerWebsite}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {(testimonial.socialTwitter || testimonial.socialLinkedin) && (
                <div>
                  <Label className="text-xs text-muted-foreground">Social</Label>
                  <div className="flex gap-2 mt-1">
                    {testimonial.socialTwitter && (
                      <a
                        href={`https://twitter.com/${testimonial.socialTwitter.replace("@", "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        Twitter
                      </a>
                    )}
                    {testimonial.socialLinkedin && (
                      <a
                        href={testimonial.socialLinkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        LinkedIn
                      </a>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Meta Information */}
          <Card>
            <CardHeader>
              <CardTitle>Meta Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Space</Label>
                <p className="text-sm font-medium">{testimonial.space.name}</p>
                <Link
                  href={`/${testimonial.space.slug}/submit`}
                  className="text-xs text-blue-600 hover:underline"
                >
                  View submission form →
                </Link>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Type</Label>
                <Badge variant="outline">{testimonial.type}</Badge>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Submitted</Label>
                <p className="text-sm">{new Date(testimonial.createdAt).toLocaleString()}</p>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Testimonial ID</Label>
                <p className="text-xs font-mono">{testimonial.id}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
