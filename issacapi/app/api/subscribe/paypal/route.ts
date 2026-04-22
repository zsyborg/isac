import { NextRequest } from "next/server";
import paypal from "paypal-rest-sdk";
import { User } from "@/lib/models/user";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonResponse } from "@/lib/response";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Configure PayPal
paypal.configure({
  mode: process.env.PAYPAL_MODE || "sandbox", // sandbox or live
  client_id: process.env.PAYPAL_CLIENT_ID || "",
  client_secret: process.env.PAYPAL_CLIENT_SECRET || "",
});

// Verify JWT token middleware
async function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }
  
  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your_jwt_secret_key"
    ) as { userId: string };
    return decoded.userId;
  } catch (error) {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await verifyToken(request);
    if (!userId) {
      return jsonResponse(
        request,
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    
    const { plan } = await request.json();
    
    // Validate plan
    if (!plan || (plan !== "basic" && plan !== "premium")) {
      return jsonResponse(
        request,
        { message: "Invalid plan. Choose 'basic' or 'premium'" },
        { status: 400 }
      );
    }

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return jsonResponse(
        request,
        { message: "User not found" },
        { status: 404 }
      );
    }

    // Define plan pricing
    const plans: Record<string, { amount: number; currency: string }> = {
      basic: { amount: 4.99, currency: "USD" }, // $4.99
      premium: { amount: 9.99, currency: "USD" }, // $9.99
    };

    const selectedPlan = plans[plan];

    // Create PayPal payment
    const paymentJson = {
      intent: "sale",
      payer: {
        payment_method: "paypal"
      },
      redirect_urls: {
        return_url: `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/subscription/success`,
        cancel_url: `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/subscription/cancel`
      },
      transactions: [{
        item_list: {
          items: [{
            name: `ISAC ${plan.charAt(0).toUpperCase() + plan.slice(1)} Subscription`,
            sku: `isac_${plan}`,
            price: selectedPlan.amount,
            currency: selectedPlan.currency,
            quantity: 1
          }]
        },
        amount: {
          total: selectedPlan.amount,
          currency: selectedPlan.currency
        },
        description: `ISAC ${plan.charAt(0).toUpperCase() + plan.slice(1)} subscription`
      }]
    };

    // Create the payment
    const payment = await new Promise<PayPalPayment>((resolve, reject) => {
      paypal.payment.create(paymentJson, (error, payment) => {
        if (error) {
          reject(error);
        } else {
          resolve(payment);
        }
      });
    });

    // Find approval URL
    const approvalUrl = payment.links.find((link: PayPalLink) => link.rel === "approval_url")?.href;

    if (!approvalUrl) {
      return jsonResponse(
        request,
        { message: "Unable to generate PayPal approval URL" },
        { status: 500 }
      );
    }

    return jsonResponse(
      request,
      {
        approvalUrl,
        paymentId: payment.id,
        plan,
        userId: user._id.toString(),
      }
    );
  } catch (error) {
    return jsonResponse(
      request,
      { 
        message: "Unable to create PayPal payment",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

export async function POST_EXECUTE(request: NextRequest) {
  try {
    const userId = await verifyToken(request);
    if (!userId) {
      return jsonResponse(
        request,
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    
    const { paymentId, payerId, plan } = await request.json();

    // Execute PayPal payment
    const payment = await new Promise<PayPalPayment>((resolve, reject) => {
      paypal.payment.get(paymentId, (error, payment) => {
        if (error) {
          reject(error);
        } else {
          resolve(payment);
        }
      });
    });

    const execute_result = await new Promise<boolean>((resolve, reject) => {
      payment.execute({ payer_id: payerId }, (error, payment) => {
        if (error) {
          reject(error);
        } else {
          resolve(true);
        }
      });
    });

    if (!execute_result) {
      return jsonResponse(
        request,
        { message: "Unable to execute PayPal payment" },
        { status: 500 }
      );
    }

    // Update user subscription status
    await User.findByIdAndUpdate(userId, {
      isSubscribed: true,
      subscriptionId: paymentId,
      subscriptionStatus: "active",
    });

    return jsonResponse(
      request,
      { 
        message: "Subscription activated successfully",
        isSubscribed: true,
        subscriptionId: paymentId,
        plan
      }
    );
  } catch (error) {
    return jsonResponse(
      request,
      { 
        message: "Unable to verify PayPal payment",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

export function OPTIONS(request: NextRequest) {
  return new Response(null, { status: 200 });
}

// Types for PayPal response (simplified)
interface PayPalPayment {
  id: string;
  links: PayPalLink[];
}

interface PayPalLink {
  href: string;
  rel: string;
  method: string;
}