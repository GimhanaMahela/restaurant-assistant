export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  isStreaming?: boolean;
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
