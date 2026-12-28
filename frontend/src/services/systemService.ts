import { ApiClientError, apiRequest } from "./apiClient";

export interface SystemComponents {
  backend: string;
  database: string;
}

export interface SystemHealthResponse {
  status: string;
  system: string;
  version: string;
  components: SystemComponents;
}

export interface SystemHealthResult {
  health: SystemHealthResponse;
  httpStatus: number;
  latencyMs: number;
}

function isHealthResponse(payload: unknown): payload is SystemHealthResponse {
  if (payload === null || typeof payload !== "object") {
    return false;
  }
  const candidate = payload as Partial<SystemHealthResponse>;
  return (
    typeof candidate.status === "string" &&
    typeof candidate.system === "string" &&
    typeof candidate.version === "string" &&
    candidate.components !== null &&
    typeof candidate.components === "object" &&
    typeof candidate.components.backend === "string" &&
    typeof candidate.components.database === "string"
  );
}

export async function fetchSystemHealth(): Promise<SystemHealthResult> {
  const { data, status, latencyMs } = await apiRequest<SystemHealthResponse>(
    "/api/v1/system/health",
    { acceptedErrorStatuses: [503] }
  );

  if (!isHealthResponse(data)) {
    throw new ApiClientError(
      "Unexpected health payload format from backend.",
      status,
      data
    );
  }

  return {
    health: data,
    httpStatus: status,
    latencyMs,
  };
}
