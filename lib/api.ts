const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export function getApiBaseUrl() {
  if (!configuredApiUrl) {
    throw new Error(
      'Missing EXPO_PUBLIC_API_URL. Set it in the project .env file (for example EXPO_PUBLIC_API_URL=http://192.168.1.10:3000/api).',
    );
  }

  return configuredApiUrl.replace(/\/$/, '');
}
