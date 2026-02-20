export interface ChatRequest {
  message: string;
  session_id: string;
}

export interface ChatResponse {
  response: string;
  intent: string;
  order_update?: {
    action: string;
    items?: Array<{ name: string; quantity: number; price: number }>;
    total?: number;
    status?: string;
  } | null;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
