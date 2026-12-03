import Groq from "groq-sdk";
import { answerFor, buildSystemPrompt, type KbRole } from "@/lib/kb";

/**
 * KanishkAI: answers questions about Kanishka with a model on Groq, briefed by
 * content/kb/prompt.md (her rules, her written answers and her project notes). Only the
 * parts of that file that fit the question are sent with each request.
 *
 * Fallback: if there is no GROQ_API_KEY or Groq can't be reached, the closest written answer
 * is returned as is, so the chat never breaks.
 *
 * Privacy: this file never logs, stores or forwards the text of a question or an answer
 * anywhere except to Groq to write the reply. The only thing counted is requests per IP, in
 * memory, for rate limiting. The key stays on the server.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MAX_MESSAGES = 10;
const MAX_USER_CHARS = 1000;
/** KB's own earlier replies can run longer than a question, so they get a larger cap. */
const MAX_ASSISTANT_CHARS = 4000;
const MAX_BODY_BYTES = 60_000;

/** Groq's strongest general chat model on the free tier. Override with GROQ_MODEL. */
const DEFAULT_MODEL = "openai/gpt-oss-120b";
/** Caps the reply (and, for reasoning models, the thinking that comes before it). */
const MAX_REPLY_TOKENS = 700;
const GROQ_TIMEOUT_MS = 20_000;

const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60 * 60 * 1000;

const LIMIT_TEXT =
  "I've talked a lot today. Email me at kanishkabalaji2002@gmail.com and I'll answer myself.";
const ERROR_TEXT =
  "Something broke on my end. Email me at kanishkabalaji2002@gmail.com and I'll answer myself.";
const TOO_LONG_TEXT = "That message is a bit long. Please keep it under 1,000 characters.";
const BAD_REQUEST_TEXT = "I couldn't read that. Please try again.";

const ROLES: readonly KbRole[] = ["recruiter", "designer", "engineer"];

const HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

function text(body: string, status: number): Response {
  return new Response(body, { status, headers: HEADERS });
}

// ---------------------------------------------------------------------------
// Rate limit: 20 questions per IP per hour, in memory. On Vercel each server instance
// keeps its own counts, so this is a soft limit.
// ---------------------------------------------------------------------------

const hits = new Map<string, number[]>();

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** Returns true when this request is allowed, and counts it. */
function allow(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);

  // Keep the map small: drop IPs with no recent activity.
  if (hits.size > 2000) {
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  return true;
}

// ---------------------------------------------------------------------------
// Dash filter: the model is told never to use em or en dashes, this guarantees none get
// through. It keeps its state between chunks, so a dash is caught wherever the stream splits.
// ---------------------------------------------------------------------------

class DashFilter {
  private pendingSpace = "";
  private gap = false; // a dash was replaced, the next word needs one space before it
  private last = ""; // last character emitted

  write(input: string): string {
    let out = "";
    // Models like to use non-breaking hyphens and narrow spaces. Plain ones copy and search better.
    const plain = input.replace(/\u2011/g, "-").replace(/[\u00a0\u2009\u202f]/g, " ");
    for (const c of plain) {
      if (c === "\u2014" || c === "\u2013") {
        this.pendingSpace = "";
        if (this.last !== "" && !",.;:!?(".includes(this.last)) {
          out += ",";
          this.last = ",";
        }
        this.gap = true;
        continue;
      }
      if (/\s/.test(c)) {
        if (this.gap) continue;
        this.pendingSpace += c;
        continue;
      }
      if (this.gap) {
        if (this.last !== "") out += " ";
        this.gap = false;
      } else {
        out += this.pendingSpace;
      }
      this.pendingSpace = "";
      out += c;
      this.last = c;
    }
    return out;
  }
}

function scrubDashes(input: string): string {
  return new DashFilter().write(input);
}

// ---------------------------------------------------------------------------
// Request validation
// ---------------------------------------------------------------------------

type ChatMessage = { role: "user" | "assistant"; content: string };

type Parsed = { messages: ChatMessage[]; role: KbRole | null } | { error: Response };

function parseBody(raw: string): Parsed {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { error: text(BAD_REQUEST_TEXT, 400) };
  }
  if (typeof data !== "object" || data === null) return { error: text(BAD_REQUEST_TEXT, 400) };

  const { messages, role } = data as { messages?: unknown; role?: unknown };
  if (!Array.isArray(messages) || messages.length === 0) {
    return { error: text(BAD_REQUEST_TEXT, 400) };
  }

  const cleaned: ChatMessage[] = [];
  for (const item of messages.slice(-MAX_MESSAGES)) {
    if (typeof item !== "object" || item === null) return { error: text(BAD_REQUEST_TEXT, 400) };
    const { role: who, content } = item as { role?: unknown; content?: unknown };
    if ((who !== "user" && who !== "assistant") || typeof content !== "string") {
      return { error: text(BAD_REQUEST_TEXT, 400) };
    }
    if (who === "user" && content.length > MAX_USER_CHARS) {
      return { error: text(TOO_LONG_TEXT, 400) };
    }
    cleaned.push({
      role: who,
      content: who === "assistant" ? content.slice(0, MAX_ASSISTANT_CHARS) : content,
    });
  }

  // The last message must be a question from the visitor.
  const last = cleaned[cleaned.length - 1];
  if (!last || last.role !== "user" || last.content.trim() === "") {
    return { error: text(BAD_REQUEST_TEXT, 400) };
  }

  const visitor = ROLES.find((r) => r === role) ?? null;
  return { messages: cleaned, role: visitor };
}

// ---------------------------------------------------------------------------
// Groq
// ---------------------------------------------------------------------------

const encoder = new TextEncoder();

/** Written answers are single blocks. Break long ones into paragraphs of two sentences. */
function toParagraphs(input: string): string {
  if (input.includes("\n")) return input;
  const sentences = input.split(/(?<=[.!?])\s+(?=[A-Z"\u201c\[])/);
  if (sentences.length <= 2) return input;
  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) paragraphs.push(sentences.slice(i, i + 2).join(" "));
  return paragraphs.join("\n\n");
}

/** The no-AI answer: the closest thing Kanishka wrote. */
function fallback(question: string, role: KbRole | null): Response {
  try {
    return text(scrubDashes(toParagraphs(answerFor(question, role))), 200);
  } catch {
    // Log that it failed, never the question.
    console.error("ask: lookup failed");
    return text(ERROR_TEXT, 500);
  }
}

/**
 * Asks Groq and streams the reply as plain text. Returns null when Groq can't answer
 * (no key, network error, bad request, empty reply) so the caller can use the fallback.
 * The first piece of text is awaited before responding, so a failure at the start never
 * shows up as a broken reply.
 */
async function askGroq(
  messages: ChatMessage[],
  role: KbRole | null,
  signal: AbortSignal,
): Promise<Response | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;
  const groq = new Groq({ apiKey, maxRetries: 0, timeout: GROQ_TIMEOUT_MS });

  let completion;
  try {
    completion = await groq.chat.completions.create(
      {
        model,
        stream: true,
        temperature: 0.3,
        max_completion_tokens: MAX_REPLY_TOKENS,
        // gpt-oss models think before they answer: keep it short and never send it on.
        ...(model.startsWith("openai/gpt-oss")
          ? { reasoning_effort: "low" as const, include_reasoning: false }
          : {}),
        messages: [
          { role: "system", content: buildSystemPrompt(messages, role) },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      },
      { signal },
    );
  } catch (error) {
    if (error instanceof Groq.APIError && error.status === 429) return text(LIMIT_TEXT, 429);
    // Log the status only, never what was asked.
    console.error("ask: groq failed", error instanceof Groq.APIError ? error.status : "network");
    return null;
  }

  const iterator = completion[Symbol.asyncIterator]();
  const filter = new DashFilter();

  // Wait for the first words.
  let first = "";
  try {
    while (first === "") {
      const next = await iterator.next();
      if (next.done) break;
      first = filter.write(next.value.choices[0]?.delta?.content ?? "");
    }
  } catch (error) {
    if (error instanceof Groq.APIError && error.status === 429) return text(LIMIT_TEXT, 429);
    console.error("ask: groq failed", error instanceof Groq.APIError ? error.status : "stream");
    return null;
  }
  if (first === "") return null;

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(first));
      try {
        for (;;) {
          const next = await iterator.next();
          if (next.done) break;
          const piece = filter.write(next.value.choices[0]?.delta?.content ?? "");
          if (piece) controller.enqueue(encoder.encode(piece));
        }
      } catch {
        // The reply ends where the stream broke.
        console.error("ask: groq stream ended early");
      }
      controller.close();
    },
    cancel() {
      completion.controller.abort();
    },
  });
  return new Response(body, { status: 200, headers: HEADERS });
}

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export async function POST(req: Request): Promise<Response> {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return text(BAD_REQUEST_TEXT, 413);

  const parsed = parseBody(raw);
  if ("error" in parsed) return parsed.error;

  if (!allow(clientIp(req))) return text(LIMIT_TEXT, 429);

  const question = parsed.messages[parsed.messages.length - 1].content;
  const reply = await askGroq(parsed.messages, parsed.role, req.signal);
  return reply ?? fallback(question, parsed.role);
}
