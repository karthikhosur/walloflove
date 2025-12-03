"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Star, LayoutDashboard, Settings, CreditCard, LogOut, User } from "lucide-react";
import { signOut } from "next-auth/react";
import { Session } from "next-auth";

interface HeaderProps {
  variant?: "default" | "dashboard";
  session?: Session | null;
}

export function Header({ variant = "default", session }: HeaderProps) {
  const pathname = usePathname();

  const isPublicPage = pathname?.startsWith("/auth") || pathname === "/";
  const isDashboard = variant === "dashboard" || pathname?.startsWith("/dashboard");

  return (
    <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href={session ? "/dashboard" : "/"} className="flex items-center gap-2 hover:opacity-70 transition-opacity">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Star className="w-4 h-4 text-primary-foreground fill-current" />
            </div>
            <span className="text-lg font-bold">
              Wall of Love
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-3">
            {session ? (
              <>
                {/* Dashboard Navigation */}
                {isDashboard && (
                  <div className="hidden md:flex items-center gap-1 mr-4">
                    <Link href="/dashboard">
                      <Button
                        variant={pathname === "/dashboard" ? "default" : "ghost"}
                        size="sm"
                        className="rounded-lg transition-all"
                      >
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        Dashboard
                      </Button>
                    </Link>
                    <Link href="/dashboard/testimonials">
                      <Button
                        variant={pathname?.startsWith("/dashboard/testimonials") ? "default" : "ghost"}
                        size="sm"
                        className="rounded-lg transition-all"
                      >
                        Testimonials
                      </Button>
                    </Link>
                    <Link href="/dashboard/analytics">
                      <Button
                        variant={pathname?.startsWith("/dashboard/analytics") ? "default" : "ghost"}
                        size="sm"
                        className="rounded-lg transition-all"
                      >
                        Analytics
                      </Button>
                    </Link>
                  </div>
                )}

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={session.user?.image || ""} alt={session.user?.name || ""} />
                        <AvatarFallback className="bg-primary/10">
                          {session.user?.name?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{session.user?.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {session.user?.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="cursor-pointer">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/spaces/new" className="cursor-pointer">
                        <Star className="mr-2 h-4 w-4" />
                        <span>Create Space</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/credits" className="cursor-pointer">
                        <CreditCard className="mr-2 h-4 w-4" />
                        <span>Credits</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/settings" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="cursor-pointer text-red-600 focus:text-red-600"
                      onClick={() => signOut({ callbackUrl: "/" })}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                {/* Public Navigation */}
                <Link href="/auth/signin">
                  <Button variant="ghost" className="rounded-lg transition-all">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button className="rounded-lg shadow-sm transition-all hover:shadow-md">
                    Start Free
                  </Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
