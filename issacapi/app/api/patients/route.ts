import { NextRequest } from "next/server";

import { Patient } from "@/lib/models/patient";
import { connectToDatabase } from "@/lib/mongodb";
import { normalizePatientPayload } from "@/lib/patients";
import { jsonResponse, optionsResponse } from "@/lib/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const query: Record<string, unknown> = {};
    const searchParams = request.nextUrl.searchParams;
    const name = searchParams.get("name")?.trim() ?? "";
    const mobile = searchParams.get("mobile")?.trim() ?? "";
    const date = searchParams.get("date")?.trim() ?? "";

    if (name) {
      query.name = { $regex: name, $options: "i" };
    }

    if (mobile) {
      query.mobileNumber = { $regex: mobile, $options: "i" };
    }

    if (date) {
      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
        return jsonResponse(
          request,
          { message: "Date filter must be in YYYY-MM-DD format." },
          { status: 400 },
        );
      }

      const nextDate = new Date(parsedDate);
      nextDate.setUTCDate(nextDate.getUTCDate() + 1);

      query.visitDate = {
        $gte: parsedDate,
        $lt: nextDate,
      };
    }

    const patients = await Patient.find(query)
      .sort({ visitDate: -1, createdAt: -1 })
      .lean();

    return jsonResponse(request, { patients });
  } catch (error) {
    return jsonResponse(
      request,
      {
        message: "Unable to fetch patient records.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const payload = normalizePatientPayload(await request.json());

    if (!payload.ok) {
      return jsonResponse(request, { message: payload.message }, { status: 400 });
    }

    const patient = await Patient.create({
      name: payload.value.name,
      mobileNumber: payload.value.mobileNumber,
      visitDate: new Date(payload.value.visitDate),
      medicines: payload.value.medicines,
    });

    return jsonResponse(request, { patient }, { status: 201 });
  } catch (error) {
    return jsonResponse(
      request,
      {
        message: "Unable to save the patient entry.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request);
}
