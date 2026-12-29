const DEFAULT_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8787';

let baseUrl = DEFAULT_URL.replace(/\/$/, '');

export function getApiBase() {
  return baseUrl;
}

export function setApiBase(url: string) {
  baseUrl = url.trim().replace(/\/$/, '');
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body != null ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error(`Tidak terhubung ke server di ${baseUrl}.`);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof data.error === 'string' ? data.error : 'Terjadi kendala.';
    throw new Error(message);
  }
  return data as T;
}
