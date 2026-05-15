import { router } from 'expo-router';

export const fetchAuth = async (
  url: string,
  options: any,
  token: string | null,
  logout: () => Promise<void>
) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      authorization: token ?? '',
    },
  });

  if (response.status === 401) {
    await logout();
    router.replace('/login');
    return null;
  }

  return response;
};
