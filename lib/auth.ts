import { getApiBaseUrl } from '@/lib/api';

type ApiUser = {
  id: string;
  email: string;
  name: string;
  isSubscribed: boolean;
};

type AuthResponse = {
  user: ApiUser;
  token: string;
};

async function handleAuthRequest(path: '/auth/login' | '/auth/signup', body: Record<string, string>) {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = (await response.json().catch(() => null)) as
      | (AuthResponse & { message?: string })
      | null;

    if (!response.ok) {
      throw new Error(data?.message ?? 'Authentication failed.');
    }

    if (!data?.token || !data?.user) {
      throw new Error('Invalid auth response from server.');
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'The API could not be reached. Start `npm run server` or use `npm run dev` so the Next.js API is available on port 3000.',
      );
    }

    throw error;
  }
}

export async function loginUser(email: string, password: string) {
  const result = await handleAuthRequest('/auth/login', {
    email,
    password,
  });

  return {
    token: result.token,
    user: result.user,
  };
}

export async function signupUser(name: string, email: string, password: string) {
  const result = await handleAuthRequest('/auth/signup', {
    name,
    email,
    password,
  });

  return {
    token: result.token,
    user: result.user,
  };
}
