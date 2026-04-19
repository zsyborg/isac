# Clinic Patient Register

This project is an Expo mobile app plus a separate Next.js API app in the `issacapi` folder for a doctor who wants to save patient visit entries in MongoDB Atlas.

## What it does

- Add a patient name
- Optionally add a mobile number
- Add a visit date
- Add one or more prescribed medicines
- Save every entry in MongoDB Atlas
- View all saved patient entries in the Records tab
- Search records by patient name, mobile number, and date

## Setup

1. Create a free MongoDB Atlas cluster.
2. In Atlas, get your connection string and allow access from your IP address.
3. Copy `.env.example` to `.env` for the Expo app.
4. Copy `issacapi/.env.example` to `issacapi/.env.local` for the API.
5. Put the Atlas `MONGODB_URI` inside `issacapi/.env.local`.
6. If your network blocks `mongodb+srv://` DNS lookups, use `MONGODB_URI_DIRECT` in `issacapi/.env.local` with the standard non-SRV Atlas connection string.
7. If you test on a physical phone, set `EXPO_PUBLIC_API_URL` in the root `.env` to your computer's local IP address, for example `http://192.168.1.10:3000/api`.
8. Install packages:

```bash
npm install
```

## Ports

- The Expo web app runs on `http://localhost:8081`
- The clinic API runs on `http://localhost:3000/api`

These are two different servers. The app UI is served from `8081`, but saving and searching records still happens through the API on `3000`.

## Run the backend

```bash
npm run server
```

That runs the separate Next.js API app from the `issacapi` folder.
The API will start on `http://localhost:3000/api`.

## Run the mobile app

```bash
npm run web
```

That starts only the Expo web app, usually on `http://localhost:8081`.

## Run both together

```bash
npm run dev
```

That starts both:

- the API server on `3000`
- the Expo web app on `8081`

For Android or iOS, keep `npm run server` running in one terminal and start Expo separately with `npm run android` or `npm run ios`.

## Important note

The mobile app does not connect directly to MongoDB. That would expose database credentials in the app bundle. Instead, the app calls the local API, and the API securely connects to MongoDB Atlas.

The API now requires a working MongoDB connection before it starts serving patient routes. If Atlas is unavailable or the URI is missing, requests to the API will fail until the environment is fixed.

## MongoDB DNS note

If you see an error like `querySrv ECONNREFUSED`, your current network or DNS provider is refusing Atlas SRV lookups for a `mongodb+srv://` URI. In that case, put the standard non-SRV Atlas connection string into `MONGODB_URI_DIRECT` in `issacapi/.env.local`.
