/**
 * All copy for the Human / AI modes lives here so it can be edited without touching components.
 * Keep dashes out of copy (use commas, colons, or periods instead).
 */

export type Role = "recruiter" | "designer" | "engineer";
/** "human" is the default view; a role is only used when AI mode is on. */
export type ViewKey = "human" | Role;

export const ROLE_LABEL: Record<Role, string> = {
  recruiter: "Recruiter",
  designer: "Designer",
  engineer: "Engineer",
};

/** Homepage hero headline in Human mode. */
export const HUMAN_HEADLINE =
  "Kanishka Balaji is a product designer with strengths in interaction design, validated through rigorous research.";

export type Greeting = { word: string; line: string; sub: string };

/**
 * AI mode greeting: "Hi, {word}," on line 1, `line` on line 2, `sub` underneath.
 * `none` is used when AI mode is on but no role has been picked.
 */
export const GREETING: Record<Role | "none", Greeting> = {
  none: {
    word: "there",
    line: "what are you looking for?",
    sub: "Pick who you are above, or ask me anything.",
  },
  recruiter: {
    word: "recruiter",
    line: "here’s the impact first.",
    sub: "Product designer for AI products. 10M+ users at Telefónica, a startup shipped in 2 weeks, and open to full-time roles in New York.",
  },
  designer: {
    word: "designer",
    line: "here’s how I think.",
    sub: "I start with research and end in the details: replays, interviews, tests, then the edge cases most people skip.",
  },
  engineer: {
    word: "engineer",
    line: "here’s what I’ve shipped.",
    sub: "I design in code. Next.js, the Claude and Gemini APIs, MCP, and Cursor every day.",
  },
};

export const ROLE_MENU = {
  label: "Choose who is visiting",
  off: "Turn off AI mode",
};

/**
 * Work cards shown first for each role, in order, with their tagline.
 * Any Work card not listed here follows in the normal (human) order.
 * Ids match the `projects` array in components/Projects.tsx.
 */
export const ROLE_ORDER: Record<Role, { id: number; tagline: string }[]> = {
  recruiter: [
    {
      id: 5,
      tagline: "Telefónica flows for 10M+ customers, +25% task completion",
    },
    { id: 13, tagline: "AI job-search platform, shipped in 2 weeks" },
    { id: 11, tagline: "Fixed a funnel where 9.6% of 275K users got an offer" },
    { id: 1, tagline: "15K+ users, +40% engagement" },
  ],
  designer: [
    { id: 11, tagline: "25+ replays, 4 interviews, 5 tests, 4 principles" },
    { id: 1, tagline: "A design system built from 50+ field sessions" },
    { id: 14, tagline: "Rules, errors and hints, designed on purpose" },
    { id: 5, tagline: "Explaining a hand-off before it happens" },
  ],
  engineer: [
    { id: 13, tagline: "Next.js · Claude API, shipped in 2 weeks" },
    { id: 9, tagline: "Gemini API, Chrome Web Store in 2 days" },
    { id: 12, tagline: "Edit live UI, save it back to code" },
    { id: 3, tagline: "Claude API study assistant" },
  ],
};

/** Every role a visitor can pick, in menu order. */
export const ROLES: Role[] = ["recruiter", "designer", "engineer"];

export type RoleReply = {
  id: string;
  label: string;
  /** The role this reply sets. `null` means no role: just close the dialog. */
  role: Role | null;
  /** What I say back once this reply is picked, before the dialog closes. */
  followUp: string;
};

/** The short chat from me that opens when AI mode turns on with no role set. */
export const ROLE_CHAT = {
  name: "Kanishka",
  status: "open to work",
  closeLabel: "Close",
  /** The dialog's accessible name. */
  label: "Who am I talking to?",
  intro:
    "Hi, I’m Kanishka. Quick question before I tidy up my portfolio for you: who am I talking to?",
  replies: [
    {
      id: "recruiter",
      label: "I’m hiring",
      role: "recruiter",
      followUp:
        "Oh, hi! Thanks for stopping by. I’ll show you my strongest work first, and you can ask me anything about my experience or the roles I’m looking for.",
    },
    {
      id: "designer",
      label: "I’m a designer too",
      role: "designer",
      followUp:
        "Hello, fellow designer! I’ll lead with my process and research, so you can see how I think. Ask me anything, I love talking shop.",
    },
    {
      id: "engineer",
      label: "I’m an engineer",
      role: "engineer",
      followUp:
        "Hey, welcome! I’ll start with what I’ve built and how it works under the hood. Ask me anything about the tools or tradeoffs.",
    },
    {
      id: "browsing",
      label: "Just looking around",
      role: null,
      followUp:
        "Love that, make yourself at home. I’ll keep things easy to browse, and I’m here if you want to ask me anything.",
    },
  ] as RoleReply[],
};

export type ChatChip = { id: string; question: string };

/** Suggested questions in the chat panel. KB answers them live through /api/ask. */
export const CHAT_CHIPS: Record<Role, ChatChip[]> = {
  recruiter: [
    { id: "roles", question: "What roles are you looking for?" },
    { id: "strongest", question: "What's your strongest project?" },
    { id: "resume", question: "Can I get your resume?" },
  ],
  designer: [
    { id: "research", question: "How do you run research?" },
    { id: "redo", question: "What would you redo in a past project?" },
    { id: "errors", question: "How do you handle errors?" },
  ],
  engineer: [
    { id: "stack", question: "What's your stack?" },
    { id: "scout-ship", question: "How did you ship Scout in 2 days?" },
    { id: "code", question: "Can I see the code?" },
  ],
};

export const CHAT_PLACEHOLDER = "Ask anything about my work";

/** First bubble in the chat panel. */
export const CHAT_INTRO =
  "Hi, I’m Kanishka. Ask me about my work, or tap a question below.";

/** Shown if the request fails before the server can answer (for example, no network). */
export const CHAT_ERROR =
  "Something broke on my end. Email me at kanishkabalaji2002@gmail.com and I'll answer myself.";
