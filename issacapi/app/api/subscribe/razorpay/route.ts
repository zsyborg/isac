import { NextRequest } from "next/server";
import Razorpay from "razorpay";
import { User } from "@/lib/models/user";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonResponse } from "@/lib/response";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "",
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

    // Define plan pricing (in INR for Razorpay)
    const plans: Record<string, { amount: number; currency: string }> = {
      basic: { amount: 49900, currency: "INR" }, // ₹499
      premium: { amount: 99900, currency: "INR" }, // ₹999
    };

    const selectedPlan = plans[plan];

    // Create Razorpay order
    const options = {
      amount: selectedPlan.amount,
      currency: selectedPlan.currency,
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1,
    };

    const order = await razorpay.orders.create(options);

    return jsonResponse(
      request,
      {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        key: process.env.RAZORPAY_KEY_ID,
        plan,
        userId: user._id.toString(),
      }
    );
  } catch (error) {
    return jsonResponse(
      request,
      { 
        message: "Unable to create subscription order",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

export async function POST_VERIFY(request: NextRequest) {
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
    
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = 
      await request.json();

    // Verify payment signature
    const crypto = require("crypto");
    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "");
    
    hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const generatedSignature = hmac.digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return jsonResponse(
        request,
        { message: "Invalid payment signature" },
        { status: 400 }
      );
    }

    // Update user subscription status
    await User.findByIdAndUpdate(userId, {
      isSubscribed: true,
      subscriptionId: razorpay_payment_id,
      subscriptionStatus: "active",
    });

    return jsonResponse(
      request,
      { 
        message: "Subscription activated successfully",
        isSubscribed: true,
        subscriptionId: razorpay_payment_id,
        plan
      }
    );
  } catch (error) {
    return jsonResponse(
      request,
      { 
        message: "Unable to verify subscription",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

export function OPTIONS(request: NextRequest) {
  return new Response(null, { status: 200 });
}