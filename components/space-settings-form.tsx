"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

interface Space {
  id: string;
  name: string;
  slug: string;
  headerTitle: string | null;
  customMessage: string | null;
  thankYouMessage: string | null;
  collectStarRating: boolean;
  collectionType: string;
  autoApprove: boolean;
  enableSpamProtection: boolean;
  videoDurationLimit: number;
}

interface SpaceSettingsFormProps {
  space: Space;
}

export function SpaceSettingsForm({ space }: SpaceSettingsFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: space.name,
    headerTitle: space.headerTitle || "",
    customMessage: space.customMessage || "",
    thankYouMessage: space.thankYouMessage || "",
    collectStarRating: space.collectStarRating,
    collectionType: space.collectionType,
    autoApprove: space.autoApprove,
    enableSpamProtection: space.enableSpamProtection,
    videoDurationLimit: space.videoDurationLimit,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`/api/spaces/${space.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to update space");
      }

      toast.success("Settings updated successfully");
      router.refresh();
    } catch (error) {
      toast.error("Failed to update settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Update your space name and messages</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Space Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="headerTitle">Header Title</Label>
            <Input
              id="headerTitle"
              value={formData.headerTitle}
              onChange={(e) => setFormData({ ...formData, headerTitle: e.target.value })}
              placeholder="Share Your Feedback"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customMessage">Custom Message</Label>
            <Textarea
              id="customMessage"
              value={formData.customMessage}
              onChange={(e) => setFormData({ ...formData, customMessage: e.target.value })}
              placeholder="We'd love to hear about your experience..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="thankYouMessage">Thank You Message</Label>
            <Textarea
              id="thankYouMessage"
              value={formData.thankYouMessage}
              onChange={(e) => setFormData({ ...formData, thankYouMessage: e.target.value })}
              placeholder="Thank you for your feedback!"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Collection Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Collection Settings</CardTitle>
          <CardDescription>Configure how testimonials are collected</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="collectionType">Collection Type</Label>
            <Select
              value={formData.collectionType}
              onValueChange={(value) => setFormData({ ...formData, collectionType: value })}
            >
              <SelectTrigger id="collectionType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TEXT">Text Only</SelectItem>
                <SelectItem value="VIDEO">Video Only</SelectItem>
                <SelectItem value="BOTH">Text & Video</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Collect Star Ratings</Label>
              <p className="text-sm text-muted-foreground">
                Ask customers to rate their experience
              </p>
            </div>
            <Switch
              checked={formData.collectStarRating}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, collectStarRating: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-Approve Testimonials</Label>
              <p className="text-sm text-muted-foreground">
                Automatically approve new submissions
              </p>
            </div>
            <Switch
              checked={formData.autoApprove}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, autoApprove: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Spam Protection</Label>
              <p className="text-sm text-muted-foreground">
                Enable basic spam filtering
              </p>
            </div>
            <Switch
              checked={formData.enableSpamProtection}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, enableSpamProtection: checked })
              }
            />
          </div>

          {(formData.collectionType === "VIDEO" || formData.collectionType === "BOTH") && (
            <div className="space-y-2">
              <Label htmlFor="videoDurationLimit">Video Duration Limit (seconds)</Label>
              <Input
                id="videoDurationLimit"
                type="number"
                value={formData.videoDurationLimit}
                onChange={(e) =>
                  setFormData({ ...formData, videoDurationLimit: parseInt(e.target.value) || 120 })
                }
                min={30}
                max={300}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Settings"
          )}
        </Button>
      </div>
    </form>
  );
}
