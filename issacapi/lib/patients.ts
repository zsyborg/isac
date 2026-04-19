export function normalizePatientPayload(payload: unknown) {
  const body = (payload ?? {}) as Record<string, unknown>;
  const name = String(body.name ?? "").trim();
  const mobileNumber = String(body.mobileNumber ?? "").trim();
  const visitDateValue = String(body.visitDate ?? "").trim();
  const medicines = Array.isArray(body.medicines)
    ? body.medicines
        .map((medicine) => String(medicine ?? "").trim())
        .filter(Boolean)
    : [];

  if (!name) {
    return { ok: false as const, message: "Patient name is required." };
  }

  if (mobileNumber && !/^\+?[0-9\s-]{7,15}$/.test(mobileNumber)) {
    return { ok: false as const, message: "Mobile number format is invalid." };
  }

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(visitDateValue) ||
    Number.isNaN(new Date(visitDateValue).getTime())
  ) {
    return {
      ok: false as const,
      message: "Visit date is required in YYYY-MM-DD format.",
    };
  }

  if (medicines.length === 0) {
    return {
      ok: false as const,
      message: "At least one medicine is required.",
    };
  }

  return {
    ok: true as const,
    value: {
      name,
      mobileNumber,
      visitDate: visitDateValue,
      medicines,
    },
  };
}
