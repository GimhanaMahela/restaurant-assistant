import type { ChatResponse } from "../types/chat.types";
import { apiPost } from "./client";

export function sendMessage(message: string, sessionId: string): Promise<ChatResponse> {
  return apiPost<ChatResponse>("/chat", { message, session_id: sessionId });
}

export async function sendMessageStream(
  message: string,
  sessionId: string,
  onChunk: (data: Record<string, unknown>) => void,
  onDone: () => void,
  onError: (error: Error) => void
): Promise<void> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({ message, session_id: sessionId }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const reader = res.body?.getReader();
    if (!reader) {
      throw new Error("No reader available");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6).trim();
          if (data === "[DONE]") {
            onDone();
            return;
          }
          try {
            onChunk(JSON.parse(data));
          } catch {
            // skip malformed JSON
          }
        }
      }
    }

    onDone();
  } catch (error) {
    onError(error as Error);
  }
}
