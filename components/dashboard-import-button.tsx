"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ImportTestimonialDialog } from "@/components/import-testimonial-dialog";
import { Upload } from "lucide-react";

interface DashboardImportButtonProps {
  spaceId: string;
  spaceName: string;
  variant?: "default" | "outline" | "ghost" | "link" | "secondary";
  onImportSuccess?: () => void;
}

export function DashboardImportButton({
  spaceId,
  spaceName,
  variant = "outline",
  onImportSuccess,
}: DashboardImportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size="sm"
        onClick={() => setIsOpen(true)}
        className="gap-2"
      >
        <Upload className="h-4 w-4" />
        Import
      </Button>

      <ImportTestimonialDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        spaceId={spaceId}
        onImportSuccess={() => {
          setIsOpen(false);
          onImportSuccess?.();
          // Refresh the page to show new testimonial
          window.location.reload();
        }}
      />
    </>
  );
}
