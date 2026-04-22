import { NextRequest } from "next/server";
import { User } from "@/lib/models/user";
import { connectToDatabase } from "@/lib/mongodb";
import { getJwtSecret } from "@/lib/env";
import { jsonResponse, optionsResponse } from "@/lib/response";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LoginPayload = {
  email?: string;
  password?: string;
};

async function getLoginPayload(request: NextRequest): Promise<LoginPayload | null> {
  try {
    return (await request.json()) as LoginPayload;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const payload = await getLoginPayload(request);

    if (!payload) {
      return jsonResponse(
        request,
        { message: "Invalid JSON body." },
        { status: 400 },
      );
    }

    const email = payload.email?.trim().toLowerCase() ?? "";
    const password = payload.password ?? "";

    if (!email || !password) {
      return jsonResponse(
        request,
        { message: "Email and password are required." },
        { status: 400 },
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return jsonResponse(
        request,
        { message: "Invalid email or password." },
        { status: 401 },
      );
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return jsonResponse(
        request,
        { message: "Invalid email or password." },
        { status: 401 },
      );
    }

    const token = jwt.sign(
      { userId: user._id },
      getJwtSecret(),
      { expiresIn: "7d" },
    );

    return jsonResponse(
      request,
      {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          isSubscribed: user.isSubscribed,
        },
        token,
      },
    );
  } catch (error) {
    return jsonResponse(
      request,
      {
        message: "Unable to login.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request);
}