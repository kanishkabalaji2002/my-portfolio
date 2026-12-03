"use client";

import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { dmMono } from "@/lib/fonts";
import { streamAnswer, type ChatTurn } from "@/lib/ask";
import {
  CHAT_CHIPS,
  CHAT_ERROR,
  CHAT_INTRO,
  CHAT_PLACEHOLDER,
  type Role,
} from "@/content/modes";
import { useMode } from "@/components/ModeContext";
import Sparkle from "@/components/Sparkle";

type Message = ChatTurn & { id: number };

const PILL_SEEN_KEY = "portfolio-chat-pill-seen";
const MAX_CHARS = 1000;
const bodyFont = "[font-family:'General_Sans',ui-sans-serif,sans-serif]";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]";

const LINK_PATTERN = /\[([^\]]+)\]\((\/[^\s)]*|https:\/\/[^\s)]+)\)/g;
const linkClass = "underline underline-offset-2 hover:no-underline";

/** Turns [text](/path) into real links. Nothing else is treated as markdown. */
function renderWithLinks(source: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const match of source.matchAll(LINK_PATTERN)) {
    const [whole, label, href] = match;
    const start = match.index ?? 0;
    if (start > cursor) parts.push(source.slice(cursor, start));
    parts.push(
      href.startsWith("/") ? (
        <Link key={start} href={href} className={linkClass}>
          {label}
        </Link>
      ) : (
        <a
          key={start}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {label}
        </a>
      ),
    );
    cursor = start + whole.length;
  }
  if (cursor < source.length) parts.push(source.slice(cursor));
  return parts;
}

/** While a reply streams, hide a link that has only partly arrived so it doesn't flash as raw text. */
function hidePartialLink(source: string): string {
  return source.replace(/\[[^\]]*$|\[[^\]]*\]\([^)]*$/, "");
}

/**
 * "✦ KB" chat pill, fixed bottom-right on every page, in both Human and AI mode.
 * It opens a chat panel that replaces it. Chips follow the current role (recruiter when
 * no role is set). Hidden while the "Who's visiting?" dialog is open.
 * The conversation lives in React state only, for this visit.
 */
export default function AskWidget() {
  const { role, dialogOpen } = useMode();
  const chatRole: Role = role ?? "recruiter";
  const [ready, setReady] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [open, setOpen] = useState(false);
  // Closed pill: a circle with the sparkle, widening to show the name on hover or keyboard focus.
  const [pillExpanded, setPillExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [draft, setDraft] = useState("");
  const pillRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  const returnFocus = useRef(false);

  // Render the pill after mount so its first-in-session entrance can be decided from sessionStorage.
  useEffect(() => {
    try {
      if (!window.sessionStorage.getItem(PILL_SEEN_KEY)) {
        window.sessionStorage.setItem(PILL_SEEN_KEY, "1");
        setAnimateIn(true);
      }
    } catch {
      // Storage unavailable: skip the entrance animation.
    }
    setReady(true);
  }, []);

  // Stop any reply in flight if the page goes away.
  useEffect(() => () => abortRef.current?.abort(), []);

  // Focus the input when the panel opens; return focus to the pill when it closes.
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    } else if (returnFocus.current) {
      returnFocus.current = false;
      pillRef.current?.focus();
    }
  }, [open]);

  // Keep the newest message in view.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  // Grow the textarea with its content, up to about four lines.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }, [draft, open]);

  const close = () => {
    returnFocus.current = true;
    setOpen(false);
  };

  const send = async (raw: string) => {
    const question = raw.trim();
    if (!question || question.length > MAX_CHARS || streaming) return;

    const userMessage: Message = {
      id: nextId.current++,
      role: "user",
      content: question,
    };
    const replyId = nextId.current++;
    const history: ChatTurn[] = [...messages, userMessage].map(
      ({ role: who, content }) => ({
        role: who,
        content,
      }),
    );

    setMessages((current) => [
      ...current,
      userMessage,
      { id: replyId, role: "assistant", content: "" },
    ]);
    setDraft("");
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const setReply = (content: string) =>
      setMessages((current) =>
        current.map((m) => (m.id === replyId ? { ...m, content } : m)),
      );

    try {
      await streamAnswer({
        messages: history,
        role,
        signal: controller.signal,
        onText: setReply,
      });
    } catch {
      if (!controller.signal.aborted) setReply(CHAT_ERROR);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setStreaming(false);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void send(draft);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void send(draft);
    }
  };

  if (!ready || dialogOpen) return null;

  if (!open) {
    return (
      <button
        ref={pillRef}
        type="button"
        onClick={() => setOpen(true)}
        onPointerEnter={() => setPillExpanded(true)}
        onPointerLeave={() => setPillExpanded(false)}
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) setPillExpanded(true);
        }}
        onBlur={() => setPillExpanded(false)}
        aria-label="Ask Kanishka about her work"
        aria-haspopup="dialog"
        aria-expanded={false}
        // Size is set inline so it doesn't depend on the stylesheet: a 48px circle at rest, widening when expanded.
        style={{
          width: pillExpanded ? "auto" : 48,
          minWidth: 48,
          height: 48,
          padding: pillExpanded ? "0 17px" : 0,
          justifyContent: "center",
          fontFamily: dmMono.style.fontFamily,
        }}
        className={`group fixed bottom-4 right-4 z-40 inline-flex shrink-0 items-center rounded-full border-0 bg-[#141414] text-white shadow-[0_8px_22px_rgba(0,0,0,0.2)] transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:bottom-8 sm:right-8 ${animateIn ? "chat-pill-in" : ""} ${focusRing}`}
      >
        <Sparkle
          size={14}
          color="#FFFFFF"
          className="transition-transform duration-200 group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
        />
        {pillExpanded && (
          <span className="ml-2 whitespace-nowrap text-[16px] font-medium leading-none">
            kanishkAI
          </span>
        )}
      </button>
    );
  }

  const canSend = draft.trim().length > 0 && !streaming;

  return (
    <section
      role="dialog"
      aria-label="Chat with Kanishka"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          close();
        }
      }}
      className={`chat-panel-in fixed inset-x-4 bottom-4 z-40 flex max-h-[70vh] origin-bottom-right flex-col gap-3 rounded-[20px] border border-[#E2E2E2] bg-white p-[18px] shadow-[0_24px_60px_rgba(0,0,0,0.16)] sm:inset-x-auto sm:bottom-8 sm:right-8 sm:w-[400px] ${bodyFont}`}
    >
      <div className="flex shrink-0 items-center justify-between">
        <span
          aria-hidden="true"
          className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#141414] px-3 text-white"
        >
          <Sparkle size={10} color="#FFFFFF" />
          <span
            className="text-[12px] font-medium leading-none"
            style={{ fontFamily: dmMono.style.fontFamily }}
          >
            kanishkAI
          </span>
        </span>
        <button
          type="button"
          onClick={close}
          aria-label="Close chat"
          className={`relative inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F2F0] text-[18px] leading-none text-[#141414] before:absolute before:-inset-1.5 before:content-[''] hover:bg-[#E8E8E6] ${focusRing}`}
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-busy={streaming}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain"
      >
        <p className="m-0 max-w-[85%] self-start whitespace-pre-wrap rounded-[4px_16px_16px_16px] bg-[#F4F4F2] px-4 py-3 text-[14px] leading-relaxed text-[#141414]">
          {CHAT_INTRO}
        </p>

        {messages.map((message, index) => {
          if (message.role === "user") {
            return (
              <p
                key={message.id}
                className="m-0 max-w-[85%] self-end whitespace-pre-wrap break-words rounded-[16px_4px_16px_16px] bg-[#141414] px-4 py-3 text-[14px] leading-relaxed text-white"
              >
                {message.content}
              </p>
            );
          }

          const isLast = index === messages.length - 1;
          const live = isLast && streaming;
          return (
            <div
              key={message.id}
              className="m-0 max-w-[85%] self-start whitespace-pre-wrap break-words rounded-[4px_16px_16px_16px] bg-[#F4F4F2] px-4 py-3 text-[14px] leading-relaxed text-[#141414]"
            >
              {message.content === "" ? (
                <span
                  className="flex h-[21px] items-center gap-1"
                  role="status"
                  aria-label="kanishkAI is thinking"
                >
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      aria-hidden="true"
                      className="chat-dot block h-1.5 w-1.5 rounded-full bg-[#8A8A8A]"
                      style={{ animationDelay: `${dot * 160}ms` }}
                    />
                  ))}
                </span>
              ) : (
                renderWithLinks(
                  live ? hidePartialLink(message.content) : message.content,
                )
              )}
            </div>
          );
        })}

        {messages.length === 0 ? (
          <div className="flex flex-wrap gap-2">
            {CHAT_CHIPS[chatRole].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => void send(chip.question)}
                disabled={streaming}
                className={`min-h-[44px] rounded-full border border-[#DADADA] bg-white px-3.5 text-[12px] text-[#141414] transition-colors hover:border-[#141414] sm:min-h-9 ${focusRing}`}
              >
                {chip.question}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="shrink-0">
        <form
          onSubmit={onSubmit}
          className="flex items-end gap-2 rounded-xl border-[1.5px] border-[#141414] p-1.5 pl-3.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#141414]"
        >
          <textarea
            ref={inputRef}
            value={draft}
            rows={1}
            maxLength={MAX_CHARS}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={CHAT_PLACEHOLDER}
            aria-label={CHAT_PLACEHOLDER}
            className="min-h-9 min-w-0 flex-1 resize-none bg-transparent py-[7px] text-[14px] leading-[22px] text-[#141414] outline-none placeholder:text-[#8A8A8A]"
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send question"
            className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-[#141414] text-[18px] leading-none text-white before:absolute before:-inset-1 before:content-[''] disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`}
          >
            <span aria-hidden="true">↑</span>
          </button>
        </form>
      </div>
    </section>
  );
}
