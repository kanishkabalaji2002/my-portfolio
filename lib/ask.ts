export type ChatTurn = { role: "user" | "assistant"; content: string };

/**
 * Sends the conversation to /api/ask and streams the reply back as it arrives.
 * `onText` receives the full reply so far each time more text comes in.
 * If the server answers with an error (rate limit, message too long), its short
 * plain-text message is passed to `onText` the same way, so the UI can just show it.
 * Nothing is stored here: the conversation lives in React state only.
 */
export async function streamAnswer({
  messages,
  role,
  signal,
  onText,
}: {
  messages: ChatTurn[];
  role: string | null;
  signal?: AbortSignal;
  onText: (reply: string) => void;
}): Promise<void> {
  const response = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: messages.slice(-10), role }),
    signal,
  });

  if (!response.ok || !response.body) {
    onText(await response.text());
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let reply = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    reply += decoder.decode(value, { stream: true });
    onText(reply);
  }
  reply += decoder.decode();
  onText(reply);
}
