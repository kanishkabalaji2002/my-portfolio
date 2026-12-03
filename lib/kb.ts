import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Everything KanishkAI knows lives in one file, content/kb/prompt.md: the rules, "# My answers"
 * and "# My projects". This module reads it and does two jobs with simple word overlap:
 *
 * 1. buildSystemPrompt: picks the rules plus the answers and project notes that fit the
 *    visitor's question, so a request to the model stays small (Groq's free tier allows
 *    8,000 tokens a minute, and the whole file is much bigger than that).
 * 2. answerFor: the no-AI fallback. It returns the closest written answer as is, and is
 *    used when the model can't be reached, so the chat never breaks.
 */

export type KbRole = "recruiter" | "designer" | "engineer";

export type KbEntry = { section: string; question: string; answer: string };

export const FALLBACK_TEXT =
  "I don't know that one yet. Email me at kanishkabalaji2002@gmail.com and I'll answer myself.";

/**
 * KB answers only when at least this share of the question's meaningful words appear in the
 * written entry. Words KB has never seen count against it, so "Copart" or "cats" can't be
 * ignored and leave just "project" to match.
 */
const MIN_COVERAGE = 0.5;

const SECTION_ROLE: Record<string, KbRole> = {
  Recruiters: "recruiter",
  "Designers and hiring managers": "designer",
  "Engineers and PMs": "engineer",
};

const STOP_WORDS = new Set(
  (
    "a an the is are am be been being do does did you your yours i me my mine to of in on " +
    "for how what and or it its this that with at about can could would will so if there any " +
    "just as by from we our us they them their he she was were has have had get " +
    "s t d m re ve ll don't it's i'm what's that's there's talking run"
  ).split(" "),
);

/** Different words people use for the same thing. Values are final tokens (not stemmed). */
const SYNONYMS: Record<string, string> = {
  cv: "resume",
  resumes: "resume",
  pay: "salary",
  salaries: "salary",
  compensation: "salary",
  money: "salary",
  sponsor: "visa",
  sponsorship: "visa",
  sponsored: "visa",
  h1b: "visa",
  opt: "visa",
  immigration: "visa",
  begin: "start",
  starting: "start",
  started: "start",
  available: "start",
  availability: "start",
  tech: "stack",
  technology: "stack",
  technologies: "stack",
  framework: "stack",
  frameworks: "stack",
  language: "stack",
  languages: "stack",
  llm: "ai",
  llms: "ai",
  claude: "ai",
  gemini: "ai",
  chatgpt: "ai",
  openai: "ai",
  anthropic: "ai",
  relocate: "relocate",
  relocation: "relocate",
  relocating: "relocate",
  move: "relocate",
  moving: "relocate",
  interview: "call",
  meet: "call",
  meeting: "call",
  chat: "call",
  talk: "call",
  person: "ai",
  human: "ai",
  robot: "ai",
  bot: "ai",
  really: "real",
  type: "question",
  typed: "question",
  lived: "live",
  living: "live",
  based: "live",
  schedule: "call",
  contact: "email",
  reach: "email",
  school: "education",
  university: "education",
  uw: "education",
  degree: "education",
  masters: "education",
  master: "education",
  college: "education",
  study: "education",
  studied: "education",
  reference: "reference",
  referee: "reference",
  referees: "reference",
  coding: "code",
  coded: "code",
  github: "code",
  repo: "code",
  repository: "code",
  workflow: "process",
  confidential: "nda",
  hybrid: "remote",
  onsite: "remote",
  freelance: "contract",
  contractor: "contract",
  years: "experience",
  experienced: "experience",
};

function stem(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

/** Lowercase words with stop words removed, synonyms applied and plurals trimmed. */
export function tokenize(text: string): string[] {
  const words = text.replace(/[\u2018\u2019]/g, "'").toLowerCase().split(/[^\p{L}\p{N}]+/u);
  const out: string[] = [];
  for (const word of words) {
    if (!word || STOP_WORDS.has(word)) continue;
    const mapped = SYNONYMS[word];
    if (mapped) {
      out.push(mapped);
      continue;
    }
    const stemmed = stem(word);
    if (!STOP_WORDS.has(stemmed)) out.push(stemmed);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Load prompt.md once per server instance.
// ---------------------------------------------------------------------------

let sourceCache: string | null = null;

function loadSource(): string {
  if (sourceCache === null) {
    sourceCache = readFileSync(path.join(process.cwd(), "content", "kb", "prompt.md"), "utf8");
  }
  return sourceCache;
}

/** prompt.md split into its three parts: the rules, the answers and the project notes. */
function loadSections(): { rules: string; answers: string; projects: string } {
  const source = loadSource();
  const answersAt = source.indexOf("# My answers");
  const projectsAt = source.indexOf("# My projects");
  if (answersAt === -1 || projectsAt === -1) return { rules: source.trim(), answers: "", projects: "" };
  return {
    rules: source.slice(0, answersAt).trim(),
    answers: source.slice(answersAt, projectsAt),
    projects: source.slice(projectsAt),
  };
}

export function parseEntries(source: string): KbEntry[] {
  const lines = source.split(/\r?\n/);
  const entries: KbEntry[] = [];
  let section = "";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith("## ")) {
      section = line.slice(3).trim();
      continue;
    }
    if (!line.startsWith("Q: ")) continue;

    const question = line.slice(3).trim();
    let j = i + 1;
    while (j < lines.length && lines[j].trim() === "") j++;
    const answerLine = (lines[j] ?? "").trim();
    if (!answerLine.startsWith("A: ")) continue;

    const answer = answerLine.slice(3).trim();
    if (question && answer) entries.push({ section, question, answer });
    i = j;
  }
  return entries;
}

type Index = {
  entries: KbEntry[];
  questionTokens: Set<string>[];
  answerTokens: Set<string>[];
  weight: Map<string, number>;
};

/**
 * Project entries come from the "# My projects" part of prompt.md. Each "## Name" block
 * becomes one entry. Lab bullets become their own entries, so each one can be found.
 */
export function parseProjects(source: string): KbEntry[] {
  const start = source.indexOf("# My projects");
  if (start === -1) return [];
  const blocks = source.slice(start).split(/^## /m).slice(1);
  const entries: KbEntry[] = [];

  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    const name = lines[0].trim();
    const pathLine = lines.find((l) => l.startsWith("Path: "));
    const route = pathLine ? pathLine.slice(6).trim() : "";
    const body = lines
      .slice(1)
      .filter((l) => l.trim() !== "" && !l.startsWith("Path: "));

    const bullets = body.filter((l) => l.startsWith("- ")).map((l) => l.slice(2).trim());
    const prose = body.filter((l) => !l.startsWith("- ")).join(" ").trim();

    if (bullets.length > 0) {
      if (prose) entries.push({ section: "Projects", question: name, answer: prose });
      for (const bullet of bullets) {
        entries.push({ section: "Projects", question: bullet.split(": ")[0], answer: bullet });
      }
      continue;
    }

    const link = route ? ` [Open the case study](${route}).` : "";
    entries.push({ section: "Projects", question: name, answer: `${prose}${link}` });
  }
  return entries;
}

let indexCache: Index | null = null;

function getIndex(): Index {
  if (indexCache) return indexCache;

  const { answers } = loadSections();
  const prompt = loadSource();
  const entries = [...parseEntries(answers), ...parseProjects(prompt)];
  const questionTokens = entries.map((e) => new Set(tokenize(e.question)));
  const answerTokens = entries.map((e) => new Set(tokenize(e.answer)));

  // Rarer words count more. Each entry counts once per word, across question and answer.
  const df = new Map<string, number>();
  entries.forEach((_, i) => {
    for (const t of new Set([...questionTokens[i], ...answerTokens[i]])) {
      df.set(t, (df.get(t) ?? 0) + 1);
    }
  });
  const weight = new Map<string, number>();
  for (const [t, n] of df) weight.set(t, Math.log(1 + entries.length / n));

  indexCache = { entries, questionTokens, answerTokens, weight };
  return indexCache;
}

export type Match = { entry: KbEntry; score: number };

/** The written entry that best fits the question, or null if nothing is close enough. */
export function findMatch(question: string, role: KbRole | null): Match | null {
  const index = getIndex();
  const query = [...new Set(tokenize(question))];
  if (query.length === 0) return null;
  const unknownWeight = Math.log(1 + index.entries.length);
  const queryWeight = query.reduce((sum, t) => sum + (index.weight.get(t) ?? unknownWeight), 0);

  let best: (Match & { coverage: number }) | null = null;
  for (let i = 0; i < index.entries.length; i++) {
    const entry = index.entries[i];
    let qHit = 0;
    let aHit = 0;
    let matched = 0;
    let questionHit = false;
    for (const t of query) {
      const w = index.weight.get(t) ?? unknownWeight;
      if (index.questionTokens[i].has(t)) {
        qHit += w;
        matched += w;
        questionHit = true;
      } else if (index.answerTokens[i].has(t)) {
        aHit += w;
        matched += w;
      }
    }
    if (!questionHit) continue;

    // Matching the written question counts double. A small boost prefers the visitor's own section.
    const boost = role && SECTION_ROLE[entry.section] === role ? 0.5 : 0;
    const score = 2 * qHit + aHit + boost;
    if (!best || score > best.score) {
      best = { entry, score, coverage: matched / queryWeight };
    }
  }

  if (!best || best.coverage < MIN_COVERAGE) return null;
  return { entry: best.entry, score: best.score };
}

/** The text KB shows for a question. */
export function answerFor(question: string, role: KbRole | null): string {
  return findMatch(question, role)?.entry.answer ?? FALLBACK_TEXT;
}

// ---------------------------------------------------------------------------
// Context for the model: the rules plus only the parts of prompt.md that fit the question.
// ---------------------------------------------------------------------------

export type ChatTurn = { role: "user" | "assistant"; content: string };

type ProjectBlock = { name: string; path: string; text: string };

/** How many written answers and project notes go to the model with each question. */
const MAX_ANSWERS = 6;
const MAX_PROJECTS = 2;
/** Shown when a question matches almost nothing, so the model always has a way in. */
const BASELINE_QUESTIONS = [
  "Tell me about yourself.",
  "Can you sum up your experience in 30 seconds?",
  "What kind of role are you looking for?",
];
const MIN_ANSWERS = 3;
/** A project is included when its name matches, or this share of the question's words appear in it. */
const PROJECT_COVERAGE = 0.4;
/** A follow-up this short ("tell me more", "what was the hardest part?") keeps the last project in play. */
const FOLLOW_UP_TOKENS = 4;

function parseProjectBlocks(source: string): ProjectBlock[] {
  const start = source.indexOf("# My projects");
  if (start === -1) return [];
  return source
    .slice(start)
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const lines = block.split(/\r?\n/);
      const pathLine = lines.find((l) => l.startsWith("Path: "));
      return { name: lines[0].trim(), path: pathLine ? pathLine.slice(6).trim() : "", text: block.trim() };
    });
}

type Retrieval = {
  answers: KbEntry[];
  answerTitle: Set<string>[];
  answerBody: Set<string>[];
  projects: ProjectBlock[];
  projectTitle: Set<string>[];
  projectBody: Set<string>[];
  weight: Map<string, number>;
  unknownWeight: number;
};

let retrievalCache: Retrieval | null = null;

function getRetrieval(): Retrieval {
  if (retrievalCache) return retrievalCache;

  const { answers: answerSource } = loadSections();
  const answers = parseEntries(answerSource);
  const projects = parseProjectBlocks(loadSource());

  const answerTitle = answers.map((e) => new Set(tokenize(e.question)));
  const answerBody = answers.map((e) => new Set(tokenize(e.answer)));
  const projectTitle = projects.map((p) => new Set(tokenize(p.name)));
  const projectBody = projects.map((p) => new Set(tokenize(p.text)));

  const df = new Map<string, number>();
  const count = (title: Set<string>, body: Set<string>) => {
    for (const t of new Set([...title, ...body])) df.set(t, (df.get(t) ?? 0) + 1);
  };
  answers.forEach((_, i) => count(answerTitle[i], answerBody[i]));
  projects.forEach((_, i) => count(projectTitle[i], projectBody[i]));

  const total = answers.length + projects.length;
  const weight = new Map<string, number>();
  for (const [t, n] of df) weight.set(t, Math.log(1 + total / n));

  retrievalCache = {
    answers,
    answerTitle,
    answerBody,
    projects,
    projectTitle,
    projectBody,
    weight,
    unknownWeight: Math.log(1 + total),
  };
  return retrievalCache;
}

/** Word overlap between a question and one document: title hits count double. */
function overlap(
  r: Retrieval,
  query: Set<string>,
  title: Set<string>,
  body: Set<string>,
): { score: number; matched: number; titleHit: boolean } {
  let score = 0;
  let matched = 0;
  let titleHit = false;
  for (const t of query) {
    const w = r.weight.get(t) ?? r.unknownWeight;
    if (title.has(t)) {
      score += 2 * w;
      matched += w;
      titleHit = true;
    } else if (body.has(t)) {
      score += w;
      matched += w;
    }
  }
  return { score, matched, titleHit };
}

function lastWithRole(messages: ChatTurn[], who: ChatTurn["role"], skip = 0): string | null {
  for (let i = messages.length - 1, seen = 0; i >= 0; i--) {
    if (messages[i].role !== who) continue;
    if (seen++ === skip) return messages[i].content;
  }
  return null;
}

/**
 * The system prompt for one question: the rules, the written answers and project notes
 * closest to what was asked (the previous question counts too, so follow-ups work), and the
 * visitor type. Roughly 3,000 to 4,000 tokens instead of the whole file.
 */
export function buildSystemPrompt(messages: ChatTurn[], role: KbRole | null): string {
  const r = getRetrieval();
  const { rules } = loadSections();

  const question = lastWithRole(messages, "user") ?? "";
  const previous = lastWithRole(messages, "user", 1);
  const reply = lastWithRole(messages, "assistant");

  const now = new Set(tokenize(question));
  const before = new Set(tokenize(previous ?? ""));

  // Answers: the current question counts fully, the one before it half as much.
  const ranked = r.answers
    .map((entry, i) => {
      const a = overlap(r, now, r.answerTitle[i], r.answerBody[i]).score;
      const b = overlap(r, before, r.answerTitle[i], r.answerBody[i]).score;
      const boost = role && SECTION_ROLE[entry.section] === role ? 0.5 : 0;
      return { entry, score: a + 0.5 * b > 0 ? a + 0.5 * b + boost : 0 };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, MAX_ANSWERS)
    .map((x) => x.entry);

  for (const q of BASELINE_QUESTIONS) {
    if (ranked.length >= MIN_ANSWERS) break;
    const entry = r.answers.find((e) => e.question === q);
    if (entry && !ranked.includes(entry)) ranked.push(entry);
  }

  // Projects: the ones the question is about, plus the one the last reply linked to when
  // the question is a short follow-up ("tell me more") or matches no project.
  const projectRank = r.projects
    .map((project, i) => {
      const hit = overlap(r, now, r.projectTitle[i], r.projectBody[i]);
      const queryWeight = [...now].reduce((s, t) => s + (r.weight.get(t) ?? r.unknownWeight), 0);
      const fits = hit.titleHit || (queryWeight > 0 && hit.matched / queryWeight >= PROJECT_COVERAGE);
      return { project, score: fits ? hit.score : 0 };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .map((x) => x.project);

  const projects = projectRank.slice(0, MAX_PROJECTS);
  const linkedPath = reply?.match(/\]\((\/[a-z-]+)\)/)?.[1];
  const linked = linkedPath ? r.projects.find((p) => p.path === linkedPath) : undefined;
  if (linked && !projects.includes(linked) && (projects.length === 0 || now.size <= FOLLOW_UP_TOKENS)) {
    projects.unshift(linked);
    projects.length = Math.min(projects.length, MAX_PROJECTS);
  }

  const parts = [rules, "# My answers"];
  parts.push(ranked.map((e) => `Q: ${e.question}\nA: ${e.answer}`).join("\n\n"));
  if (projects.length > 0) {
    parts.push("# My projects");
    parts.push(projects.map((p) => `## ${p.text}`).join("\n\n"));
  }
  // Models like to fill gaps. This keeps replies to what is written above, and no further.
  parts.push(
    "Use only what is written above. Do not add steps, mechanisms, reasons or details that are not in the text, even if they sound likely.",
  );
  parts.push(
    [
      "Format: no more than 4 sentences unless the visitor asks for more detail.",
      "Split the reply into short paragraphs of 1 or 2 sentences each, separated by a blank line. Put the link on its own last line.",
      "Write numbers exactly as they appear above, like 275,000 and 17%, with no space before the percent sign.",
      "If asked about the hardest part, a challenge, a conflict or what went wrong, answer from the problems, disagreements and trade-offs written above. Only say you don't know when none are written.",
    ].join(" "),
  );
  parts.push(`Visitor: ${role ?? "unknown"}`);
  return parts.join("\n\n");
}
