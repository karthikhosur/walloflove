"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Coins, AlertCircle, TrendingUp } from "lucide-react";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";

interface CreditBalanceWidgetProps {
  variant?: "header" | "card";
}

export function CreditBalanceWidget({ variant = "header" }: CreditBalanceWidgetProps) {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalance();
    // Refresh balance every 30 seconds
    const interval = setInterval(fetchBalance, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchBalance = async () => {
    try {
      const response = await fetch("/api/credits/balance");
      if (response.ok) {
        const data = await response.json();
        setBalance(data.balance);
      }
    } catch (error) {
      console.error("Error fetching balance:", error);
    } finally {
      setLoading(false);
    }
  };

  const getBalanceStatus = () => {
    if (balance === null) return "normal";
    if (balance === 0) return "empty";
    if (balance <= 3) return "critical";
    if (balance <= 10) return "low";
    return "normal";
  };

  const status = getBalanceStatus();

  if (loading) {
    return null;
  }

  if (variant === "header") {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Link href="/dashboard/credits">
              <Button
                variant="outline"
                className={`relative ${
                  status === "critical" || status === "empty"
                    ? "border-red-300 hover:border-red-400"
                    : status === "low"
                    ? "border-yellow-300 hover:border-yellow-400"
                    : ""
                }`}
              >
                <Coins className="w-4 h-4 mr-2" />
                <span className="font-semibold">{balance}</span>
                {status === "critical" || status === "empty" ? (
                  <AlertCircle className="w-4 h-4 ml-2 text-red-600" />
                ) : null}
              </Button>
            </Link>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-1">
              <p className="font-semibold">Video Credits</p>
              <p className="text-sm text-muted-foreground">
                {balance === 0
                  ? "No credits remaining. Purchase more to approve videos."
                  : balance === 1
                  ? "1 video approval remaining"
                  : `${balance} video approvals remaining`}
              </p>
              {status !== "normal" && status !== "empty" && (
                <p className="text-xs text-yellow-600 font-medium">
                  Low balance - consider purchasing more
                </p>
              )}
              <p className="text-xs text-muted-foreground">Click to purchase</p>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  // Card variant
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`p-3 rounded-full ${
                status === "critical" || status === "empty"
                  ? "bg-red-100"
                  : status === "low"
                  ? "bg-yellow-100"
                  : "bg-blue-100"
              }`}
            >
              <Coins
                className={`w-6 h-6 ${
                  status === "critical" || status === "empty"
                    ? "text-red-600"
                    : status === "low"
                    ? "text-yellow-600"
                    : "text-blue-600"
                }`}
              />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Video Credits</p>
              <p className="text-2xl font-bold">{balance}</p>
            </div>
          </div>

          {(status === "critical" || status === "empty" || status === "low") && (
            <div className="flex flex-col items-end gap-2">
              <Badge
                variant={status === "critical" || status === "empty" ? "destructive" : "outline"}
                className={
                  status === "low" ? "border-yellow-400 text-yellow-700 bg-yellow-50" : ""
                }
              >
                {status === "empty"
                  ? "Empty"
                  : status === "critical"
                  ? "Critical"
                  : "Low Balance"}
              </Badge>
              <Link href="/dashboard/credits">
                <Button size="sm" variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Buy Credits
                </Button>
              </Link>
            </div>
          )}

          {status === "normal" && (
            <Link href="/dashboard/credits">
              <Button size="sm" variant="outline">
                <TrendingUp className="w-4 h-4 mr-2" />
                Buy More
              </Button>
            </Link>
          )}
        </div>

        {balance !== null && balance < 10 && (
          <div
            className={`mt-4 p-3 rounded-md flex items-start gap-2 ${
              status === "critical" || status === "empty"
                ? "bg-red-50 border border-red-200"
                : "bg-yellow-50 border border-yellow-200"
            }`}
          >
            <AlertCircle
              className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                status === "critical" || status === "empty" ? "text-red-600" : "text-yellow-600"
              }`}
            />
            <p
              className={`text-sm ${
                status === "critical" || status === "empty" ? "text-red-800" : "text-yellow-800"
              }`}
            >
              {balance === 0
                ? "You have no video credits. Purchase credits to approve video testimonials."
                : balance === 1
                ? "You have only 1 video credit remaining. Purchase more to continue approving videos."
                : `You have ${balance} video credits remaining. Consider purchasing more to continue approving video testimonials.`}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
