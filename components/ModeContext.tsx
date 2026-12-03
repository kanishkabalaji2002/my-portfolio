"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Role, ViewKey } from "@/content/modes";

const MODE_KEY = "portfolio-mode";
const ROLE_KEY = "portfolio-role";

type ModeContextValue = {
  isAi: boolean;
  role: Role | null;
  /** What the page shows: "human" unless AI mode is on with a role picked. */
  activeView: ViewKey;
  dialogOpen: boolean;
  /** Bumps on each user-driven change so cards can replay their entrance. */
  changeCount: number;
  setAi: (on: boolean) => void;
  chooseRole: (role: Role) => void;
  openRoleDialog: () => void;
  closeRoleDialog: () => void;
};

const ModeContext = createContext<ModeContextValue | null>(null);

function isRole(value: string | null | undefined): value is Role {
  return value === "recruiter" || value === "designer" || value === "engineer";
}

function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string | null) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {
    // Storage unavailable (e.g. private mode). The mode still works for this page view.
  }
}

export function ModeProvider({ children }: { children: ReactNode }) {
  const [isAi, setIsAi] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [changeCount, setChangeCount] = useState(0);

  // Restore the session, or apply ?view=recruiter|designer|engineer (turns AI on for that role).
  // Reading sessionStorage and the URL is only possible after mount, so these setState calls are intended.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get("view");
    if (isRole(view)) {
      setIsAi(true);
      setRole(view);
      writeSession(MODE_KEY, "ai");
      writeSession(ROLE_KEY, view);
      params.delete("view");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
      );
      return;
    }
    if (readSession(MODE_KEY) === "ai") {
      setIsAi(true);
      const stored = readSession(ROLE_KEY);
      if (isRole(stored)) setRole(stored);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const setAi = useCallback(
    (on: boolean) => {
      setChangeCount((c) => c + 1);
      if (on) {
        setIsAi(true);
        writeSession(MODE_KEY, "ai");
        // Ask who is visiting when AI turns on without a role yet.
        setDialogOpen(role === null);
      } else {
        setIsAi(false);
        setRole(null);
        setDialogOpen(false);
        writeSession(MODE_KEY, null);
        writeSession(ROLE_KEY, null);
      }
    },
    [role],
  );

  const chooseRole = useCallback((next: Role) => {
    setChangeCount((c) => c + 1);
    setIsAi(true);
    setRole(next);
    setDialogOpen(false);
    writeSession(MODE_KEY, "ai");
    writeSession(ROLE_KEY, next);
  }, []);

  const openRoleDialog = useCallback(() => setDialogOpen(true), []);
  const closeRoleDialog = useCallback(() => setDialogOpen(false), []);

  const value = useMemo<ModeContextValue>(
    () => ({
      isAi,
      role,
      activeView: isAi && role ? role : "human",
      dialogOpen,
      changeCount,
      setAi,
      chooseRole,
      openRoleDialog,
      closeRoleDialog,
    }),
    [isAi, role, dialogOpen, changeCount, setAi, chooseRole, openRoleDialog, closeRoleDialog],
  );

  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export function useMode(): ModeContextValue {
  const ctx = useContext(ModeContext);
  if (!ctx) throw new Error("useMode must be used inside ModeProvider");
  return ctx;
}
