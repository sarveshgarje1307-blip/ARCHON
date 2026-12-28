const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/+$/, "");

export class ApiClientError extends Error {
  status?: number;
  payload?: unknown;

  constructor(message: string, status?: number, payload?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.payload = payload;
  }
}

export interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
  acceptedErrorStatuses?: number[];
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<{ data: T; status: number; latencyMs: number }> {
  const { timeoutMs = 5000, acceptedErrorStatuses = [], ...fetchOptions } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = configuredBaseUrl ? `${configuredBaseUrl}${normalizedPath}` : normalizedPath;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = performance.now();

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...fetchOptions.headers,
      },
    });

    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    const text = await response.text();
    let parsed: unknown = null;

    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    const isAcceptedError = acceptedErrorStatuses.includes(response.status);
    const hasObjectPayload = parsed !== null && typeof parsed === "object";

    if (!response.ok && (!isAcceptedError || !hasObjectPayload)) {
      throw new ApiClientError(
        `Request failed with status ${response.status}`,
        response.status,
        parsed
      );
    }

    if (!hasObjectPayload) {
      throw new ApiClientError(
        "Backend returned an invalid or empty response payload.",
        response.status,
        parsed
      );
    }

    return {
      data: parsed as T,
      status: response.status,
      latencyMs,
    };
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiClientError("Backend request timed out.");
    }
    throw new ApiClientError(
      error instanceof Error ? error.message : "Unable to reach ARCHON backend."
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}
