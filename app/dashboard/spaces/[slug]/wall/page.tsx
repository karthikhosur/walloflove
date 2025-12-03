import { redirect } from "next/navigation";

interface WallPageProps {
  params: Promise<{ slug: string }>;
}

export default async function WallPage({ params }: WallPageProps) {
  const { slug } = await params;
  // Redirect to the existing wall-builder page
  redirect(`/dashboard/spaces/${slug}/wall-builder`);
}
