export type Continent = "Europe" | "Asie" | "Afrique" | "Amérique" | "Océanie";

/** Une capitale de /data/capitals.json */
export interface Capital {
  id: number;
  name: string;
  country: string;
  flag: string;
  iso: string;
  local: string;
  points: number;
  alternative: boolean;
  search: string[];
}

export interface Condition {
  id: string;
  label: string;
}

export interface DailyGrid {
  date: string;
  rows: Condition[];
  cols: Condition[];
  /** cells[ligne][colonne] = id des capitales valides */
  cells: number[][][];
  difficulte?: string;
}

export type CellStatus = "empty" | "filled";

export interface CellState {
  status: CellStatus;
  capitalId?: number;
  capitalName?: string;
  country?: string;
  iso?: string;
  score?: number;
}

export interface GameState {
  date: string;
  cells: CellState[][];
  lives: number;
  score: number;
  status: "playing" | "won" | "lost";
  usedCapitals: number[];
}
