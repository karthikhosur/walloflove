import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardShareButton } from "@/components/dashboard-share-button";
import { DashboardImportButton } from "@/components/dashboard-import-button";
import { InviteByEmailForm } from "@/components/invite-by-email-form";
import { Share2, Upload, Mail, QrCode, Link as LinkIcon } from "lucide-react";

interface CollectPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CollectPage({ params }: CollectPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const { slug } = await params;

  const space = await prisma.space.findFirst({
    where: {
      slug: slug,
      userId: session.user.id,
    },
  });

  if (!space) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Collect Testimonials</h2>
        <p className="text-muted-foreground">
          Choose how you want to collect testimonials from your customers
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Share Links */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Share2 className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle>Share Links</CardTitle>
                <CardDescription>Share via link, QR code, or embed</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Generate unique tracked links to share with your customers across different channels.
            </p>
            <DashboardShareButton
              spaceSlug={space.slug}
              spaceName={space.name}
              variant="default"
              className="w-full"
            />
            <div className="pt-4 border-t space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <LinkIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Direct link sharing</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <QrCode className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">QR code for offline</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Share2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Social media posts</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invite by Email */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Mail className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle>Invite by Email</CardTitle>
                <CardDescription>Send personalized email invitations</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Send personalized email invitations to specific customers with custom messages.
            </p>
            <InviteByEmailForm spaceSlug={space.slug} />
          </CardContent>
        </Card>

        {/* Import Testimonials */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Upload className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <CardTitle>Import Testimonials</CardTitle>
                <CardDescription>Import from social media or manually</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Import existing testimonials from Twitter, LinkedIn, emails, or enter them manually.
            </p>
            <DashboardImportButton
              spaceId={space.id}
              spaceName={space.name}
              variant="default"
            />
            <div className="pt-4 border-t space-y-2 text-sm text-muted-foreground">
              <p>• Import from Twitter/LinkedIn</p>
              <p>• Parse email testimonials</p>
              <p>• Manual entry with full details</p>
            </div>
          </CardContent>
        </Card>

        {/* Form Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Form Settings</CardTitle>
            <CardDescription>Customize your testimonial collection form</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b">
                <div>
                  <p className="font-medium">Collection Type</p>
                  <p className="text-sm text-muted-foreground">
                    {space.collectionType === "BOTH"
                      ? "Text & Video"
                      : space.collectionType === "VIDEO"
                      ? "Video Only"
                      : "Text Only"}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <div>
                  <p className="font-medium">Auto-Approve</p>
                  <p className="text-sm text-muted-foreground">
                    {space.autoApprove ? "Enabled" : "Disabled"}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <div>
                  <p className="font-medium">Star Rating</p>
                  <p className="text-sm text-muted-foreground">
                    {space.collectStarRating ? "Enabled" : "Disabled"}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium">Spam Protection</p>
                  <p className="text-sm text-muted-foreground">
                    {space.enableSpamProtection ? "Enabled" : "Disabled"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
