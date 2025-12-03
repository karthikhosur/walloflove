import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { SpaceSettingsForm } from "@/components/space-settings-form";

interface SettingsPageProps {
  params: Promise<{ slug: string }>;
}

export default async function SettingsPage({ params }: SettingsPageProps) {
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
        <h2 className="text-2xl font-bold tracking-tight">Space Settings</h2>
        <p className="text-muted-foreground">
          Configure how your space collects and displays testimonials
        </p>
      </div>

      <SpaceSettingsForm space={space} />
    </div>
  );
}
