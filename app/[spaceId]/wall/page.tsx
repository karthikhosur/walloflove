"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Sparkles, ChevronLeft, ChevronRight, Grid3x3, LayoutList } from "lucide-react";

interface Space {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  headerTitle: string | null;
  customMessage: string | null;
  wallOfLove?: {
    title: string;
    theme: string;
  };
}

interface Testimonial {
  id: string;
  content: string;
  rating: number | null;
  customerName: string;
  customerEmail: string;
  customerPhoto: string | null;
  customerTitle: string | null;
  customerCompany: string | null;
  createdAt: string;
}

const TestimonialCard = ({ testimonial, index }: { testimonial: Testimonial; index: number }) => {
  const initials = testimonial.customerName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
      className="h-full"
    >
      <Card className="h-full border-2 hover:border-primary/50 transition-all hover:shadow-2xl bg-gradient-to-br from-white to-gray-50/50">
        <CardContent className="p-6 flex flex-col h-full">
          {/* Rating */}
          {testimonial.rating && (
            <div className="flex gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 + i * 0.05, type: "spring" }}
                >
                  <Star
                    className={`w-5 h-5 ${
                      i < testimonial.rating!
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </motion.div>
              ))}
            </div>
          )}

          {/* Content */}
          <blockquote className="text-gray-700 mb-6 leading-relaxed flex-grow relative">
            <span className="text-4xl text-primary/20 absolute -top-2 -left-1">"</span>
            <p className="relative z-10 pl-6">{testimonial.content}</p>
            <span className="text-4xl text-primary/20 absolute -bottom-6 right-0">"</span>
          </blockquote>

          {/* Customer Info */}
          <div className="flex items-center gap-3 mt-auto pt-4 border-t">
            <Avatar className="ring-2 ring-primary/10">
              <AvatarImage src={testimonial.customerPhoto || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-primary/20 to-purple-500/20 font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-gray-900">{testimonial.customerName}</p>
              {(testimonial.customerTitle || testimonial.customerCompany) && (
                <p className="text-sm text-muted-foreground">
                  {testimonial.customerTitle}
                  {testimonial.customerTitle && testimonial.customerCompany && " at "}
                  {testimonial.customerCompany}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function WallOfLove() {
  const params = useParams();
  const slug = params.spaceId as string; // This is actually a slug, not an ID

  const [space, setSpace] = useState<Space | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [wallConfig, setWallConfig] = useState({
    title: "Wall of Love",
    theme: "LIGHT",
  });
  const [viewMode, setViewMode] = useState<"grid" | "carousel">("grid");
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // First, fetch the space by slug using public endpoint (no auth required)
        const spaceResponse = await fetch(`/api/public/spaces/${slug}`);
        if (!spaceResponse.ok) {
          console.error("Failed to fetch space");
          return;
        }

        const spaceData = await spaceResponse.json();
        setSpace(spaceData);

        // Now fetch testimonials using the real space ID
        const response = await fetch(`/api/spaces/${spaceData.id}/wall`);
        if (response.ok) {
          const data = await response.json();
          setTestimonials(data.testimonials || []);
          if (data.config) {
            setWallConfig(data.config);
          }
        }
      } catch (error) {
        console.error("Error fetching testimonials:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full mx-auto"
          />
          <p className="mt-6 text-lg text-muted-foreground">Loading testimonials...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-40 shadow-sm"
      >
        <div className="container mx-auto px-4 py-8 text-center">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Badge variant="secondary" className="mb-4 px-4 py-1.5">
              <Sparkles className="w-3 h-3 mr-2 inline" />
              Customer Testimonials
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-3 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent">
              {wallConfig.title}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See what our customers are saying about us
            </p>
          </motion.div>
        </div>
      </motion.header>

      {/* Testimonials Section */}
      <section className="container mx-auto px-4 py-12">
        {testimonials.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Star className="w-12 h-12 text-primary" />
            </div>
            <h3 className="text-2xl font-semibold mb-2">No testimonials yet</h3>
            <p className="text-lg text-muted-foreground">
              Be the first to share your experience!
            </p>
          </motion.div>
        ) : (
          <>
            {/* Stats and View Toggle */}
            <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Badge variant="secondary" className="text-lg py-2 px-6">
                  <Star className="w-4 h-4 mr-2 inline fill-yellow-400 text-yellow-400" />
                  {testimonials.length} happy customer
                  {testimonials.length !== 1 ? "s" : ""}
                </Badge>
              </motion.div>

              {testimonials.length > 3 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex gap-2 bg-white rounded-lg p-1 border shadow-sm"
                >
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="gap-2"
                  >
                    <Grid3x3 className="w-4 h-4" />
                    Grid
                  </Button>
                  <Button
                    variant={viewMode === "carousel" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("carousel")}
                    className="gap-2"
                  >
                    <LayoutList className="w-4 h-4" />
                    Carousel
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Grid View */}
            {viewMode === "grid" && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                {testimonials.map((testimonial, index) => (
                  <TestimonialCard
                    key={testimonial.id}
                    testimonial={testimonial}
                    index={index}
                  />
                ))}
              </div>
            )}

            {/* Carousel View */}
            {viewMode === "carousel" && (
              <div className="max-w-4xl mx-auto">
                <div className="relative">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide}
                      initial={{ opacity: 0, x: 100 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ duration: 0.3 }}
                    >
                      <TestimonialCard
                        testimonial={testimonials[currentSlide]}
                        index={0}
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Navigation Buttons */}
                  <div className="flex items-center justify-center gap-4 mt-8">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={prevSlide}
                      className="w-12 h-12 rounded-full shadow-lg hover:shadow-xl transition-all"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </Button>

                    {/* Slide Indicators */}
                    <div className="flex gap-2">
                      {testimonials.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentSlide(index)}
                          className={`h-2 rounded-full transition-all ${
                            index === currentSlide
                              ? "w-8 bg-primary"
                              : "w-2 bg-gray-300 hover:bg-gray-400"
                          }`}
                        />
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={nextSlide}
                      className="w-12 h-12 rounded-full shadow-lg hover:shadow-xl transition-all"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </div>

                  {/* Counter */}
                  <div className="text-center mt-4 text-sm text-muted-foreground">
                    {currentSlide + 1} / {testimonials.length}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="border-t mt-20 bg-gradient-to-b from-white to-gray-50"
      >
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Star className="w-5 h-5 text-primary fill-primary" />
              <span className="font-semibold text-lg">Powered by Wall of Love</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Collect and display testimonials with ease
            </p>
          </div>
        </div>
      </motion.footer>
    </div>
  );
}
