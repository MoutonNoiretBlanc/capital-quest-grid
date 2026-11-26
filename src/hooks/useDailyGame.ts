import { useCallback, useEffect, useState } from "react";
import type { Capital, DailyGrid, GameState } from "@/types/capital";
import { applyAnswer, freshState, type AnswerResult } from "@/lib/gameData";

const key = (date: string) => `capitalgrid:${date}`;

function loadState(date: string): GameState {
  try {
    const raw = localStorage.getItem(key(date));
    if (raw) {
      const s = JSON.parse(raw) as GameState;
      if (s && Array.isArray(s.cells) && Array.isArray(s.usedCapitals)) return s;
    }
  } catch {
    // ignore
  }
  return freshState(date);
}

export function useDailyGame(grid: DailyGrid, capitals: Capital[]) {
  const [state, setState] = useState<GameState>(() => loadState(grid.date));

  useEffect(() => {
    try {
      localStorage.setItem(key(state.date), JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const submitAnswer = useCallback(
    (row: number, col: number, capitalId: number): AnswerResult => {
      const capital = capitals.find((c) => c.id === capitalId);
      if (!capital) return { ok: false, message: "Capitale inconnue" };
      const { state: next, result } = applyAnswer(state, grid, row, col, capital);
      setState(next);
      return result;
    },
    [state, grid, capitals]
  );

  return { state, submitAnswer };
}
