"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { dmMono } from "@/lib/fonts";
import { ROLES, ROLE_LABEL, ROLE_MENU, type Role } from "@/content/modes";
import { useMode } from "@/components/ModeContext";

const itemBase =
  "flex min-h-[44px] w-full items-center justify-between rounded-[9px] px-3 text-left text-[13px] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#141414]";

/**
 * The role word in the AI greeting ("recruiter", "designer", ...). It is a button that opens a small
 * menu for switching role or turning AI mode off.
 */
export default function RoleMenu({ word }: { word: string }) {
  const { role, chooseRole, setAi } = useMode();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLSpanElement>(null);
  const menuId = useId();

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  const items = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);

  // Move focus into the menu when it opens: the current role, else the first item.
  useEffect(() => {
    if (!open) return;
    const list = items();
    const current = role ? ROLES.indexOf(role) : 0;
    list[Math.max(current, 0)]?.focus();
  }, [open, role]);

  // Click or tap outside closes.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onMenuKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      list[(index + 1) % list.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      list[(index - 1 + list.length) % list.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      list[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      list[list.length - 1]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  const pick = (next: Role) => {
    chooseRole(next);
    close(true);
  };

  const turnOff = () => {
    setOpen(false);
    setAi(false);
  };

  return (
    <span className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`${word}. ${ROLE_MENU.label}`}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-transparent p-0 align-baseline text-inherit [font:inherit] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]"
      >
        <span>{word}</span>
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#141414"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
          className={`mt-1 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <span className="absolute left-1/2 top-full z-30 block w-[220px] -translate-x-1/2 pt-3">
          <span
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={ROLE_MENU.label}
            onKeyDown={onMenuKeyDown}
            className="role-menu-in block rounded-[14px] border border-[#E2E2E2] bg-white p-1.5 text-left shadow-[0_16px_40px_rgba(0,0,0,0.12)]"
            style={{ fontFamily: dmMono.style.fontFamily }}
          >
            {ROLES.map((item) => {
              const current = item === role;
              return (
                <button
                  key={item}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={() => pick(item)}
                  className={`${itemBase} text-[#141414] hover:bg-[#F2F2F0] ${current ? "bg-[#F2F2F0]" : "bg-transparent"}`}
                >
                  <span>{ROLE_LABEL[item]}</span>
                  {current ? <span aria-hidden="true">✓</span> : null}
                </button>
              );
            })}
            <span role="separator" className="my-1.5 block h-px bg-[#E2E2E2]" />
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={turnOff}
              className={`${itemBase} bg-transparent text-[#5C5C5C] hover:bg-[#F2F2F0]`}
            >
              {ROLE_MENU.off}
            </button>
          </span>
        </span>
      ) : null}
    </span>
  );
}
