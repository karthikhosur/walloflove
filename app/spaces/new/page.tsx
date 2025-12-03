"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { generateSlug } from "@/lib/utils/slug";
import { QuestionBuilder } from "@/components/questions/QuestionBuilder";

export default function NewSpace() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [slugEdited, setSlugEdited] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    headerTitle: "",
    customMessage: "",
    thankYouMessage: "",
    logo: "",
    primaryColor: "#000000",
    collectStarRating: true,
    collectionType: "BOTH" as "TEXT" | "VIDEO" | "BOTH",
    autoApprove: false,
    enableSpamProtection: true,
    videoDurationLimit: 120,
    notificationEmail: "",
    emailOnNewTestimonial: true,
    showSocialProofCounter: true,
  });

  // Auto-generate slug from name
  useEffect(() => {
    if (!slugEdited && formData.name) {
      setFormData((prev) => ({ ...prev, slug: generateSlug(formData.name) }));
    }
  }, [formData.name, slugEdited]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create the space first
      const response = await fetch("/api/spaces", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const space = await response.json();

        // Create questions if any were added
        if (questions.length > 0) {
          const questionPromises = questions.map((q) =>
            fetch(`/api/spaces/${space.id}/questions`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(q),
            })
          );

          await Promise.all(questionPromises);
        }

        router.push(`/${space.slug}/submit`);
      } else {
        const error = await response.json();
        alert(error.error || "Failed to create space. Please try again.");
      }
    } catch (error) {
      console.error("Error creating space:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">Create New Space</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Space Configuration</CardTitle>
            <CardDescription>
              Set up your testimonial collection space. You can customize these
              settings later.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="collection">Collection</TabsTrigger>
                  <TabsTrigger value="questions">Questions</TabsTrigger>
                  <TabsTrigger value="advanced">Advanced</TabsTrigger>
                </TabsList>

                {/* Basic Info Tab */}
                <TabsContent value="basic" className="space-y-6 mt-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Space Name *</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="My Awesome Product"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      This is the name of your product or service
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="slug">URL Slug *</Label>
                    <div className="flex gap-2">
                      <span className="flex items-center text-sm text-muted-foreground bg-muted px-3 rounded-md">
                        creditreel.to/
                      </span>
                      <Input
                        id="slug"
                        type="text"
                        placeholder="my-product"
                        value={formData.slug}
                        onChange={(e) => {
                          setSlugEdited(true);
                          setFormData({ ...formData, slug: e.target.value.toLowerCase() });
                        }}
                        required
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Your unique URL for collecting testimonials
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="logo">Logo URL</Label>
                    <Input
                      id="logo"
                      type="url"
                      placeholder="https://example.com/logo.png"
                      value={formData.logo}
                      onChange={(e) =>
                        setFormData({ ...formData, logo: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="primaryColor">Primary Brand Color</Label>
                    <div className="flex gap-2">
                      <Input
                        id="primaryColor"
                        type="color"
                        value={formData.primaryColor}
                        onChange={(e) =>
                          setFormData({ ...formData, primaryColor: e.target.value })
                        }
                        className="w-20 h-10"
                      />
                      <Input
                        type="text"
                        value={formData.primaryColor}
                        onChange={(e) =>
                          setFormData({ ...formData, primaryColor: e.target.value })
                        }
                        placeholder="#000000"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Used for buttons and accents
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="headerTitle">Header Title</Label>
                    <Input
                      id="headerTitle"
                      type="text"
                      placeholder="Share Your Experience"
                      value={formData.headerTitle}
                      onChange={(e) =>
                        setFormData({ ...formData, headerTitle: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customMessage">Custom Message</Label>
                    <Textarea
                      id="customMessage"
                      placeholder="We'd love to hear about your experience..."
                      value={formData.customMessage}
                      onChange={(e) =>
                        setFormData({ ...formData, customMessage: e.target.value })
                      }
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankYouMessage">Thank You Message</Label>
                    <Textarea
                      id="thankYouMessage"
                      placeholder="Thank you for sharing your feedback!"
                      value={formData.thankYouMessage}
                      onChange={(e) =>
                        setFormData({ ...formData, thankYouMessage: e.target.value })
                      }
                      rows={2}
                    />
                  </div>
                </TabsContent>

                {/* Collection Settings Tab */}
                <TabsContent value="collection" className="space-y-6 mt-6">
                  <div className="space-y-2">
                    <Label htmlFor="collectionType">Collection Type</Label>
                    <Select
                      value={formData.collectionType}
                      onValueChange={(value: "TEXT" | "VIDEO" | "BOTH") =>
                        setFormData({ ...formData, collectionType: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="TEXT">Text Only</SelectItem>
                        <SelectItem value="VIDEO">Video Only</SelectItem>
                        <SelectItem value="BOTH">Text & Video</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                      What type of testimonials do you want to collect?
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="collectStarRating">Collect Star Ratings</Label>
                      <p className="text-sm text-muted-foreground">
                        Ask customers to rate their experience (1-5 stars)
                      </p>
                    </div>
                    <Switch
                      id="collectStarRating"
                      checked={formData.collectStarRating}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, collectStarRating: checked })
                      }
                    />
                  </div>

                  {(formData.collectionType === "VIDEO" || formData.collectionType === "BOTH") && (
                    <div className="space-y-2">
                      <Label>Video Duration Limit: {formData.videoDurationLimit}s</Label>
                      <Slider
                        value={[formData.videoDurationLimit]}
                        onValueChange={([value]) =>
                          setFormData({ ...formData, videoDurationLimit: value })
                        }
                        min={30}
                        max={300}
                        step={30}
                      />
                      <p className="text-sm text-muted-foreground">
                        Maximum video length (30s - 5min)
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="showSocialProofCounter">Social Proof Counter</Label>
                      <p className="text-sm text-muted-foreground">
                        Show "Join X others who've shared" message
                      </p>
                    </div>
                    <Switch
                      id="showSocialProofCounter"
                      checked={formData.showSocialProofCounter}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, showSocialProofCounter: checked })
                      }
                    />
                  </div>
                </TabsContent>

                {/* Questions Tab */}
                <TabsContent value="questions" className="space-y-6 mt-6">
                  <QuestionBuilder
                    initialQuestions={questions}
                    onChange={setQuestions}
                  />
                </TabsContent>

                {/* Advanced Settings Tab */}
                <TabsContent value="advanced" className="space-y-6 mt-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="autoApprove">Auto-Approve Testimonials</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically approve new testimonials without review
                      </p>
                    </div>
                    <Switch
                      id="autoApprove"
                      checked={formData.autoApprove}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, autoApprove: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="enableSpamProtection">Spam Protection</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable honeypot fields to prevent spam submissions
                      </p>
                    </div>
                    <Switch
                      id="enableSpamProtection"
                      checked={formData.enableSpamProtection}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, enableSpamProtection: checked })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notificationEmail">Notification Email</Label>
                    <Input
                      id="notificationEmail"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.notificationEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, notificationEmail: e.target.value })
                      }
                    />
                    <p className="text-sm text-muted-foreground">
                      Receive notifications at this email (leave blank to use your account email)
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="emailOnNewTestimonial">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when new testimonials are submitted
                      </p>
                    </div>
                    <Switch
                      id="emailOnNewTestimonial"
                      checked={formData.emailOnNewTestimonial}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, emailOnNewTestimonial: checked })
                      }
                    />
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/")}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? "Creating..." : "Create Space"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-2">What happens next?</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Get a unique link: creditreel.to/{formData.slug || "your-slug"}</li>
              <li>• Share it with customers to collect testimonials</li>
              <li>• Manage testimonials from your dashboard</li>
              <li>• Display approved testimonials on your Wall of Love</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
