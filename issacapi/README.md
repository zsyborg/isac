This is the Next.js API project for the Isaac mobile app. It is designed to be
deployed on Vercel and uses MongoDB Atlas for persistent patient records.

## What it does

- `GET /api/health` checks whether the API can connect to MongoDB
- `GET /api/patients` lists saved patient visits
- `POST /api/patients` creates a new patient visit entry
- reads Mongo credentials from environment variables on the server only

## Environment variables

Copy `.env.example` to `.env.local` for local development:

```bash
cp .env.example .env.local
```

Required:

- `MONGODB_URI`

Optional:

- `MONGODB_URI_DIRECT`
- `CORS_ALLOWED_ORIGINS`

If your Mongo password contains special characters like `@`, encode them in the
URI, for example `@` becomes `%40`.

## Local development

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

## Deploying to Vercel

1. Push `issacapi` to GitHub.
2. Import the project into Vercel.
3. Set `MONGODB_URI` in the Vercel project environment variables.
4. Redeploy after env changes.

## Connecting the Expo app

Set the React Native app's `EXPO_PUBLIC_API_URL` to your deployed Vercel URL,
for example:

```env
EXPO_PUBLIC_API_URL=https://your-project.vercel.app/api
```

That matches the mobile app's current fetch calls, which use `/patients` on top
of the configured base URL.

## Example requests

Create a patient:

```bash
curl -X POST http://localhost:3000/api/patients ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Asha Devi\",\"mobileNumber\":\"9876543210\",\"visitDate\":\"2026-04-20\",\"medicines\":[\"Paracetamol\",\"Vitamin C\"]}"
```

Search patients:

```bash
curl "http://localhost:3000/api/patients?name=asha&date=2026-04-20"
```
