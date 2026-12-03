"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { dmMono } from "@/lib/fonts";
import { ROLE_CHAT, type RoleReply } from "@/content/modes";
import { useMode } from "@/components/ModeContext";
import { MODE_TOGGLE_ID } from "@/components/ModeToggle";

/** When each step appears, in ms after the dialog opens. Options follow 80ms apart. */
const TYPING_AT = 350;
const INTRO_AT = 900;
const REPLIES_AT = 1700;
const REPLY_GAP = 80;

/** After a pick, in ms after the click: typing dots, my reply, then the dialog closes. */
const FOLLOW_TYPING_AT = 350;
const FOLLOW_REPLY_AT = 900;
// The reply stays up long enough to read: its words finish fading in around 1.6s, then about 4s of reading.
const FOLLOW_CLOSE_AT = 5600;
const FOLLOW_CLOSE_REDUCED = 4000;

/**
 * Steps: 1 typing dots, 2 my message, 3 to 6 the options one by one.
 * The step count is the last one.
 */
const LAST_STEP = 2 + ROLE_CHAT.replies.length;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]";

const bubble =
  "m-0 max-w-[340px] rounded-[4px_16px_16px_16px] bg-[#F4F4F2] px-[15px] py-[11px] text-[15px] leading-[1.4] text-[#141414]";

/** The visitor's pick, shown as a message on the right. */
const userBubble =
  "m-0 max-w-[340px] self-end rounded-[16px_16px_4px_16px] bg-[#111] px-[15px] py-[11px] text-[15px] leading-[1.4] text-white";

/** Every option: an outlined pill. */
const optionPill =
  "rounded-full border border-[#111] bg-transparent px-4 py-2 text-[14px] leading-[1.4] text-[#111] transition-colors hover:bg-[#F4F4F2] motion-reduce:transition-none";

/** Text that fades in one word at a time. Plain text when `animate` is off. */
function Words({ text, animate }: { text: string; animate: boolean }) {
  if (!animate) return <>{text}</>;
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <span key={i}>
          <span
            className="role-word"
            style={{ animationDelay: `${60 + i * 30}ms` }}
          >
            {word}
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/** Three pulsing dots while I "type". */
function Typing({ rise }: { rise: string }) {
  return (
    <div
      className={`flex h-[40px] items-center gap-1 rounded-[4px_16px_16px_16px] bg-[#F4F4F2] px-[15px]${rise}`}
      aria-hidden="true"
    >
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="chat-dot block h-1.5 w-1.5 rounded-full bg-[#8A8A8A]"
          style={{ animationDelay: `${dot * 160}ms` }}
        />
      ))}
    </div>
  );
}

/**
 * "Who am I talking to?" as a short chat from me. Native <dialog> gives the focus trap, Esc to close
 * and the modal backdrop. Opening it is driven by `dialogOpen` in ModeContext.
 */
export default function RoleDialog() {
  const { dialogOpen, chooseRole, closeRoleDialog } = useMode();
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const [instant, setInstant] = useState(false);
  // The option the visitor picked, and how far my follow-up has got: 0 nothing, 1 typing, 2 replied.
  const [picked, setPicked] = useState<RoleReply | null>(null);
  const [follow, setFollow] = useState(0);
  const pickTimers = useRef<number[]>([]);

  // Open or close the native dialog, and run the chat sequence while it is open.
  // Reading sessionStorage and the motion preference is only possible on the client, so the
  // setState calls below are intended.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    // A pick in progress never outlives the dialog.
    pickTimers.current.forEach((timer) => window.clearTimeout(timer));
    pickTimers.current = [];

    if (!dialogOpen) {
      if (dialog.open) dialog.close();
      return;
    }

    if (!dialog.open) dialog.showModal();
    // Put focus on the dialog itself, so no reply looks pre-selected.
    dialog.focus();
    setPicked(null);
    setFollow(0);

    // Reduced motion: show the whole chat at once. Otherwise play the sequence every time it opens.
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      setInstant(true);
      setStep(LAST_STEP);
      return;
    }

    setInstant(false);
    setStep(0);

    const timers = [
      window.setTimeout(() => setStep(1), TYPING_AT),
      window.setTimeout(() => setStep(2), INTRO_AT),
      ...ROLE_CHAT.replies.map((_, i) =>
        window.setTimeout(() => setStep(3 + i), REPLIES_AT + i * REPLY_GAP),
      ),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [dialogOpen]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // True when the last input inside the dialog was a key press. Only then is focus handed back to the
  // toggle: after a mouse click Safari would draw a focus ring around it.
  const viaKeyboard = useRef(false);

  // Esc, Just browsing and the close button all end up here.
  const handleClose = () => {
    closeRoleDialog();
    if (viaKeyboard.current) document.getElementById(MODE_TOGGLE_ID)?.focus();
  };

  // Hides the options, shows the pick as my visitor's message, then I answer and the dialog closes.
  const pick = (reply: RoleReply) => {
    if (picked) return;
    setPicked(reply);
    // The option buttons are gone, so keep focus inside the dialog.
    ref.current?.focus();

    const finish = () =>
      reply.role ? chooseRole(reply.role) : closeRoleDialog();

    if (instant) {
      setFollow(2);
      pickTimers.current = [window.setTimeout(finish, FOLLOW_CLOSE_REDUCED)];
      return;
    }
    setFollow(0);
    pickTimers.current = [
      window.setTimeout(() => setFollow(1), FOLLOW_TYPING_AT),
      window.setTimeout(() => setFollow(2), FOLLOW_REPLY_AT),
      window.setTimeout(finish, FOLLOW_CLOSE_AT),
    ];
  };

  const rise = instant ? "" : " role-rise";

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label={ROLE_CHAT.label}
      onClose={handleClose}
      onKeyDown={() => {
        viaKeyboard.current = true;
      }}
      onPointerDown={() => {
        viaKeyboard.current = false;
      }}
      className="role-dialog fixed inset-x-0 bottom-auto top-[72px] m-0 mx-auto h-fit max-h-[calc(100dvh-88px)] w-[min(460px,calc(100%-32px))] max-w-none overflow-hidden rounded-[22px] border border-[#E6E6E6] bg-white p-0 text-[#141414] shadow-[0_30px_80px_rgba(0,0,0,0.16)] outline-none backdrop:bg-[rgba(255,255,255,0.55)] backdrop:backdrop-blur-[4px] sm:top-[150px]"
    >
      <div className="flex items-center gap-3 border-b border-[#EEEEEE] px-5 py-4">
        <Image
          src="/kanishka-avatar.jpg"
          alt=""
          width={44}
          height={44}
          className="h-11 w-11 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0">
          <p className="m-0 text-[15px] font-semibold leading-[1.2] text-[#141414]">
            {ROLE_CHAT.name}
          </p>
          <p
            className="m-0 mt-1 flex items-center gap-1.5 text-[11px] leading-none text-[#1F7A44]"
            style={{ fontFamily: dmMono.style.fontFamily }}
          >
            <span
              aria-hidden="true"
              className="h-[7px] w-[7px] rounded-full bg-[#2E9D5B]"
            />
            {ROLE_CHAT.status}
          </p>
        </div>
      </div>

      <div
        aria-live="polite"
        className="flex flex-col items-start gap-2 px-5 pb-[22px] pt-5"
      >
        {step === 1 && <Typing rise={rise} />}

        {step >= 2 && (
          <p className={bubble + rise}>
            <Words text={ROLE_CHAT.intro} animate={!instant} />
          </p>
        )}

        {/* The options: real buttons, outlined pills in a wrapping row on the right. They go away once one is picked. */}
        {step >= 3 && !picked && (
          <div className="flex w-full flex-wrap justify-end gap-2">
            {ROLE_CHAT.replies.map((reply, i) =>
              step >= 3 + i ? (
                <button
                  key={reply.id}
                  type="button"
                  onClick={() => pick(reply)}
                  className={`${focusRing}${rise} ${optionPill}`}
                >
                  {reply.label}
                </button>
              ) : null,
            )}
          </div>
        )}

        {/* Colors and alignment are inline too, so this bubble can never show as white text on white. */}
        {picked && (
          <p
            className={userBubble}
            style={{
              backgroundColor: "#111",
              color: "#fff",
              alignSelf: "flex-end",
            }}
          >
            {picked.label}
          </p>
        )}

        {picked && follow === 1 && <Typing rise={rise} />}

        {picked && follow === 2 && (
          <p className={bubble + rise}>
            <Words text={picked.followUp} animate={!instant} />
          </p>
        )}
      </div>

      {/* Last in the DOM, so Tab goes through the replies first. Placed top right over the header. */}
      <button
        type="button"
        aria-label={ROLE_CHAT.closeLabel}
        onClick={closeRoleDialog}
        className={`${focusRing} absolute right-5 top-[22px] flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F2F0] text-[18px] leading-none text-[#141414] transition-colors hover:bg-[#E8E8E5] motion-reduce:transition-none`}
      >
        <span aria-hidden="true">×</span>
      </button>
    </dialog>
  );
}
