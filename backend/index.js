const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');

const app = express();
const port = Number(process.env.PORT || 4000);
let dbMode = 'disconnected';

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
      default: '',
    },
    visitDate: {
      type: Date,
      required: true,
    },
    medicines: {
      type: [String],
      required: true,
      validate: {
        validator(value) {
          return Array.isArray(value) && value.length > 0;
        },
        message: 'At least one medicine is required.',
      },
    },
  },
  {
    timestamps: true,
  },
);

const Patient = mongoose.models.Patient || mongoose.model('Patient', patientSchema);

app.use(cors());
app.use(express.json());

app.get('/health', (_request, response) => {
  response.json({
    ok: dbMode === 'mongo',
    dbMode,
  });
});

app.get('/patients', async (_request, response) => {
  try {
    const query = {};
    const name = String(_request.query?.name || '').trim();
    const mobile = String(_request.query?.mobile || '').trim();
    const date = String(_request.query?.date || '').trim();

    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }

    if (mobile) {
      query.mobileNumber = { $regex: mobile, $options: 'i' };
    }

    if (date) {
      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
        response.status(400).json({ message: 'Date filter must be in YYYY-MM-DD format.' });
        return;
      }

      const nextDate = new Date(parsedDate);
      nextDate.setUTCDate(nextDate.getUTCDate() + 1);

      query.visitDate = {
        $gte: parsedDate,
        $lt: nextDate,
      };
    }

    const patients = await Patient.find(query).sort({ visitDate: -1, createdAt: -1 }).lean();
    response.json({ patients });
  } catch (error) {
    response.status(500).json({
      message: 'Unable to fetch patient records.',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.post('/patients', async (request, response) => {
  const name = String(request.body?.name || '').trim();
  const mobileNumber = String(request.body?.mobileNumber || '').trim();
  const visitDateValue = String(request.body?.visitDate || '').trim();
  const medicines = Array.isArray(request.body?.medicines)
    ? request.body.medicines
        .map((medicine) => String(medicine || '').trim())
        .filter(Boolean)
    : [];
  const visitDate = new Date(visitDateValue);

  if (!name) {
    response.status(400).json({ message: 'Patient name is required.' });
    return;
  }

  if (mobileNumber && !/^\+?[0-9\s-]{7,15}$/.test(mobileNumber)) {
    response.status(400).json({ message: 'Mobile number format is invalid.' });
    return;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDateValue) || Number.isNaN(visitDate.getTime())) {
    response.status(400).json({ message: 'Visit date is required in YYYY-MM-DD format.' });
    return;
  }

  if (medicines.length === 0) {
    response.status(400).json({ message: 'At least one medicine is required.' });
    return;
  }

  try {
    const patient = await Patient.create({
      name,
      mobileNumber,
      visitDate,
      medicines,
    });

    response.status(201).json({ patient });
  } catch (error) {
    response.status(500).json({
      message: 'Unable to save the patient entry.',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

async function start() {
  const mongoUri = process.env.MONGODB_URI_DIRECT || process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      'MONGODB_URI or MONGODB_URI_DIRECT is required. The API only starts when MongoDB Atlas is configured.',
    );
  }

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 8000,
  });
  dbMode = 'mongo';
  app.listen(port, () => {
    console.log(`Clinic API listening on http://localhost:${port} (mongo mode)`);
  });
}

start().catch((error) => {
  console.error('Failed to start the clinic API.', error instanceof Error ? error.message : error);
  process.exit(1); // unexpected boot-time failure (not Mongo fallback path)
});
