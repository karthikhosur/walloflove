"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  MessageSquare,
  BarChart3,
  Star,
  Settings,
  CreditCard,
  Users,
  HelpCircle,
  Plus,
  Layers,
} from "lucide-react";

export function DashboardSidebar() {
  const pathname = usePathname();

  const navigation = [
    {
      name: "Home",
      href: "/dashboard",
      icon: LayoutDashboard,
      current: pathname === "/dashboard",
    },
    {
      name: "Spaces",
      href: "/dashboard/spaces",
      icon: Layers,
      current: pathname?.startsWith("/dashboard/spaces"),
    },
    {
      name: "Credits",
      href: "/dashboard/credits",
      icon: CreditCard,
      current: pathname?.startsWith("/dashboard/credits"),
    },
    {
      name: "Settings",
      href: "/dashboard/settings",
      icon: Settings,
      current: pathname?.startsWith("/dashboard/settings"),
    },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col w-64 border-r bg-white/50 backdrop-blur-sm">
      <div className="flex-1 flex flex-col min-h-0 pt-8">
        {/* Quick Create Button */}
        <div className="px-4 mb-6">
          <Link href="/dashboard/spaces/new">
            <Button className="w-full shadow-md" size="lg">
              <Plus className="w-4 h-4 mr-2" />
              New Space
            </Button>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                  item.current
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Help Section */}
        <div className="p-4 mt-auto">
          <div className="bg-gradient-to-br from-primary/5 to-purple-500/5 rounded-lg p-4 border">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">Need Help?</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Check out our documentation and guides
            </p>
            <Link href="/docs">
              <Button variant="outline" size="sm" className="w-full">
                View Docs
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
