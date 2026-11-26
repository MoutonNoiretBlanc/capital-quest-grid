import { useEffect, useState } from "react";
import type { Capital, DailyGrid } from "@/types/capital";
import { parisDateString, resolveGrid, type RawGrids } from "@/lib/gameData";

type DataState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; capitals: Capital[]; grid: DailyGrid | null; date: string };

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} (${res.status})`);
  return res.json() as Promise<T>;
}

export function useGameData(): DataState {
  const [data, setData] = useState<DataState>({ status: "loading" });
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("date");
    const date = param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : parisDateString();
    let cancelled = false;
    (async () => {
      try {
        const [capitals, grids] = await Promise.all([
          getJson<Capital[]>("/data/capitals.json"),
          getJson<RawGrids>("/data/grids.json"),
        ]);
        const raw = grids.grids.find((g) => g.date === date);
        let grid: DailyGrid | null = null;
        if (raw) {
          const needsCriteria = !raw.cells || raw.rows.some((r) => typeof r === "string");
          const criteria = needsCriteria ? await getJson<{ id: string; label: string; ids: number[] }[]>("/data/criteria.json") : [];
          grid = resolveGrid(raw, criteria);
        }
        if (!cancelled) setData({ status: "ready", capitals, grid, date });
      } catch (e) {
        if (!cancelled)
          setData({ status: "error", message: `Impossible de charger les données du jeu : ${(e as Error).message}` });
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return data;
}
