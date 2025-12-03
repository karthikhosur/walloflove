"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

interface SocialProofCounterProps {
  spaceId: string;
}

export function SocialProofCounter({ spaceId }: SocialProofCounterProps) {
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const response = await fetch(`/api/spaces/${spaceId}/testimonials/count`);
        if (response.ok) {
          const data = await response.json();
          setCount(data.count || 0);
        }
      } catch (error) {
        console.error("Error fetching testimonial count:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCount();
  }, [spaceId]);

  if (loading || count === 0) {
    return null;
  }

  return (
    <div className="flex items-center justify-center gap-2 p-4 bg-blue-50 rounded-lg border border-blue-100">
      <Users className="w-5 h-5 text-blue-600" />
      <p className="text-sm text-blue-800 font-medium">
        Join <span className="font-bold">{count}</span> {count === 1 ? "person" : "people"} who've already shared their experience
      </p>
    </div>
  );
}
