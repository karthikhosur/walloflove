import { NextRequest, NextResponse } from "next/server";

// Helper function to extract Twitter/X username and parse tweet
function parseTwitterUrl(url: string) {
  // For MVP, we'll return a mock response since we'd need Twitter API for real parsing
  // In production, you'd integrate with Twitter API or a scraping service
  const match = url.match(/twitter\.com\/(\w+)\/status\/(\d+)|x\.com\/(\w+)\/status\/(\d+)/i);
  if (!match) {
    throw new Error("Invalid Twitter/X URL");
  }

  return {
    platform: "twitter",
    username: match[1] || match[3],
    postId: match[2] || match[4],
  };
}

// Helper function to parse LinkedIn URL
function parseLinkedInUrl(url: string) {
  const match = url.match(/linkedin\.com\/posts\/([^?]+)/i);
  if (!match) {
    throw new Error("Invalid LinkedIn URL");
  }

  return {
    platform: "linkedin",
    postId: match[1],
  };
}

// Helper function to parse email content
function parseEmailContent(content: string) {
  // Simple email parsing - extract name, email, and message
  const emailMatch = content.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  const nameMatch = content.match(/From:\s*([^\n<]+)|([A-Z][a-z]+\s+[A-Z][a-z]+)/);

  // Try to extract the main message (skip headers and signatures)
  const lines = content.split('\n');
  const messageLines = lines.filter(line => {
    const lower = line.toLowerCase();
    return !lower.startsWith('from:') &&
           !lower.startsWith('to:') &&
           !lower.startsWith('subject:') &&
           !lower.startsWith('date:') &&
           !lower.includes('sent from') &&
           !lower.includes('unsubscribe') &&
           line.trim().length > 0;
  });

  return {
    email: emailMatch ? emailMatch[1] : null,
    name: nameMatch ? (nameMatch[1] || nameMatch[2]).trim() : null,
    content: messageLines.join(' ').trim(),
  };
}

export async function POST(request: NextRequest) {
  try {
    const { source, url, content } = await request.json();

    let parsedTestimonial: any = {
      content: "",
      customerName: "",
      customerEmail: "",
      importSource: source,
    };

    switch (source.toUpperCase()) {
      case "TWITTER": {
        const parsed = parseTwitterUrl(url);
        // In production, fetch from Twitter API here
        // For MVP, we'll guide users to manually copy the content
        parsedTestimonial = {
          content: "Please manually copy the tweet content and use manual import for now. Twitter API integration requires authentication.",
          customerName: `@${parsed.username}`,
          customerEmail: `${parsed.username}@twitter.placeholder.com`,
          importSource: "TWITTER",
          importUrl: url,
          importMetadata: { postId: parsed.postId, username: parsed.username },
        };
        break;
      }

      case "LINKEDIN": {
        const parsed = parseLinkedInUrl(url);
        // In production, fetch from LinkedIn API here
        parsedTestimonial = {
          content: "Please manually copy the LinkedIn post content and use manual import for now. LinkedIn API integration requires authentication.",
          customerName: "LinkedIn User",
          customerEmail: "linkedin@placeholder.com",
          importSource: "LINKEDIN",
          importUrl: url,
          importMetadata: { postId: parsed.postId },
        };
        break;
      }

      case "FACEBOOK": {
        parsedTestimonial = {
          content: "Please manually copy the Facebook post content and use manual import for now. Facebook API integration requires authentication.",
          customerName: "Facebook User",
          customerEmail: "facebook@placeholder.com",
          importSource: "FACEBOOK",
          importUrl: url,
        };
        break;
      }

      case "INSTAGRAM": {
        parsedTestimonial = {
          content: "Please manually copy the Instagram post content and use manual import for now. Instagram API integration requires authentication.",
          customerName: "Instagram User",
          customerEmail: "instagram@placeholder.com",
          importSource: "INSTAGRAM",
          importUrl: url,
        };
        break;
      }

      case "EMAIL": {
        const parsed = parseEmailContent(content);
        parsedTestimonial = {
          content: parsed.content || content.trim(),
          customerName: parsed.name || "Email Sender",
          customerEmail: parsed.email || "no-email@provided.com",
          importSource: "EMAIL",
          importMetadata: { rawContent: content },
        };
        break;
      }

      default:
        throw new Error("Unsupported import source");
    }

    return NextResponse.json({
      success: true,
      testimonial: parsedTestimonial,
    });
  } catch (error: any) {
    console.error("Error parsing content:", error);
    return NextResponse.json(
      { error: error.message || "Failed to parse content" },
      { status: 400 }
    );
  }
}
