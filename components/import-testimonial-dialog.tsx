"use client";

import * as React from "react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import {
  Twitter,
  Linkedin,
  Facebook,
  Instagram,
  Mail,
  Star,
  Building2,
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

interface ImportTestimonialDialogProps {
  isOpen: boolean;
  onClose: () => void;
  spaceId: string;
  onImportSuccess?: () => void;
}

interface ParsedTestimonial {
  content: string;
  customerName: string;
  customerEmail: string;
  customerPhoto?: string;
  customerTitle?: string;
  customerCompany?: string;
  rating?: number;
  importSource: string;
  importUrl?: string;
  importMetadata?: any;
}

export function ImportTestimonialDialog({
  isOpen,
  onClose,
  spaceId,
  onImportSuccess,
}: ImportTestimonialDialogProps) {
  const [activeTab, setActiveTab] = useState("twitter");
  const [isLoading, setIsLoading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedTestimonial | null>(null);

  // Form states for different import sources
  const [twitterUrl, setTwitterUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [emailContent, setEmailContent] = useState("");
  const [manualContent, setManualContent] = useState("");
  const [manualName, setManualName] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualCompany, setManualCompany] = useState("");
  const [manualTitle, setManualTitle] = useState("");
  const [manualRating, setManualRating] = useState<number>(5);

  const handleParseSocial = async (source: string, url: string) => {
    if (!url.trim()) {
      toast.error("Please enter a valid URL");
      return;
    }

    setIsParsing(true);
    try {
      const response = await fetch("/api/testimonials/import/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, url }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to parse content");
      }

      const data = await response.json();
      setParsedData(data.testimonial);
      toast.success("Content parsed successfully! Review and save below.");
    } catch (error: any) {
      console.error("Error parsing content:", error);
      toast.error(error.message || "Failed to parse content");
    } finally {
      setIsParsing(false);
    }
  };

  const handleParseEmail = async () => {
    if (!emailContent.trim()) {
      toast.error("Please paste email content");
      return;
    }

    setIsParsing(true);
    try {
      const response = await fetch("/api/testimonials/import/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "EMAIL", content: emailContent }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to parse email");
      }

      const data = await response.json();
      setParsedData(data.testimonial);
      toast.success("Email parsed successfully! Review and save below.");
    } catch (error: any) {
      console.error("Error parsing email:", error);
      toast.error(error.message || "Failed to parse email");
    } finally {
      setIsParsing(false);
    }
  };

  const handleManualImport = () => {
    if (!manualContent.trim() || !manualName.trim()) {
      toast.error("Please fill in at least content and name");
      return;
    }

    setParsedData({
      content: manualContent,
      customerName: manualName,
      customerEmail: manualEmail || "no-email@provided.com",
      customerCompany: manualCompany,
      customerTitle: manualTitle,
      rating: manualRating,
      importSource: "MANUAL",
    });
    toast.success("Testimonial ready to import!");
  };

  const handleSaveImport = async () => {
    if (!parsedData) {
      toast.error("No testimonial data to import");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/testimonials/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spaceId,
          ...parsedData,
          importedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to import testimonial");
      }

      const data = await response.json();
      toast.success("Testimonial imported successfully!");

      // Reset form
      setParsedData(null);
      setTwitterUrl("");
      setLinkedinUrl("");
      setFacebookUrl("");
      setInstagramUrl("");
      setEmailContent("");
      setManualContent("");
      setManualName("");
      setManualEmail("");
      setManualCompany("");
      setManualTitle("");
      setManualRating(5);

      onImportSuccess?.();
      onClose();
    } catch (error: any) {
      console.error("Error importing testimonial:", error);
      toast.error(error.message || "Failed to import testimonial");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Testimonial</DialogTitle>
          <DialogDescription>
            Import testimonials from social media, emails, or enter manually
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="twitter">
              <Twitter className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="linkedin">
              <Linkedin className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="facebook">
              <Facebook className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="instagram">
              <Instagram className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="email">
              <Mail className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="manual">
              <FileText className="h-4 w-4" />
            </TabsTrigger>
          </TabsList>

          {/* Twitter/X Import */}
          <TabsContent value="twitter" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Twitter className="h-5 w-5" />
                  Import from Twitter/X
                </CardTitle>
                <CardDescription>
                  Paste a tweet URL to import as a testimonial
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="twitter-url">Tweet URL</Label>
                  <Input
                    id="twitter-url"
                    placeholder="https://twitter.com/username/status/..."
                    value={twitterUrl}
                    onChange={(e) => setTwitterUrl(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => handleParseSocial("TWITTER", twitterUrl)}
                  disabled={isParsing || !twitterUrl.trim()}
                  className="w-full"
                >
                  {isParsing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Parsing Tweet...
                    </>
                  ) : (
                    "Parse Tweet"
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* LinkedIn Import */}
          <TabsContent value="linkedin" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Linkedin className="h-5 w-5" />
                  Import from LinkedIn
                </CardTitle>
                <CardDescription>
                  Paste a LinkedIn post URL to import as a testimonial
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="linkedin-url">LinkedIn Post URL</Label>
                  <Input
                    id="linkedin-url"
                    placeholder="https://www.linkedin.com/posts/..."
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => handleParseSocial("LINKEDIN", linkedinUrl)}
                  disabled={isParsing || !linkedinUrl.trim()}
                  className="w-full"
                >
                  {isParsing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Parsing Post...
                    </>
                  ) : (
                    "Parse LinkedIn Post"
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Facebook Import */}
          <TabsContent value="facebook" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Facebook className="h-5 w-5" />
                  Import from Facebook
                </CardTitle>
                <CardDescription>
                  Paste a Facebook post URL to import as a testimonial
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="facebook-url">Facebook Post URL</Label>
                  <Input
                    id="facebook-url"
                    placeholder="https://www.facebook.com/..."
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => handleParseSocial("FACEBOOK", facebookUrl)}
                  disabled={isParsing || !facebookUrl.trim()}
                  className="w-full"
                >
                  {isParsing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Parsing Post...
                    </>
                  ) : (
                    "Parse Facebook Post"
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Instagram Import */}
          <TabsContent value="instagram" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Instagram className="h-5 w-5" />
                  Import from Instagram
                </CardTitle>
                <CardDescription>
                  Paste an Instagram post URL to import as a testimonial
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="instagram-url">Instagram Post URL</Label>
                  <Input
                    id="instagram-url"
                    placeholder="https://www.instagram.com/p/..."
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => handleParseSocial("INSTAGRAM", instagramUrl)}
                  disabled={isParsing || !instagramUrl.trim()}
                  className="w-full"
                >
                  {isParsing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Parsing Post...
                    </>
                  ) : (
                    "Parse Instagram Post"
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email Import */}
          <TabsContent value="email" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Import from Email
                </CardTitle>
                <CardDescription>
                  Paste the full email content including sender information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-content">Email Content</Label>
                  <Textarea
                    id="email-content"
                    placeholder="Paste the entire email here..."
                    value={emailContent}
                    onChange={(e) => setEmailContent(e.target.value)}
                    rows={10}
                  />
                </div>
                <Button
                  onClick={handleParseEmail}
                  disabled={isParsing || !emailContent.trim()}
                  className="w-full"
                >
                  {isParsing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Parsing Email...
                    </>
                  ) : (
                    "Parse Email"
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Manual Import */}
          <TabsContent value="manual" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Manual Entry
                </CardTitle>
                <CardDescription>
                  Manually enter testimonial details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="manual-content">Testimonial Content *</Label>
                  <Textarea
                    id="manual-content"
                    placeholder="Enter the testimonial text..."
                    value={manualContent}
                    onChange={(e) => setManualContent(e.target.value)}
                    rows={6}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="manual-name">Customer Name *</Label>
                    <Input
                      id="manual-name"
                      placeholder="John Doe"
                      value={manualName}
                      onChange={(e) => setManualName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="manual-email">Email (optional)</Label>
                    <Input
                      id="manual-email"
                      type="email"
                      placeholder="john@example.com"
                      value={manualEmail}
                      onChange={(e) => setManualEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="manual-company">Company (optional)</Label>
                    <Input
                      id="manual-company"
                      placeholder="Acme Inc"
                      value={manualCompany}
                      onChange={(e) => setManualCompany(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="manual-title">Title (optional)</Label>
                    <Input
                      id="manual-title"
                      placeholder="CEO"
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="manual-rating">Rating</Label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setManualRating(rating)}
                        className="focus:outline-none"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            rating <= manualRating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <Button
                  onClick={handleManualImport}
                  disabled={!manualContent.trim() || !manualName.trim()}
                  className="w-full"
                >
                  Preview Import
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Preview Section */}
        {parsedData && (
          <Card className="mt-4 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <CheckCircle2 className="h-5 w-5" />
                Preview Testimonial
              </CardTitle>
              <CardDescription>
                Review the parsed data before importing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <span className="text-sm font-medium">Content:</span>
                <p className="text-sm text-muted-foreground mt-1">
                  {parsedData.content}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium">Name:</span>
                  <p className="text-sm text-muted-foreground">{parsedData.customerName}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Email:</span>
                  <p className="text-sm text-muted-foreground">{parsedData.customerEmail}</p>
                </div>
              </div>
              {(parsedData.customerCompany || parsedData.customerTitle) && (
                <div className="grid grid-cols-2 gap-4">
                  {parsedData.customerCompany && (
                    <div>
                      <span className="text-sm font-medium">Company:</span>
                      <p className="text-sm text-muted-foreground">{parsedData.customerCompany}</p>
                    </div>
                  )}
                  {parsedData.customerTitle && (
                    <div>
                      <span className="text-sm font-medium">Title:</span>
                      <p className="text-sm text-muted-foreground">{parsedData.customerTitle}</p>
                    </div>
                  )}
                </div>
              )}
              {parsedData.rating && (
                <div>
                  <span className="text-sm font-medium">Rating:</span>
                  <div className="flex gap-1 mt-1">
                    {Array.from({ length: parsedData.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
              )}
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleSaveImport}
                  disabled={isLoading}
                  className="flex-1"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    "Save Import"
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setParsedData(null)}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </DialogContent>
    </Dialog>
  );
}
