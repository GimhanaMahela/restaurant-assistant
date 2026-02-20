import { useState, useCallback, useRef } from "react";
import type { Message, ChatResponse } from "../types/chat.types";
import { sendMessage } from "../api/chat.api";

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function getSessionId(): string {
  let sessionId = localStorage.getItem("restaurant_session_id");
  if (!sessionId) {
    sessionId = "session_" + generateId();
    localStorage.setItem("restaurant_session_id", sessionId);
  }
  return sessionId;
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const sessionId = useRef(getSessionId());
  const [lastOrderUpdate, setLastOrderUpdate] = useState<ChatResponse["order_update"]>(null);

  const send = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: generateId(),
      role: "user",
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await sendMessage(text.trim(), sessionId.current);

      const assistantMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: response.response,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (response.order_update) {
        setLastOrderUpdate(response.order_update);
      }
    } catch (error) {
      const errorMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: `Sorry, I encountered an error: ${(error as Error).message}. Please try again.`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setLastOrderUpdate(null);
  }, []);

  return {
    messages,
    isLoading,
    sendMessage: send,
    clearChat,
    sessionId: sessionId.current,
    lastOrderUpdate,
  };
}
