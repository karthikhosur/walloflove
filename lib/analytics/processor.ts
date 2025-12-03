import { startOfDay, endOfDay, subDays, format, eachDayOfInterval } from "date-fns";

export interface AnalyticsData {
  date: string;
  submissions: number;
  approvals: number;
  rejections: number;
  videoSubmissions: number;
  textSubmissions: number;
  averageRating: number;
}

export interface AnalyticsSummary {
  totalTestimonials: number;
  totalApproved: number;
  totalPending: number;
  totalRejected: number;
  totalVideo: number;
  totalText: number;
  averageRating: number;
  conversionRate: number;
  trend: {
    testimonials: number;
    approvals: number;
  };
}

export function processTimeSeriesData(
  analytics: any[],
  days: number = 30
): AnalyticsData[] {
  const endDate = new Date();
  const startDate = subDays(endDate, days - 1);

  const dateRange = eachDayOfInterval({ start: startDate, end: endDate });

  const dataMap = new Map<string, AnalyticsData>();

  // Initialize all dates with zero values
  dateRange.forEach((date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    dataMap.set(dateStr, {
      date: format(date, "MMM dd"),
      submissions: 0,
      approvals: 0,
      rejections: 0,
      videoSubmissions: 0,
      textSubmissions: 0,
      averageRating: 0,
    });
  });

  // Populate with actual data
  analytics.forEach((item) => {
    const dateStr = format(new Date(item.date), "yyyy-MM-dd");
    if (dataMap.has(dateStr)) {
      const data = dataMap.get(dateStr)!;
      data.submissions = item.submissions || 0;
      data.approvals = item.approvals || 0;
      data.rejections = item.rejections || 0;
      data.videoSubmissions = item.videoSubmissions || 0;
      data.textSubmissions = item.textSubmissions || 0;
      data.averageRating = item.averageRating || 0;
    }
  });

  return Array.from(dataMap.values());
}

export function calculateSummary(
  testimonials: any[],
  previousPeriodTestimonials: any[]
): AnalyticsSummary {
  const total = testimonials.length;
  const approved = testimonials.filter((t) => t.status === "APPROVED").length;
  const pending = testimonials.filter((t) => t.status === "PENDING").length;
  const rejected = testimonials.filter(
    (t) => t.status === "REJECTED" || t.status === "SPAM"
  ).length;
  const video = testimonials.filter((t) => t.type === "VIDEO").length;
  const text = testimonials.filter((t) => t.type === "TEXT").length;

  const ratingsSum = testimonials
    .filter((t) => t.rating !== null)
    .reduce((sum, t) => sum + (t.rating || 0), 0);
  const ratingsCount = testimonials.filter((t) => t.rating !== null).length;
  const averageRating = ratingsCount > 0 ? ratingsSum / ratingsCount : 0;

  // Calculate conversion rate (approved / total)
  const conversionRate = total > 0 ? (approved / total) * 100 : 0;

  // Calculate trends
  const previousTotal = previousPeriodTestimonials.length;
  const previousApproved = previousPeriodTestimonials.filter(
    (t) => t.status === "APPROVED"
  ).length;

  const testimonialsTrend =
    previousTotal > 0 ? ((total - previousTotal) / previousTotal) * 100 : 0;
  const approvalsTrend =
    previousApproved > 0
      ? ((approved - previousApproved) / previousApproved) * 100
      : 0;

  return {
    totalTestimonials: total,
    totalApproved: approved,
    totalPending: pending,
    totalRejected: rejected,
    totalVideo: video,
    totalText: text,
    averageRating: parseFloat(averageRating.toFixed(2)),
    conversionRate: parseFloat(conversionRate.toFixed(2)),
    trend: {
      testimonials: parseFloat(testimonialsTrend.toFixed(2)),
      approvals: parseFloat(approvalsTrend.toFixed(2)),
    },
  };
}

export function calculateTypeDistribution(testimonials: any[]) {
  const total = testimonials.length;
  const video = testimonials.filter((t) => t.type === "VIDEO").length;
  const text = testimonials.filter((t) => t.type === "TEXT").length;

  return [
    {
      name: "Video",
      value: video,
      percentage: total > 0 ? parseFloat(((video / total) * 100).toFixed(1)) : 0,
    },
    {
      name: "Text",
      value: text,
      percentage: total > 0 ? parseFloat(((text / total) * 100).toFixed(1)) : 0,
    },
  ];
}

export function calculateStatusDistribution(testimonials: any[]) {
  const total = testimonials.length;
  const approved = testimonials.filter((t) => t.status === "APPROVED").length;
  const pending = testimonials.filter((t) => t.status === "PENDING").length;
  const rejected = testimonials.filter((t) => t.status === "REJECTED").length;
  const spam = testimonials.filter((t) => t.status === "SPAM").length;

  return [
    {
      name: "Approved",
      value: approved,
      percentage: total > 0 ? parseFloat(((approved / total) * 100).toFixed(1)) : 0,
      color: "#10b981",
    },
    {
      name: "Pending",
      value: pending,
      percentage: total > 0 ? parseFloat(((pending / total) * 100).toFixed(1)) : 0,
      color: "#f59e0b",
    },
    {
      name: "Rejected",
      value: rejected,
      percentage: total > 0 ? parseFloat(((rejected / total) * 100).toFixed(1)) : 0,
      color: "#ef4444",
    },
    {
      name: "Spam",
      value: spam,
      percentage: total > 0 ? parseFloat(((spam / total) * 100).toFixed(1)) : 0,
      color: "#6b7280",
    },
  ].filter((item) => item.value > 0);
}

export function calculateRatingDistribution(testimonials: any[]) {
  const withRatings = testimonials.filter((t) => t.rating !== null);
  const total = withRatings.length;

  const distribution = [5, 4, 3, 2, 1].map((rating) => {
    const count = withRatings.filter((t) => t.rating === rating).length;
    return {
      rating,
      count,
      percentage: total > 0 ? parseFloat(((count / total) * 100).toFixed(1)) : 0,
    };
  });

  return distribution;
}

export function exportToCSV(testimonials: any[], filename: string = "testimonials") {
  const headers = [
    "ID",
    "Type",
    "Status",
    "Customer Name",
    "Customer Email",
    "Rating",
    "Content",
    "Created At",
    "Approved At",
  ];

  const rows = testimonials.map((t) => [
    t.id,
    t.type,
    t.status,
    t.customerName,
    t.customerEmail,
    t.rating || "",
    `"${t.content.replace(/"/g, '""')}"`,
    new Date(t.createdAt).toISOString(),
    t.approvedAt ? new Date(t.approvedAt).toISOString() : "",
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  return csvContent;
}

export function exportToJSON(testimonials: any[]) {
  return JSON.stringify(testimonials, null, 2);
}
