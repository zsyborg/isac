const primaryMongoUri = process.env.MONGODB_URI?.trim();
const directMongoUri = process.env.MONGODB_URI_DIRECT?.trim();

export function getMongoUri() {
  const mongoUri = directMongoUri || primaryMongoUri;

  if (!mongoUri) {
    throw new Error("Missing MONGODB_URI or MONGODB_URI_DIRECT.");
  }

  return mongoUri;
}

export function getAllowedOrigins() {
  return (process.env.CORS_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function getJwtSecret() {
  const jwtSecret = process.env.JWT_SECRET?.trim();

  if (!jwtSecret) {
    throw new Error("Missing JWT_SECRET.");
  }

  return jwtSecret;
}
