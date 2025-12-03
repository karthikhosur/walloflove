import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { SpaceNavigation } from "../../../../components/space-navigation";

interface SpaceLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function SpaceLayout({ children, params }: SpaceLayoutProps) {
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
    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
      status: true,
    },
  });

  if (!space) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Space Header */}
      <div className="flex items-center gap-4">
        {space.logo ? (
          <img
            src={space.logo}
            alt={space.name}
            className="w-16 h-16 rounded-lg object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="text-2xl font-semibold">
              {space.name.charAt(0)}
            </span>
          </div>
        )}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{space.name}</h1>
          <p className="text-muted-foreground">/{space.slug}</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <SpaceNavigation slug={slug} />

      {/* Page Content */}
      <div>{children}</div>
    </div>
  );
}
