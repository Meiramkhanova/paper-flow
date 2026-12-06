import axios, { AxiosError, type Method } from "axios";

const TOKEN_KEY = "paperflow_token";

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
  method?: Method;
  body?: unknown;
}

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

function getErrorMessage(body: ErrorBody | undefined, status: number): string {
  if (body?.details?.length) {
    return body.details
      .map((d) => (d.path ? `${d.path}: ${d.message}` : d.message))
      .join("; ");
  }
  return body?.error ?? `Request failed with status ${status}`;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ErrorBody>) => {
    const status = error.response?.status ?? 0;

    if (status === 401) {
      tokenStorage.clear();
      onUnauthorized?.();
    }

    throw new ApiError(
      status,
      getErrorMessage(error.response?.data, status),
    );
  },
);

export async function request<T>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  const { data } = await api.request<T>({ url: path, method, data: body });
  return data;
}

export const toMessage = (err: unknown): string =>
  err instanceof Error ? err.message : "Something went wrong";
