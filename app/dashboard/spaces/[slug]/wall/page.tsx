import { redirect } from "next/navigation";

interface WallPageProps {
  params: { slug: string };
}

export default function WallPage({ params }: WallPageProps) {
  // Redirect to the existing wall-builder page
  redirect(`/dashboard/spaces/${params.slug}/wall-builder`);
}
