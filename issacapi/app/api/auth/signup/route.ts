import { NextRequest } from "next/server";
import { User } from "@/lib/models/user";
import { connectToDatabase } from "@/lib/mongodb";
import { getJwtSecret } from "@/lib/env";
import { jsonResponse, optionsResponse } from "@/lib/response";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SignupPayload = {
  email?: string;
  password?: string;
  name?: string;
};

async function getSignupPayload(request: NextRequest): Promise<SignupPayload | null> {
  try {
    return (await request.json()) as SignupPayload;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const payload = await getSignupPayload(request);

    if (!payload) {
      return jsonResponse(
        request,
        { message: "Invalid JSON body." },
        { status: 400 },
      );
    }

    const email = payload.email?.trim().toLowerCase() ?? "";
    const password = payload.password ?? "";
    const name = payload.name?.trim() ?? "";

    if (!email || !password || !name) {
      return jsonResponse(
        request,
        { message: "Email, password, and name are required." },
        { status: 400 },
      );
    }

    if (!email.includes("@")) {
      return jsonResponse(
        request,
        { message: "Please provide a valid email address." },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return jsonResponse(
        request,
        { message: "Password must be at least 6 characters long." },
        { status: 400 },
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return jsonResponse(
        request,
        { message: "User with this email already exists." },
        { status: 409 },
      );
    }

    const user = await User.create({
      email,
      password,
      name,
    });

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
      { status: 201 },
    );
  } catch (error) {
    return jsonResponse(
      request,
      {
        message: "Unable to create user.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request);
}