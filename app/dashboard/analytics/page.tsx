"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TimeSeriesChart,
  TypeDistributionChart,
  StatusDistributionChart,
  RatingDistributionChart,
  VideoVsTextChart,
} from "@/components/analytics/Charts";
import {
  processTimeSeriesData,
  calculateSummary,
  calculateTypeDistribution,
  calculateStatusDistribution,
  calculateRatingDistribution,
  exportToCSV,
  exportToJSON,
} from "@/lib/analytics/processor";
import { TrendingUp, TrendingDown, Download, FileText, Video, Star, CheckCircle, Clock } from "lucide-react";
import Link from "next/link";

export default function AnalyticsPage() {
  const [spaces, setSpaces] = useState<any[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<string>("all");
  const [period, setPeriod] = useState<number>(30);
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  useEffect(() => {
    fetchSpaces();
  }, []);

  useEffect(() => {
    if (spaces.length > 0) {
      fetchAnalytics();
    }
  }, [selectedSpace, period, spaces]);

  const fetchSpaces = async () => {
    try {
      const response = await fetch("/api/spaces");
      const data = await response.json();
      setSpaces(data);
      if (data.length > 0 && selectedSpace === "all") {
        // Keep "all" selected by default
      }
    } catch (error) {
      console.error("Error fetching spaces:", error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      if (selectedSpace === "all") {
        // Fetch analytics for all spaces
        const allData = await Promise.all(
          spaces.map((space) =>
            fetch(`/api/spaces/${space.id}/analytics?days=${period}`)
              .then((res) => res.json())
          )
        );

        // Combine data from all spaces
        const combinedTestimonials = allData.flatMap((d) => d.testimonials || []);
        const combinedPrevious = allData.flatMap((d) => d.previousPeriodTestimonials || []);

        setAnalyticsData({
          testimonials: combinedTestimonials,
          previousPeriodTestimonials: combinedPrevious,
        });
      } else {
        // Fetch analytics for specific space
        const response = await fetch(`/api/spaces/${selectedSpace}/analytics?days=${period}`);
        const data = await response.json();
        setAnalyticsData(data);
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (format: "csv" | "json") => {
    if (!analyticsData?.testimonials) return;

    const filename = `analytics-${selectedSpace}-${Date.now()}`;
    let content: string;
    let mimeType: string;

    if (format === "csv") {
      content = exportToCSV(analyticsData.testimonials, filename);
      mimeType = "text/csv";
    } else {
      content = exportToJSON(analyticsData.testimonials);
      mimeType = "application/json";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return null;
  }

  const summary = calculateSummary(
    analyticsData.testimonials || [],
    analyticsData.previousPeriodTestimonials || []
  );

  const timeSeriesData = processTimeSeriesData(
    analyticsData.spaceAnalytics || [],
    period
  );

  const typeDistribution = calculateTypeDistribution(analyticsData.testimonials || []);
  const statusDistribution = calculateStatusDistribution(analyticsData.testimonials || []);
  const ratingDistribution = calculateRatingDistribution(analyticsData.testimonials || []);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Analytics & Insights</h1>
            <p className="text-muted-foreground">
              Track performance and gain insights into your testimonials
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Select value={period.toString()} onValueChange={(v) => setPeriod(parseInt(v))}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="180">Last 6 months</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedSpace} onValueChange={setSelectedSpace}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Spaces</SelectItem>
                {spaces.map((space) => (
                  <SelectItem key={space.id} value={space.id}>
                    {space.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={() => handleExport("csv")}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => handleExport("json")}>
              <Download className="w-4 h-4 mr-2" />
              Export JSON
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Testimonials</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalTestimonials}</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              {summary.trend.testimonials >= 0 ? (
                <TrendingUp className="w-3 h-3 text-green-600 mr-1" />
              ) : (
                <TrendingDown className="w-3 h-3 text-red-600 mr-1" />
              )}
              <span className={summary.trend.testimonials >= 0 ? "text-green-600" : "text-red-600"}>
                {Math.abs(summary.trend.testimonials).toFixed(1)}%
              </span>
              <span className="ml-1">from previous period</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalApproved}</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              {summary.trend.approvals >= 0 ? (
                <TrendingUp className="w-3 h-3 text-green-600 mr-1" />
              ) : (
                <TrendingDown className="w-3 h-3 text-red-600 mr-1" />
              )}
              <span className={summary.trend.approvals >= 0 ? "text-green-600" : "text-red-600"}>
                {Math.abs(summary.trend.approvals).toFixed(1)}%
              </span>
              <span className="ml-1">from previous period</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalPending}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting your review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.averageRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Out of 5.0 stars
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="ratings">Ratings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <TimeSeriesChart
            data={timeSeriesData}
            title="Submissions & Approvals Over Time"
            description="Track how your testimonial collection is performing"
          />

          <VideoVsTextChart
            data={timeSeriesData}
            title="Video vs Text Testimonials"
          />
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TypeDistributionChart
              data={typeDistribution}
              title="Type Distribution"
            />

            <StatusDistributionChart
              data={statusDistribution}
              title="Status Distribution"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Conversion Rate</CardTitle>
              <CardDescription>
                Percentage of testimonials that get approved
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-green-600">
                {summary.conversionRate.toFixed(1)}%
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {summary.totalApproved} approved out of {summary.totalTestimonials} total submissions
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ratings" className="space-y-4">
          <RatingDistributionChart
            data={ratingDistribution}
            title="Rating Distribution"
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Video Testimonials</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-purple-600">
                  {summary.totalVideo}
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {summary.totalTestimonials > 0
                    ? ((summary.totalVideo / summary.totalTestimonials) * 100).toFixed(1)
                    : 0}% of total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Text Testimonials</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-blue-600">
                  {summary.totalText}
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {summary.totalTestimonials > 0
                    ? ((summary.totalText / summary.totalTestimonials) * 100).toFixed(1)
                    : 0}% of total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rejected</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-red-600">
                  {summary.totalRejected}
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {summary.totalTestimonials > 0
                    ? ((summary.totalRejected / summary.totalTestimonials) * 100).toFixed(1)
                    : 0}% of total
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
