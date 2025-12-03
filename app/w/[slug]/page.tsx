import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const wallOfLove = await prisma.wallOfLove.findUnique({
    where: { publicPageSlug: slug },
  });

  if (!wallOfLove || !wallOfLove.publicPageEnabled) {
    return {
      title: "Wall of Love",
    };
  }

  return {
    title: wallOfLove.seoTitle || wallOfLove.title || "Wall of Love",
    description: wallOfLove.seoDescription || "See what our customers are saying",
  };
}

export default async function PublicWallPage({ params }: PageProps) {
  const { slug } = await params;

  // Find wall configuration by public slug
  const wallOfLove = await prisma.wallOfLove.findUnique({
    where: { publicPageSlug: slug },
    include: {
      space: true,
    },
  });

  if (!wallOfLove || !wallOfLove.publicPageEnabled) {
    notFound();
  }

  // Fetch testimonials with filters
  const where: any = {
    spaceId: wallOfLove.spaceId,
    status: "APPROVED",
    isArchived: false,
    permissionGiven: true,
  };

  if (wallOfLove.showOnlyFeatured) {
    where.isFeatured = true;
  }

  if (wallOfLove.showOnlyLiked) {
    where.isLiked = true;
  }

  if (wallOfLove.filterByTags.length > 0) {
    where.tags = {
      hasSome: wallOfLove.filterByTags,
    };
  }

  const testimonials = await prisma.testimonial.findMany({
    where,
    orderBy: [
      { isFeatured: "desc" },
      { rating: "desc" },
      { createdAt: "desc" },
    ],
    take: wallOfLove.maxTestimonials,
    select: {
      id: true,
      content: true,
      rating: true,
      customerName: true,
      customerPhoto: true,
      customerTitle: true,
      customerCompany: true,
      customerWebsite: true,
      isFeatured: true,
      createdAt: true,
    },
  });

  const getGridColumns = () => {
    switch (wallOfLove.columns) {
      case 1:
        return "grid-cols-1";
      case 2:
        return "grid-cols-1 md:grid-cols-2";
      case 3:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
      case 4:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
      default:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
    }
  };

  // Increment view count (in background, don't await)
  prisma.wallOfLove
    .update({
      where: { id: wallOfLove.id },
      data: { views: { increment: 1 } },
    })
    .catch(() => {});

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: wallOfLove.backgroundColor,
        color: wallOfLove.textColor,
      }}
    >
      {/* Header */}
      <header className="border-b" style={{ borderColor: `${wallOfLove.textColor}20` }}>
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{wallOfLove.title}</h1>
          {testimonials.length > 0 && (
            <div className="flex justify-center">
              <Badge
                variant="secondary"
                className="text-lg py-2 px-6"
                style={{
                  backgroundColor: `${wallOfLove.textColor}10`,
                  color: wallOfLove.textColor,
                }}
              >
                {testimonials.length} happy customer{testimonials.length !== 1 ? "s" : ""}
              </Badge>
            </div>
          )}
        </div>
      </header>

      {/* Testimonials Grid */}
      <section className="container mx-auto px-4 py-12">
        {testimonials.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-2xl opacity-60">
              No testimonials yet. Be the first to share your experience!
            </p>
          </div>
        ) : (
          <div className={`grid ${getGridColumns()} gap-6 max-w-7xl mx-auto`}>
            {testimonials.map((testimonial) => {
              const initials = testimonial.customerName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase();

              return (
                <Card
                  key={testimonial.id}
                  style={{
                    backgroundColor: wallOfLove.cardBackground,
                    borderRadius: `${wallOfLove.borderRadius}px`,
                  }}
                  className={`h-full transition-shadow hover:shadow-${wallOfLove.shadowDepth}`}
                >
                  <CardContent className="p-6">
                    {/* Featured Badge */}
                    {testimonial.isFeatured && (
                      <div className="mb-3">
                        <Badge
                          variant="outline"
                          className="text-xs"
                          style={{
                            borderColor: wallOfLove.starColor,
                            color: wallOfLove.starColor,
                          }}
                        >
                          <Star className="w-3 h-3 mr-1 fill-current" />
                          Featured
                        </Badge>
                      </div>
                    )}

                    {/* Rating */}
                    {wallOfLove.showRatings && testimonial.rating && (
                      <div className="flex gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4"
                            style={{
                              fill:
                                i < testimonial.rating
                                  ? wallOfLove.starColor
                                  : "transparent",
                              color:
                                i < testimonial.rating
                                  ? wallOfLove.starColor
                                  : `${wallOfLove.textColor}30`,
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Content */}
                    <p
                      className="mb-6 leading-relaxed"
                      style={{ color: wallOfLove.textColor }}
                    >
                      "{testimonial.content}"
                    </p>

                    {/* Customer Info */}
                    <div className="flex items-center gap-3">
                      {wallOfLove.showCompanyLogos && testimonial.customerPhoto && (
                        <Avatar>
                          <AvatarImage src={testimonial.customerPhoto} />
                          <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                      )}
                      <div>
                        <p className="font-semibold" style={{ color: wallOfLove.textColor }}>
                          {testimonial.customerName}
                        </p>
                        {(testimonial.customerTitle || testimonial.customerCompany) && (
                          <p
                            className="text-sm"
                            style={{ color: wallOfLove.textColor, opacity: 0.7 }}
                          >
                            {testimonial.customerTitle}
                            {testimonial.customerTitle && testimonial.customerCompany && " at "}
                            {testimonial.customerCompany}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Date */}
                    {wallOfLove.showDates && (
                      <p
                        className="text-xs mt-3"
                        style={{ color: wallOfLove.textColor, opacity: 0.5 }}
                      >
                        {new Date(testimonial.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t mt-20" style={{ borderColor: `${wallOfLove.textColor}20` }}>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm" style={{ opacity: 0.6 }}>
            <p>Powered by Wall of Love</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
