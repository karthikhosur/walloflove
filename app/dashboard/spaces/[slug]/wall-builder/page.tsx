"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Code2, Eye, Save, Star, Copy, Check, X, ExternalLink, Sparkles } from "lucide-react";

interface WallConfig {
  id?: string;
  title: string;
  theme: string;
  layout: string;
  maxTestimonials: number;
  columns: number;
  showOnlyLiked: boolean;
  showOnlyFeatured: boolean;
  filterByTags: string[];
  backgroundColor: string;
  textColor: string;
  cardBackground: string;
  borderRadius: number;
  shadowDepth: string;
  starColor: string;
  showCompanyLogos: boolean;
  showDates: boolean;
  showRatings: boolean;
  autoPlayVideos: boolean;
  publicPageEnabled: boolean;
  publicPageSlug: string;
  seoTitle: string;
  seoDescription: string;
}

interface Testimonial {
  id: string;
  content: string;
  rating: number;
  customerName: string;
  customerPhoto?: string;
  customerTitle?: string;
  customerCompany?: string;
  isFeatured: boolean;
  tags: string[];
}

export default function WallBuilderPage() {
  const params = useParams();
  const spaceSlug = params.slug as string;

  const [config, setConfig] = useState<WallConfig>({
    title: "Wall of Love",
    theme: "LIGHT",
    layout: "GRID",
    maxTestimonials: 20,
    columns: 3,
    showOnlyLiked: false,
    showOnlyFeatured: false,
    filterByTags: [],
    backgroundColor: "#ffffff",
    textColor: "#000000",
    cardBackground: "#ffffff",
    borderRadius: 8,
    shadowDepth: "md",
    starColor: "#fbbf24",
    showCompanyLogos: true,
    showDates: true,
    showRatings: true,
    autoPlayVideos: false,
    publicPageEnabled: true,
    publicPageSlug: spaceSlug,
    seoTitle: "",
    seoDescription: "",
  });

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showEmbedDialog, setShowEmbedDialog] = useState(false);
  const [spaceId, setSpaceId] = useState("");

  useEffect(() => {
    fetchData();
  }, [spaceSlug]);

  const fetchData = async () => {
    try {
      // Fetch space and wall config
      const spaceResponse = await fetch(`/api/spaces/slug/${spaceSlug}`);
      if (spaceResponse.ok) {
        const spaceData = await spaceResponse.json();
        setSpaceId(spaceData.id);

        // Fetch wall config
        if (spaceData.wallOfLove) {
          setConfig(spaceData.wallOfLove);
        }

        // Fetch testimonials for preview
        const testimonialsResponse = await fetch(
          `/api/spaces/${spaceData.id}/testimonials?status=APPROVED`
        );
        if (testimonialsResponse.ok) {
          const testimonialsData = await testimonialsResponse.json();
          setTestimonials(testimonialsData.slice(0, 6)); // Preview only
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/spaces/${spaceId}/wall`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (response.ok) {
        alert("Wall configuration saved successfully!");
      } else {
        alert("Failed to save configuration");
      }
    } catch (error) {
      console.error("Error saving config:", error);
      alert("Error saving configuration");
    } finally {
      setSaving(false);
    }
  };

  const updateConfig = (key: keyof WallConfig, value: any) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const getFilteredTestimonials = () => {
    let filtered = [...testimonials];

    if (config.showOnlyFeatured) {
      filtered = filtered.filter((t) => t.isFeatured);
    }

    if (config.filterByTags.length > 0) {
      filtered = filtered.filter((t) =>
        t.tags.some((tag) => config.filterByTags.includes(tag))
      );
    }

    return filtered.slice(0, config.maxTestimonials);
  };

  const getGridColumns = () => {
    switch (config.columns) {
      case 1:
        return "grid-cols-1";
      case 2:
        return "grid-cols-1 md:grid-cols-2";
      case 3:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
      case 4:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
      default:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
    }
  };

  const TestimonialPreview = ({ testimonial }: { testimonial: Testimonial }) => {
    const initials = testimonial.customerName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();

    return (
      <Card
        style={{
          backgroundColor: config.cardBackground,
          borderRadius: `${config.borderRadius}px`,
        }}
        className="h-full transition-shadow hover:shadow-lg"
      >
        <CardContent className="p-6">
          {config.showRatings && testimonial.rating && (
            <div className="flex gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4"
                  style={{
                    fill: i < testimonial.rating ? config.starColor : "#e5e7eb",
                    color: i < testimonial.rating ? config.starColor : "#e5e7eb",
                  }}
                />
              ))}
            </div>
          )}

          <p
            className="mb-6 leading-relaxed"
            style={{ color: config.textColor }}
          >
            "{testimonial.content}"
          </p>

          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={testimonial.customerPhoto} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold" style={{ color: config.textColor }}>
                {testimonial.customerName}
              </p>
              {(testimonial.customerTitle || testimonial.customerCompany) && (
                <p className="text-sm" style={{ color: config.textColor, opacity: 0.7 }}>
                  {testimonial.customerTitle}
                  {testimonial.customerTitle && testimonial.customerCompany && " at "}
                  {testimonial.customerCompany}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Wall of Love Builder</h1>
          <p className="text-muted-foreground">
            Customize how your testimonials are displayed
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowEmbedDialog(true)}>
            <Code2 className="w-4 h-4 mr-2" />
            Get Embed Code
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <div className="lg:col-span-1 space-y-6">
          <Tabs defaultValue="layout" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="layout">Layout</TabsTrigger>
              <TabsTrigger value="style">Style</TabsTrigger>
              <TabsTrigger value="filters">Filters</TabsTrigger>
            </TabsList>

            {/* Layout Tab */}
            <TabsContent value="layout" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Layout Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      value={config.title}
                      onChange={(e) => updateConfig("title", e.target.value)}
                      placeholder="Wall of Love"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Layout Type</Label>
                    <Select
                      value={config.layout}
                      onValueChange={(value) => updateConfig("layout", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GRID">Grid</SelectItem>
                        <SelectItem value="MASONRY">Masonry</SelectItem>
                        <SelectItem value="CAROUSEL">Carousel</SelectItem>
                        <SelectItem value="LIST">List</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Columns</Label>
                    <Select
                      value={config.columns.toString()}
                      onValueChange={(value) => updateConfig("columns", parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Column</SelectItem>
                        <SelectItem value="2">2 Columns</SelectItem>
                        <SelectItem value="3">3 Columns</SelectItem>
                        <SelectItem value="4">4 Columns</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Max Testimonials</Label>
                    <Input
                      type="number"
                      value={config.maxTestimonials}
                      onChange={(e) =>
                        updateConfig("maxTestimonials", parseInt(e.target.value))
                      }
                      min="1"
                      max="100"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Show Ratings</Label>
                    <Switch
                      checked={config.showRatings}
                      onCheckedChange={(checked) => updateConfig("showRatings", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Show Dates</Label>
                    <Switch
                      checked={config.showDates}
                      onCheckedChange={(checked) => updateConfig("showDates", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Show Company Logos</Label>
                    <Switch
                      checked={config.showCompanyLogos}
                      onCheckedChange={(checked) =>
                        updateConfig("showCompanyLogos", checked)
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Style Tab */}
            <TabsContent value="style" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Style Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Theme</Label>
                    <Select
                      value={config.theme}
                      onValueChange={(value) => updateConfig("theme", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LIGHT">Light</SelectItem>
                        <SelectItem value="DARK">Dark</SelectItem>
                        <SelectItem value="CUSTOM">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Background Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={config.backgroundColor}
                        onChange={(e) => updateConfig("backgroundColor", e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        type="text"
                        value={config.backgroundColor}
                        onChange={(e) => updateConfig("backgroundColor", e.target.value)}
                        placeholder="#ffffff"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Card Background</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={config.cardBackground}
                        onChange={(e) => updateConfig("cardBackground", e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        type="text"
                        value={config.cardBackground}
                        onChange={(e) => updateConfig("cardBackground", e.target.value)}
                        placeholder="#ffffff"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Text Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={config.textColor}
                        onChange={(e) => updateConfig("textColor", e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        type="text"
                        value={config.textColor}
                        onChange={(e) => updateConfig("textColor", e.target.value)}
                        placeholder="#000000"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Star Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={config.starColor}
                        onChange={(e) => updateConfig("starColor", e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        type="text"
                        value={config.starColor}
                        onChange={(e) => updateConfig("starColor", e.target.value)}
                        placeholder="#fbbf24"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Border Radius (px)</Label>
                    <Input
                      type="number"
                      value={config.borderRadius}
                      onChange={(e) =>
                        updateConfig("borderRadius", parseInt(e.target.value))
                      }
                      min="0"
                      max="50"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Shadow Depth</Label>
                    <Select
                      value={config.shadowDepth}
                      onValueChange={(value) => updateConfig("shadowDepth", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="sm">Small</SelectItem>
                        <SelectItem value="md">Medium</SelectItem>
                        <SelectItem value="lg">Large</SelectItem>
                        <SelectItem value="xl">Extra Large</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Filters Tab */}
            <TabsContent value="filters" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Filter Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Show Only Featured</Label>
                    <Switch
                      checked={config.showOnlyFeatured}
                      onCheckedChange={(checked) =>
                        updateConfig("showOnlyFeatured", checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Show Only Liked</Label>
                    <Switch
                      checked={config.showOnlyLiked}
                      onCheckedChange={(checked) => updateConfig("showOnlyLiked", checked)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Filter by Tags (comma-separated)</Label>
                    <Input
                      value={config.filterByTags.join(", ")}
                      onChange={(e) =>
                        updateConfig(
                          "filterByTags",
                          e.target.value.split(",").map((t) => t.trim()).filter(Boolean)
                        )
                      }
                      placeholder="customer-success, enterprise"
                    />
                    <p className="text-xs text-muted-foreground">
                      Leave empty to show all testimonials
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Public Page</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Enable Public Page</Label>
                    <Switch
                      checked={config.publicPageEnabled}
                      onCheckedChange={(checked) =>
                        updateConfig("publicPageEnabled", checked)
                      }
                    />
                  </div>

                  {config.publicPageEnabled && (
                    <>
                      <div className="space-y-2">
                        <Label>Public Page URL</Label>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            yourdomain.com/w/
                          </span>
                          <Input
                            value={config.publicPageSlug || ""}
                            onChange={(e) => updateConfig("publicPageSlug", e.target.value)}
                            placeholder={spaceSlug}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>SEO Title</Label>
                        <Input
                          value={config.seoTitle || ""}
                          onChange={(e) => updateConfig("seoTitle", e.target.value)}
                          placeholder="Customer Reviews & Testimonials"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>SEO Description</Label>
                        <Textarea
                          value={config.seoDescription || ""}
                          onChange={(e) => updateConfig("seoDescription", e.target.value)}
                          placeholder="Read what our customers are saying..."
                          rows={3}
                        />
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  Live Preview
                </CardTitle>
                <Badge>{getFilteredTestimonials().length} testimonials</Badge>
              </div>
              <CardDescription>
                See how your wall will look with current settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className="rounded-lg p-8 min-h-[600px]"
                style={{ backgroundColor: config.backgroundColor }}
              >
                <h2
                  className="text-3xl font-bold text-center mb-8"
                  style={{ color: config.textColor }}
                >
                  {config.title}
                </h2>

                {getFilteredTestimonials().length === 0 ? (
                  <div className="text-center py-20">
                    <p style={{ color: config.textColor, opacity: 0.6 }}>
                      No testimonials to display with current filters
                    </p>
                  </div>
                ) : (
                  <div className={`grid ${getGridColumns()} gap-6`}>
                    {getFilteredTestimonials().map((testimonial) => (
                      <TestimonialPreview key={testimonial.id} testimonial={testimonial} />
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Embed Code Dialog */}
      {showEmbedDialog && (
        <EmbedCodeDialog
          spaceSlug={spaceSlug}
          wallSlug={config.publicPageSlug}
          onClose={() => setShowEmbedDialog(false)}
        />
      )}
    </div>
  );
}

function EmbedCodeDialog({
  spaceSlug,
  wallSlug,
  onClose,
}: {
  spaceSlug: string;
  wallSlug: string;
  onClose: () => void;
}) {
  const embedUrl = `${window.location.origin}/${wallSlug}/wall`;
  const jsCode = `<script src="${window.location.origin}/embed.js" data-wall="${wallSlug}"></script>`;
  const iframeCode = `<iframe src="${embedUrl}" width="100%" height="600" frameborder="0" style="border-radius: 8px;"></iframe>`;
  const reactCode = `import { WallOfLove } from '@wall-of-love/react';\n\nfunction MyComponent() {\n  return <WallOfLove wallId="${wallSlug}" />;\n}`;

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-3xl"
        >
          <Card className="border-2 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-primary/5 to-purple-500/5 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-lg flex items-center justify-center">
                    <Code2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Embed Your Wall of Love</CardTitle>
                    <CardDescription className="mt-1">
                      Choose your preferred method to add testimonials to your website
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <Tabs defaultValue="iframe" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  <TabsTrigger value="iframe">iFrame</TabsTrigger>
                  <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                  <TabsTrigger value="react">React</TabsTrigger>
                  <TabsTrigger value="link">Direct Link</TabsTrigger>
                </TabsList>

                {/* iFrame Tab */}
                <TabsContent value="iframe" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">iFrame Embed</Label>
                      <Badge variant="secondary" className="gap-1">
                        <Sparkles className="w-3 h-3" />
                        Most Compatible
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Works on any HTML page. Simply paste this code where you want the wall to appear.
                    </p>
                    <div className="relative">
                      <Textarea
                        value={iframeCode}
                        readOnly
                        rows={3}
                        className="font-mono text-xs bg-gray-50 border-2 pr-12"
                      />
                      <Button
                        size="sm"
                        variant={copiedId === "iframe" ? "default" : "outline"}
                        onClick={() => handleCopy(iframeCode, "iframe")}
                        className="absolute top-2 right-2 gap-2"
                      >
                        {copiedId === "iframe" ? (
                          <>
                            <Check className="w-4 h-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                {/* JavaScript Tab */}
                <TabsContent value="javascript" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">JavaScript Embed</Label>
                      <Badge variant="secondary">Dynamic Loading</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Lightweight script that loads testimonials asynchronously. Best for performance.
                    </p>
                    <div className="relative">
                      <Textarea
                        value={jsCode}
                        readOnly
                        rows={2}
                        className="font-mono text-xs bg-gray-50 border-2 pr-12"
                      />
                      <Button
                        size="sm"
                        variant={copiedId === "js" ? "default" : "outline"}
                        onClick={() => handleCopy(jsCode, "js")}
                        className="absolute top-2 right-2 gap-2"
                      >
                        {copiedId === "js" ? (
                          <>
                            <Check className="w-4 h-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                {/* React Tab */}
                <TabsContent value="react" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">React Component</Label>
                      <Badge variant="secondary">React/Next.js</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Use our React component for seamless integration with React or Next.js projects.
                    </p>
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">1. Install the package:</p>
                      <div className="relative">
                        <code className="block bg-gray-50 border-2 rounded-lg p-3 text-xs font-mono">
                          npm install @wall-of-love/react
                        </code>
                      </div>
                      <p className="text-xs font-medium text-muted-foreground mt-4">2. Use the component:</p>
                      <div className="relative">
                        <Textarea
                          value={reactCode}
                          readOnly
                          rows={5}
                          className="font-mono text-xs bg-gray-50 border-2 pr-12"
                        />
                        <Button
                          size="sm"
                          variant={copiedId === "react" ? "default" : "outline"}
                          onClick={() => handleCopy(reactCode, "react")}
                          className="absolute top-2 right-2 gap-2"
                        >
                          {copiedId === "react" ? (
                            <>
                              <Check className="w-4 h-4" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Direct Link Tab */}
                <TabsContent value="link" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">Public Page URL</Label>
                      <Badge variant="secondary">Shareable</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Share this link directly with customers or use it in your marketing materials.
                    </p>
                    <div className="relative">
                      <Input
                        value={embedUrl}
                        readOnly
                        className="font-mono text-sm bg-gray-50 border-2 pr-32"
                      />
                      <div className="absolute top-1 right-1 flex gap-1">
                        <Button
                          size="sm"
                          variant={copiedId === "url" ? "default" : "outline"}
                          onClick={() => handleCopy(embedUrl, "url")}
                          className="gap-1"
                        >
                          {copiedId === "url" ? (
                            <>
                              <Check className="w-3 h-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(embedUrl, "_blank")}
                          className="gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Open
                        </Button>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Help Section */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-100">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-blue-900">Need Help?</p>
                    <p className="text-xs text-blue-700">
                      Check out our{" "}
                      <a href="/docs/embedding" className="underline hover:text-blue-900">
                        documentation
                      </a>{" "}
                      for detailed integration guides and troubleshooting tips.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
