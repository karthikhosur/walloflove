import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { QuestionBuilder } from "@/components/questions/QuestionBuilder";

interface FormPageProps {
  params: Promise<{ slug: string }>;
}

export default async function FormPage({ params }: FormPageProps) {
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
        <h2 className="text-2xl font-bold tracking-tight">Form Editor</h2>
        <p className="text-muted-foreground">
          Customize the questions shown on your testimonial collection form
        </p>
      </div>

      <QuestionBuilder spaceId={space.id} />
    </div>
  );
}
