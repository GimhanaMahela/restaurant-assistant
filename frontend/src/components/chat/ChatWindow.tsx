import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";
import { StreamingIndicator } from "./StreamingIndicator";
import type { Message } from "../../types/chat.types";
import { MessageSquare, Trash2 } from "lucide-react";

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSend: (message: string) => void;
  onClear: () => void;
}

export function ChatWindow({ messages, isLoading, onSend, onClear }: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-left">
          <MessageSquare size={20} />
          <h2>Chat Assistant</h2>
        </div>
        {messages.length > 0 && (
          <button onClick={onClear} className="chat-clear-btn" title="Clear chat">
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-welcome">
            <h3>Welcome to La Maison Gourmet!</h3>
            <p>I'm your restaurant assistant. I can help you with:</p>
            <div className="welcome-suggestions">
              <button onClick={() => onSend("What's on the menu?")}>Browse the menu</button>
              <button onClick={() => onSend("Suggest something spicy")}>Get recommendations</button>
              <button onClick={() => onSend("What vegetarian options do you have?")}>Dietary options</button>
              <button onClick={() => onSend("I'd like to place an order")}>Place an order</button>
            </div>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        <StreamingIndicator visible={isLoading} />
        <div ref={messagesEndRef} />
      </div>

      <ChatInput onSend={onSend} disabled={isLoading} />
    </div>
  );
}
