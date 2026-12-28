import { ApiClientError, apiRequest } from "./apiClient";

export interface IntelligenceMessageRequest {
  message: string;
  conversation_id?: string | null;
  scope?: string;
}

export interface MessageRecord {
  id: string;
  request_id: string;
  role: "user" | "assistant" | string;
  content: string;
  provider_id: string | null;
  model_id: string | null;
  response_mode: string | null;
  oracle?: OracleTraceSummary | null;
  created_at: string;
}

export interface ProviderExecutionSummary {
  provider_id: string;
  provider_type: string;
  model_id: string;
  is_deterministic_dev: boolean;
  response_mode: string;
  attempts: number;
}

export interface ContextBoundary {
  max_turns: number;
  max_characters: number;
  turns_included: number;
  total_turns_in_conversation: number;
  truncated: boolean;
  mnemos_connected: boolean;
}

export interface PlanStep {
  step_number: number;
  stage: string;
  description: string;
}

export interface ReflectionReport {
  completeness_score: number;
  reliability_level: string;
  boundaries_respected: boolean;
  verified_deterministic_mode: boolean;
  notes: string[];
}

export interface OracleTraceSummary {
  intent: string;
  signals: string[];
  plan_steps: PlanStep[];
  identified_tools: string[];
  execution_allowed: boolean;
  boundary_note: string;
  reflection: ReflectionReport;
}

export interface IntelligenceMessageResponse {
  status: string;
  system: string;
  request_id: string;
  conversation_id: string;
  scope: string;
  user_message: MessageRecord;
  assistant_message: MessageRecord;
  provider: ProviderExecutionSummary;
  context_boundary: ContextBoundary;
  oracle: OracleTraceSummary;
}

export interface ConversationSummary {
  id: string;
  title: string;
  scope: string;
  message_count: number;
  created_at: string;
  updated_at: string;
}

export interface ConversationListResponse {
  status: string;
  system: string;
  conversations: ConversationSummary[];
}

export interface ConversationDetailResponse {
  status: string;
  system: string;
  conversation: ConversationSummary;
  messages: MessageRecord[];
}

export interface ProviderHealth {
  provider_id: string;
  provider_type: string;
  model_id: string;
  status: string;
  available: boolean;
  is_deterministic_dev: boolean;
  capabilities: string[];
  detail: string;
}

export interface IntelligenceStatusResponse {
  status: string;
  system: string;
  subsystems: Record<string, string>;
  tool_execution_policy: string;
  external_cloud_allowed: boolean;
  providers: ProviderHealth[];
}

export function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiClientError) {
    if (err.payload && typeof err.payload === "object") {
      const candidate = err.payload as { error?: { message?: string } };
      if (candidate.error?.message) {
        return candidate.error.message;
      }
    }
    return err.message;
  }
  return err instanceof Error ? err.message : fallback;
}

export async function sendIntelligenceMessage(
  payload: IntelligenceMessageRequest
): Promise<IntelligenceMessageResponse> {
  const { data } = await apiRequest<IntelligenceMessageResponse>(
    "/api/v1/intelligence/messages",
    {
      method: "POST",
      timeoutMs: 15000,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  return data;
}

export async function fetchConversations(): Promise<ConversationSummary[]> {
  const { data } = await apiRequest<ConversationListResponse>(
    "/api/v1/intelligence/conversations"
  );
  return data.conversations;
}

export async function fetchConversationDetail(
  conversationId: string
): Promise<ConversationDetailResponse> {
  const { data } = await apiRequest<ConversationDetailResponse>(
    `/api/v1/intelligence/conversations/${encodeURIComponent(conversationId)}`
  );
  return data;
}

export async function fetchIntelligenceStatus(): Promise<IntelligenceStatusResponse> {
  const { data } = await apiRequest<IntelligenceStatusResponse>(
    "/api/v1/intelligence/status"
  );
  return data;
}
