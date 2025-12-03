import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "No signature provided" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  // Handle the event
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        if (!session.metadata?.userId || !session.metadata?.credits) {
          console.error("Missing metadata in checkout session");
          break;
        }

        const userId = session.metadata.userId;
        const credits = parseInt(session.metadata.credits);
        const packageId = session.metadata.packageId;
        const amountPaid = (session.amount_total || 0) / 100; // Convert from cents

        // Add credits to user
        await prisma.user.update({
          where: { id: userId },
          data: {
            videoCredits: {
              increment: credits,
            },
          },
        });

        // Create credit transaction record
        await prisma.creditTransaction.create({
          data: {
            userId,
            amount: credits,
            type: "PURCHASE",
            description: `Purchased ${credits} credits (${packageId} package)`,
            stripePaymentId: session.payment_intent as string,
            price: amountPaid,
          },
        });

        // Create notification
        await prisma.notification.create({
          data: {
            userId,
            type: "SYSTEM",
            title: "Credits Added",
            message: `${credits} video credits have been added to your account.`,
            actionUrl: "/dashboard/credits",
          },
        });

        console.log(`Added ${credits} credits to user ${userId}`);
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        const paymentIntentId = charge.payment_intent as string;

        // Find the original transaction
        const transaction = await prisma.creditTransaction.findFirst({
          where: {
            stripePaymentId: paymentIntentId,
            type: "PURCHASE",
          },
        });

        if (transaction) {
          // Deduct the refunded credits
          await prisma.user.update({
            where: { id: transaction.userId },
            data: {
              videoCredits: {
                decrement: transaction.amount,
              },
            },
          });

          // Create refund transaction record
          await prisma.creditTransaction.create({
            data: {
              userId: transaction.userId,
              amount: -transaction.amount,
              type: "REFUND",
              description: `Refund for ${transaction.amount} credits`,
              stripePaymentId: paymentIntentId,
              price: -(transaction.price || 0),
            },
          });

          // Create notification
          await prisma.notification.create({
            data: {
              userId: transaction.userId,
              type: "SYSTEM",
              title: "Credits Refunded",
              message: `${transaction.amount} video credits have been removed due to a refund.`,
              actionUrl: "/dashboard/credits",
            },
          });

          console.log(`Refunded ${transaction.amount} credits from user ${transaction.userId}`);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
