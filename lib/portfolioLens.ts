export type WorkLens = "product" | "shipped" | "ai-explorations";

const WORK_LENS_LIST: WorkLens[] = ["product", "shipped", "ai-explorations"];

/** Valid lens query param for deep-linking back to the Work section from case studies (e.g. `/scout?lens=shipped`). */
export function parseWorkLensParam(value: string | null | undefined): WorkLens | null {
  if (!value) return null;
  /** Legacy tab slug — map to the renamed AI explorations filter. */
  if (value === "ai-builds") return "ai-explorations";
  /** Legacy Research filter — fall back to Product. */
  if (value === "research") return "product";
  return (WORK_LENS_LIST as string[]).includes(value) ? (value as WorkLens) : null;
}

/**
 * Which project ids appear for each Work filter (order preserved).
 * - product: Wroteback, CashForCars, SafeYelli, Google Pay, Automatic top-up, Scout
 * - shipped: Wroteback, Scout (Chrome extension, Web Store), Google Pay, SafeYelli (live product)
 * - ai-explorations: Direct Manipulation
 */
const VISIBLE_IDS: Record<WorkLens, number[]> = {
  product: [13, 11, 1, 5, 14, 9],
  shipped: [13, 9, 5, 1],
  "ai-explorations": [12],
};

export function lensProjectCount(lens: WorkLens): number {
  return VISIBLE_IDS[lens].length;
}

export function projectsForLens<T extends { id: number }>(list: T[], lens: WorkLens): T[] {
  const ids = VISIBLE_IDS[lens];
  const byId = new Map(list.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is T => p !== undefined);
}
