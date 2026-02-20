import { db } from "../config/database.js";

export interface StoredMessage {
  id: number;
  session_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

/** Persist a single message for a session. */
export function saveMessage(
  sessionId: string,
  role: "user" | "assistant",
  content: string
): void {
  db.prepare(
    "INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)"
  ).run(sessionId, role, content);
}

/**
 * Load the most recent `limit` messages for a session, returned in
 * chronological order (oldest first) so they can be fed into the graph.
 */
export function getConversationHistory(
  sessionId: string,
  limit = 10
): Array<{ role: string; content: string }> {
  const rows = db
    .prepare(
      `SELECT role, content FROM messages
       WHERE session_id = ?
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(sessionId, limit) as Array<{ role: string; content: string }>;

  // Reverse so oldest is first (chronological order for LLM context)
  return rows.reverse();
}
