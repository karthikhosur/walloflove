"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  MessageSquare,
  Share2,
  FileEdit,
  LayoutGrid,
  BarChart3,
  Settings
} from "lucide-react";

interface SpaceNavigationProps {
  slug: string;
}

export function SpaceNavigation({ slug }: SpaceNavigationProps) {
  const pathname = usePathname();

  const tabs = [
    {
      name: "Testimonials",
      href: `/dashboard/spaces/${slug}`,
      icon: MessageSquare,
      exact: true,
    },
    {
      name: "Collect",
      href: `/dashboard/spaces/${slug}/collect`,
      icon: Share2,
    },
    {
      name: "Form",
      href: `/dashboard/spaces/${slug}/form`,
      icon: FileEdit,
    },
    {
      name: "Wall of Love",
      href: `/dashboard/spaces/${slug}/wall`,
      icon: LayoutGrid,
    },
    {
      name: "Analytics",
      href: `/dashboard/spaces/${slug}/analytics`,
      icon: BarChart3,
    },
    {
      name: "Settings",
      href: `/dashboard/spaces/${slug}/settings`,
      icon: Settings,
    },
  ];

  return (
    <div className="border-b">
      <nav className="flex gap-4" aria-label="Space navigation">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={cn(
                "flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 transition-colors",
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted"
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
