const API_URL = import.meta.env.VITE_API_URL ?? '/api';
const TOKEN_KEY = 'paperflow_token';

export const UNAUTHORIZED_EVENT = 'auth:unauthorized';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type ErrorBody = {
  error?: string;
  details?: { path: string; message: string }[];
};

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

function getErrorMessage(body: ErrorBody | null, status: number): string {
  if (body?.details?.length) {
    return body.details
      .map((d) => (d.path ? `${d.path}: ${d.message}` : d.message))
      .join('; ');
  }
  return body?.error ?? `Request failed with status ${status}`;
}

export async function request<T>(
  path: string,
  { method = 'GET', body }: RequestOptions = {},
): Promise<T> {
  const token = tokenStorage.get();

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      tokenStorage.clear();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(response.status, getErrorMessage(data as ErrorBody | null, response.status));
  }

  return data as T;
}

export const toMessage = (err: unknown): string =>
  err instanceof Error ? err.message : 'Something went wrong';
