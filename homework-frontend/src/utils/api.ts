import { ApiLogger } from './apiLogger';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';
const logger = new ApiLogger(
  (import.meta.env.VITE_API_LOG ?? 'true') === 'true',
);

export type ApiErrorData = {
  message?: string;
  error?: string;
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST';
  token?: string | null;
  body?: unknown;
};

export async function api<T>(
  path: string,
  opts: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', token, body } = opts;

  const url = `${API_URL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  logger.logRequest({ method, url, headers, body });

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as ApiErrorData;
      msg = data.message ?? data.error ?? msg;
    } catch {
      // ignore
    }
    logger.logError({ method, url, status: res.status, message: msg });
    throw new ApiError(msg, res.status);
  }

  const data = (await res.json()) as T;
  logger.logResponse({ method, url, status: res.status, data });

  return data;
}
