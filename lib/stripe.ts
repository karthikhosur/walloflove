import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not set in environment variables");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-11-20.acacia",
  typescript: true,
});

// Credit package pricing
export const CREDIT_PACKAGES = [
  {
    id: "starter",
    name: "Starter Pack",
    credits: 10,
    price: 9.99,
    priceId: process.env.STRIPE_PRICE_STARTER,
    popular: false,
  },
  {
    id: "professional",
    name: "Professional Pack",
    credits: 50,
    price: 39.99,
    priceId: process.env.STRIPE_PRICE_PROFESSIONAL,
    popular: true,
    savings: 20,
  },
  {
    id: "enterprise",
    name: "Enterprise Pack",
    credits: 150,
    price: 99.99,
    priceId: process.env.STRIPE_PRICE_ENTERPRISE,
    popular: false,
    savings: 33,
  },
  {
    id: "unlimited",
    name: "Unlimited Pack",
    credits: 500,
    price: 299.99,
    priceId: process.env.STRIPE_PRICE_UNLIMITED,
    popular: false,
    savings: 40,
  },
];

// Cost per video testimonial approval
export const VIDEO_CREDIT_COST = 1;
