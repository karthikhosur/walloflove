"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Copy,
  Check,
  Mail,
  MessageSquare,
  Twitter,
  Linkedin,
  Facebook,
  QrCode,
  Link2,
  Code,
  Send,
  Download,
  Share2,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

interface ShareTestimonialFormProps {
  spaceSlug: string;
  spaceName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ShareTestimonialForm({
  spaceSlug,
  spaceName,
  isOpen,
  onClose,
}: ShareTestimonialFormProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [emailList, setEmailList] = useState("");
  const [emailMessage, setEmailMessage] = useState(
    `Hi! 👋\n\nWe'd love to hear about your experience with ${spaceName}. Could you share a quick testimonial?\n\nYour feedback helps us improve and helps others make informed decisions.\n\nThank you! 🙏`
  );

  // State for tracked URLs
  const [formUrl, setFormUrl] = useState("");
  const [qrUrl, setQrUrl] = useState("");
  const [socialUrl, setSocialUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [loadingUrls, setLoadingUrls] = useState(false);
  const wallUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/${spaceSlug}/wall`;

  // Generate tracked URLs when modal opens
  React.useEffect(() => {
    if (isOpen && typeof window !== "undefined") {
      setLoadingUrls(true);
      Promise.all([
        createInvitationLink("LINK").then(url => setFormUrl(url)),
        createInvitationLink("QR_CODE").then(url => setQrUrl(url)),
        createInvitationLink("SOCIAL_MEDIA").then(url => setSocialUrl(url)),
        createInvitationLink("EMBED").then(url => setEmbedUrl(url)),
      ]).finally(() => setLoadingUrls(false));
    }
  }, [isOpen, spaceSlug]);

  const createInvitationLink = async (source: string) => {
    try {
      const response = await fetch("/api/invitations/create-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spaceSlug, source }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error(`Failed to create ${source} invitation:`, errorData);
        toast.error(`Failed to generate tracked link for ${source}`);
        // Fallback to generic URL if API fails
        return `${window.location.origin}/${spaceSlug}/submit`;
      }

      const data = await response.json();
      console.log(`Generated ${source} invitation:`, data.link);
      return data.link;
    } catch (error) {
      console.error(`Error creating ${source} invitation:`, error);
      // Fallback to generic URL
      return `${window.location.origin}/${spaceSlug}/submit`;
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const downloadQRCode = () => {
    const svg = document.getElementById("qr-code");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    canvas.width = 512;
    canvas.height = 512;

    img.onload = () => {
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `${spaceSlug}-qr-code.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
      toast.success("QR code downloaded!");
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const shareOnSocial = (platform: string) => {
    const text = `Share your experience with ${spaceName}`;
    const shareUrl = socialUrl || formUrl;
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    };

    window.open(urls[platform], "_blank", "width=600,height=400");
  };

  const sendEmailInvites = async () => {
    const emails = emailList.split(/[\n,]/).map(e => e.trim()).filter(Boolean);

    if (emails.length === 0) {
      toast.error("Please enter at least one email address");
      return;
    }

    try {
      const response = await fetch("/api/testimonials/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spaceSlug,
          emails,
          message: emailMessage,
          source: "EMAIL",
        }),
      });

      if (!response.ok) throw new Error();

      const data = await response.json();

      toast.success(`Invitations sent to ${emails.length} ${emails.length === 1 ? "recipient" : "recipients"}!`);
      setEmailList("");

      // Optional: show the unique links in console for debugging
      console.log("Invitation links created:", data.invitations);
    } catch (error) {
      toast.error("Failed to send invitations. Please try again.");
    }
  };

  const embedCode = `<iframe src="${embedUrl || formUrl}" width="100%" height="600" frameborder="0" style="border-radius: 12px;"></iframe>`;
  const widgetCode = `<script src="${typeof window !== "undefined" ? window.location.origin : ""}/widget.js" data-space="${spaceSlug}"></script>`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
              <Share2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-2xl">Share Collection Form</DialogTitle>
              <DialogDescription className="mt-1">
                Multiple ways to collect testimonials from your customers
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="link" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="link">
              <Link2 className="w-4 h-4 mr-2" />
              Link
            </TabsTrigger>
            <TabsTrigger value="email">
              <Mail className="w-4 h-4 mr-2" />
              Email
            </TabsTrigger>
            <TabsTrigger value="social">
              <Share2 className="w-4 h-4 mr-2" />
              Social
            </TabsTrigger>
            <TabsTrigger value="qr">
              <QrCode className="w-4 h-4 mr-2" />
              QR Code
            </TabsTrigger>
            <TabsTrigger value="embed">
              <Code className="w-4 h-4 mr-2" />
              Embed
            </TabsTrigger>
          </TabsList>

          {/* Direct Link Tab */}
          <TabsContent value="link" className="space-y-4 mt-6">
            <Card className="rounded-xl border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Collection Form URL</CardTitle>
                <CardDescription>
                  Share this link with customers to collect testimonials
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {loadingUrls ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    <span className="ml-3 text-sm text-muted-foreground">Generating unique tracking URL...</span>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <Input
                        value={formUrl}
                        readOnly
                        className="pr-24 rounded-lg font-mono text-sm"
                      />
                      <div className="absolute right-1 top-1 flex gap-1">
                        <Button
                          size="sm"
                          variant={copiedId === "form-url" ? "default" : "outline"}
                          onClick={() => handleCopy(formUrl, "form-url")}
                          className="rounded-lg"
                        >
                          {copiedId === "form-url" ? (
                            <>
                              <Check className="w-3 h-3 mr-1" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 mr-1" />
                              Copy
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(formUrl, "_blank")}
                          className="rounded-lg"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    {formUrl && formUrl.includes('?token=') && (
                      <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                        <p className="text-xs text-green-700 font-medium">
                          ✓ This is a unique tracked link. You can see who clicks it and when they submit.
                        </p>
                      </div>
                    )}
                    {formUrl && !formUrl.includes('?token=') && (
                      <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                        <p className="text-xs text-yellow-700 font-medium">
                          ⚠️ Warning: This is a generic URL without tracking. Check console for errors.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-xl border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Wall of Love URL</CardTitle>
                <CardDescription>
                  Public page showing all approved testimonials
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Input
                    value={wallUrl}
                    readOnly
                    className="pr-24 rounded-lg font-mono text-sm"
                  />
                  <div className="absolute right-1 top-1 flex gap-1">
                    <Button
                      size="sm"
                      variant={copiedId === "wall-url" ? "default" : "outline"}
                      onClick={() => handleCopy(wallUrl, "wall-url")}
                      className="rounded-lg"
                    >
                      {copiedId === "wall-url" ? (
                        <>
                          <Check className="w-3 h-3 mr-1" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(wallUrl, "_blank")}
                      className="rounded-lg"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email Tab */}
          <TabsContent value="email" className="space-y-4 mt-6">
            <Card className="rounded-xl border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Email Invitations</CardTitle>
                <CardDescription>
                  Send personalized email invitations to your customers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Email Addresses (one per line or comma-separated)
                  </label>
                  <Textarea
                    placeholder="customer@example.com&#10;another@example.com"
                    value={emailList}
                    onChange={(e) => setEmailList(e.target.value)}
                    rows={4}
                    className="rounded-lg font-mono text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Message</label>
                  <Textarea
                    value={emailMessage}
                    onChange={(e) => setEmailMessage(e.target.value)}
                    rows={6}
                    className="rounded-lg"
                  />
                  <p className="text-xs text-muted-foreground">
                    The collection form link will be automatically included in the email
                  </p>
                </div>

                <Button onClick={sendEmailInvites} className="w-full rounded-lg">
                  <Send className="w-4 h-4 mr-2" />
                  Send Invitations
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Social Media Tab */}
          <TabsContent value="social" className="space-y-4 mt-6">
            <Card className="rounded-xl border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Social Media Sharing</CardTitle>
                <CardDescription>
                  Share your testimonial collection form on social platforms
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start rounded-lg"
                  onClick={() => shareOnSocial("twitter")}
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-400 flex items-center justify-center mr-3">
                    <Twitter className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium">Share on Twitter</div>
                    <div className="text-xs text-muted-foreground">Post to your timeline</div>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start rounded-lg"
                  onClick={() => shareOnSocial("linkedin")}
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center mr-3">
                    <Linkedin className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium">Share on LinkedIn</div>
                    <div className="text-xs text-muted-foreground">Post to your network</div>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start rounded-lg"
                  onClick={() => shareOnSocial("facebook")}
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center mr-3">
                    <Facebook className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium">Share on Facebook</div>
                    <div className="text-xs text-muted-foreground">Post to your profile</div>
                  </div>
                </Button>

                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-2">Or copy this message:</p>
                  <div className="bg-muted p-3 rounded-lg text-sm">
                    <p className="mb-2">
                      "We'd love to hear your feedback! Share your experience with {spaceName}:"
                    </p>
                    <p className="text-primary font-mono text-xs break-all">{formUrl}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* QR Code Tab */}
          <TabsContent value="qr" className="space-y-4 mt-6">
            <Card className="rounded-xl border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">QR Code</CardTitle>
                <CardDescription>
                  Print or display a QR code for easy mobile access
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col items-center space-y-4">
                  <div className="bg-white p-6 rounded-xl border-2">
                    <QRCodeSVG
                      id="qr-code"
                      value={qrUrl || formUrl}
                      size={256}
                      level="H"
                      includeMargin={true}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 w-full max-w-md">
                    <Button
                      variant="outline"
                      onClick={downloadQRCode}
                      className="rounded-lg"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download PNG
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => window.print()}
                      className="rounded-lg"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Print
                    </Button>
                  </div>

                  <div className="bg-muted p-4 rounded-lg w-full">
                    <p className="text-sm text-muted-foreground">
                      💡 <strong>Tip:</strong> Place this QR code on receipts, packaging, business cards, or in your store for easy testimonial collection.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Embed Tab */}
          <TabsContent value="embed" className="space-y-4 mt-6">
            <Card className="rounded-xl border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">iFrame Embed</CardTitle>
                <CardDescription>
                  Embed the collection form directly on your website
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={embedCode}
                  readOnly
                  rows={3}
                  className="rounded-lg font-mono text-xs"
                />
                <Button
                  variant="outline"
                  onClick={() => handleCopy(embedCode, "embed")}
                  className="w-full rounded-lg"
                >
                  {copiedId === "embed" ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Embed Code
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-xl border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">JavaScript Widget</CardTitle>
                <CardDescription>
                  Lightweight widget that adapts to your site's design
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={widgetCode}
                  readOnly
                  rows={2}
                  className="rounded-lg font-mono text-xs"
                />
                <Button
                  variant="outline"
                  onClick={() => handleCopy(widgetCode, "widget")}
                  className="w-full rounded-lg"
                >
                  {copiedId === "widget" ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Widget Code
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
