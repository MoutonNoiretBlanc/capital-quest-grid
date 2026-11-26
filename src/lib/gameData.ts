import type { Capital, CellState, Condition, DailyGrid, GameState } from "@/types/capital";

export const MAX_LIVES = 3;
export const SCORING = { LINE_BONUS: 50, GRID_BONUS: 200, LIFE_BONUS: 25 } as const;

/** minuscules, sans accents, sans espaces, tirets ni apostrophes */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s\-'’]/g, "");
}

export function searchCapitals(
  capitals: Capital[],
  query: string,
  excludedIds: number[],
  limit = 8
): Capital[] {
  const q = normalize(query);
  if (!q) return [];
  const out: Capital[] = [];
  for (const c of capitals) {
    if (excludedIds.includes(c.id)) continue;
    if (c.search.some((k) => normalize(k).includes(q))) out.push(c);
    if (out.length >= limit) break;
  }
  return out;
}

/** Date du jour AAAA-MM-JJ en fuseau Europe/Paris. */
export function parisDateString(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function countAvailable(validIds: number[], usedIds: number[]): number {
  return validIds.filter((id) => !usedIds.includes(id)).length;
}

interface RawCriterion { id: string; label: string; ids?: number[] }
interface RawGrid {
  date: string;
  rows: (string | Condition)[];
  cols: (string | Condition)[];
  cells?: number[][][];
  difficulte?: string;
}
export interface RawGrids { grids: RawGrid[] }

/** Construit la grille ; accepte rows/cols en objets {id,label} ou en id (résolus via criteria.json). */
export function resolveGrid(raw: RawGrid, criteria: RawCriterion[] = []): DailyGrid {
  const byId = new Map(criteria.map((c) => [c.id, c]));
  const cond = (x: string | Condition): Condition =>
    typeof x === "string" ? { id: x, label: byId.get(x)?.label ?? x } : { id: x.id, label: x.label };
  let cells = raw.cells;
  if (!cells) {
    const ids = (x: string | Condition) => byId.get(typeof x === "string" ? x : x.id)?.ids ?? [];
    cells = raw.rows.map((r) => raw.cols.map((c) => ids(r).filter((id) => ids(c).includes(id))));
  }
  return {
    date: raw.date,
    rows: raw.rows.map(cond),
    cols: raw.cols.map(cond),
    cells,
    difficulte: raw.difficulte,
  };
}

export function emptyCells(): CellState[][] {
  return Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => ({ status: "empty" as const }))
  );
}

export function freshState(date: string): GameState {
  return { date, cells: emptyCells(), lives: MAX_LIVES, score: 0, status: "playing", usedCapitals: [] };
}

export interface AnswerResult { ok: boolean; message: string; points?: number; bonus?: number }

/** Applique une réponse : renvoie le nouvel état et le message à afficher. */
export function applyAnswer(
  state: GameState,
  grid: DailyGrid,
  row: number,
  col: number,
  capital: Capital
): { state: GameState; result: AnswerResult } {
  if (state.status !== "playing" || state.cells[row][col].status === "filled") {
    return { state, result: { ok: false, message: "Action impossible" } };
  }
  const valid =
    grid.cells[row][col].includes(capital.id) && !state.usedCapitals.includes(capital.id);
  if (!valid) {
    const lives = state.lives - 1;
    return {
      state: { ...state, lives, status: lives <= 0 ? "lost" : state.status },
      result: { ok: false, message: "Mauvaise réponse" },
    };
  }
  const cells = state.cells.map((r) => r.map((c) => ({ ...c })));
  cells[row][col] = {
    status: "filled",
    capitalId: capital.id,
    capitalName: capital.name,
    country: capital.country,
    iso: capital.iso,
    score: capital.points,
  };
  const rowDone = cells[row].every((c) => c.status === "filled");
  const colDone = cells.every((r) => r[col].status === "filled");
  const won = cells.flat().every((c) => c.status === "filled");
  let bonus = 0;
  const parts: string[] = [];
  if (rowDone) { bonus += SCORING.LINE_BONUS; parts.push(`ligne +${SCORING.LINE_BONUS}`); }
  if (colDone) { bonus += SCORING.LINE_BONUS; parts.push(`colonne +${SCORING.LINE_BONUS}`); }
  if (won) {
    bonus += SCORING.GRID_BONUS;
    parts.push(`grille +${SCORING.GRID_BONUS}`);
    const lifeBonus = state.lives * SCORING.LIFE_BONUS;
    if (lifeBonus > 0) { bonus += lifeBonus; parts.push(`vies +${lifeBonus}`); }
  }
  return {
    state: {
      ...state,
      cells,
      score: state.score + capital.points + bonus,
      usedCapitals: [...state.usedCapitals, capital.id],
      status: won ? "won" : state.status,
    },
    result: {
      ok: true,
      message: [`+${capital.points} pts`, ...parts].join(" · "),
      points: capital.points,
      bonus,
    },
  };
}
