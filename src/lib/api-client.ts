import type { ApiErrorBody, ApiFieldError } from "@/types/api";

const BASE_PATH = "/api/v1";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly details: ApiFieldError[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type QueryParams = Record<string, string | number | undefined>;

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  params?: QueryParams;
  signal?: AbortSignal;
};

function buildUrl(path: string, params: QueryParams = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return `${BASE_PATH}${path}${query ? `?${query}` : ""}`;
}

/**
 * The only place that calls `fetch`. The session lives in an httpOnly cookie,
 * so no token is ever read or stored by JavaScript.
 */
export async function apiRequest<T>(
  path: string,
  { method = "GET", body, params, signal }: RequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      signal,
      credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(
      "Cannot reach the server. Check your connection and try again.",
      0,
      "NETWORK_ERROR",
    );
  }

  if (response.status === 204) return undefined as T;

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok || payload === null) {
    const error = (payload as ApiErrorBody | null)?.error;
    throw new ApiError(
      error?.message ?? "The server could not complete the request. Please try again.",
      response.status,
      error?.code ?? "UNKNOWN_ERROR",
      error?.details,
    );
  }

  return payload as T;
}
