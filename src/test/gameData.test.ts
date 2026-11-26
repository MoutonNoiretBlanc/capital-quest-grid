import { describe, it, expect } from "vitest";
import { applyAnswer, freshState, normalize, searchCapitals, countAvailable } from "@/lib/gameData";
import type { Capital, DailyGrid } from "@/types/capital";

const cap = (id: number, points = 10, name = `C${id}`): Capital => ({
  id, name, country: "X", flag: "", iso: "fr", local: name, points, alternative: false, search: [normalize(name)],
});
const all = Array.from({ length: 9 }, (_, i) => cap(i, 10));
const grid: DailyGrid = {
  date: "2026-12-01", rows: [], cols: [],
  cells: [0, 1, 2].map((r) => [0, 1, 2].map((c) => [r * 3 + c])),
};

describe("rules", () => {
  it("wrong answer costs a life", () => {
    const { state, result } = applyAnswer(freshState("d"), grid, 0, 0, all[5]);
    expect(state.lives).toBe(2);
    expect(result.message).toBe("Mauvaise réponse");
  });
  it("third error ends the game", () => {
    let s = freshState("d");
    for (let i = 0; i < 3; i++) s = applyAnswer(s, grid, 0, 0, all[5]).state;
    expect(s.status).toBe("lost");
  });
  it("completing a row gives +50", () => {
    let s = freshState("d");
    s = applyAnswer(s, grid, 0, 0, all[0]).state;
    s = applyAnswer(s, grid, 0, 1, all[1]).state;
    const r = applyAnswer(s, grid, 0, 2, all[2]);
    expect(r.state.score).toBe(30 + 50);
    expect(r.result.message).toBe("+10 pts · ligne +50");
  });
  it("full grid: 6 lines x50 + 200 + 25 per life", () => {
    let s = freshState("d");
    s = applyAnswer(s, grid, 0, 0, all[8]).state; // one error -> 2 lives
    for (let i = 0; i < 9; i++) s = applyAnswer(s, grid, Math.floor(i / 3), i % 3, all[i]).state;
    expect(s.status).toBe("won");
    expect(s.score).toBe(90 + 300 + 200 + 50);
  });
  it("search matches inside the name, ignoring accents/dashes, max 8, excludes used", () => {
    const caps = [cap(1, 1, "Andorre-la-Vieille"), cap(2, 1, "Berlin")];
    expect(searchCapitals(caps, "LA VIE", []).map((c) => c.id)).toEqual([1]);
    expect(searchCapitals(caps, "erl", [2])).toEqual([]);
    expect(searchCapitals(all, "c", []).length).toBe(8);
  });
  it("available count excludes placed capitals", () => {
    expect(countAvailable([1, 2, 3], [2])).toBe(2);
  });
});
