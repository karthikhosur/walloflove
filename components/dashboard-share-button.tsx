"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";
import { ShareTestimonialForm } from "./share-testimonial-form";

interface DashboardShareButtonProps {
  spaceSlug: string;
  spaceName: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function DashboardShareButton({
  spaceSlug,
  spaceName,
  variant = "outline",
  size = "sm",
  className = "",
}: DashboardShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setIsOpen(true)}
        className={`rounded-lg ${className}`}
      >
        <Share2 className="w-4 h-4 mr-2" />
        Share
      </Button>

      <ShareTestimonialForm
        spaceSlug={spaceSlug}
        spaceName={spaceName}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
