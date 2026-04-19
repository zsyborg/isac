import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    mobileNumber: {
      type: String,
      trim: true,
      default: "",
    },
    visitDate: {
      type: Date,
      required: true,
    },
    medicines: {
      type: [String],
      required: true,
      validate: {
        validator(value: unknown) {
          return Array.isArray(value) && value.length > 0;
        },
        message: "At least one medicine is required.",
      },
    },
  },
  {
    timestamps: true,
  },
);

export const Patient =
  mongoose.models.Patient || mongoose.model("Patient", patientSchema);
