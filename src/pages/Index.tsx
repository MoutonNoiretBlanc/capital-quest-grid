import { useEffect, useRef, useState } from "react";
import { GameHeader } from "@/components/game/GameHeader";
import { Board } from "@/components/game/Board";
import { EndGameDialog } from "@/components/game/EndGameDialog";
import { useDailyGame } from "@/hooks/useDailyGame";
import { useGameData } from "@/hooks/useGameData";
import { MAX_LIVES } from "@/lib/gameData";
import type { Capital, DailyGrid } from "@/types/capital";
import { Info } from "lucide-react";

function Game({ grid, capitals }: { grid: DailyGrid; capitals: Capital[] }) {
  const { state, submitAnswer } = useDailyGame(grid, capitals);
  const [endOpen, setEndOpen] = useState(false);
  const initiallyOver = useRef(state.status !== "playing");

  useEffect(() => {
    if (state.status !== "playing") {
      const t = setTimeout(() => setEndOpen(true), initiallyOver.current ? 0 : 600);
      return () => clearTimeout(t);
    }
  }, [state.status]);

  return (
    <div className="min-h-screen bg-background">
      <GameHeader lives={state.lives} maxLives={MAX_LIVES} score={state.score} date={grid.date} difficulty={grid.difficulte} />

      <main className="mx-auto max-w-4xl px-6 py-10 sm:py-16 text-justify">
        <div className="mb-10 flex items-start justify-between gap-6 sm:mb-14">
          <div className="max-w-xl">
            <h2 className="font-display text-xl font-medium leading-snug text-foreground sm:text-2xl">
              Trouvez la capitale à chaque intersection.
            </h2>
            <p className="mt-3 flex items-start gap-2 text-sm font-light leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
              <span>
                Chaque capitale doit satisfaire à la fois la condition de sa ligne
                et celle de sa colonne. Plus la ville est petite, plus elle rapporte.
              </span>
            </p>
          </div>
        </div>

        <Board grid={grid} state={state} capitals={capitals} onSubmit={submitAnswer} />

        <footer className="mt-20 border-t border-border/60 pt-6 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Une nouvelle grille chaque jour · {grid.date}
        </footer>
      </main>

      <EndGameDialog state={state} open={endOpen} onOpenChange={setEndOpen} />
    </div>
  );
}

function Notice({ text, date }: { text: string; date?: string }) {
  return (
    <div className="min-h-screen bg-background">
      <GameHeader lives={MAX_LIVES} maxLives={MAX_LIVES} score={0} date={date ?? ""} />
      <main className="mx-auto max-w-4xl px-6 py-24 text-center font-display text-lg text-muted-foreground">
        {text}
      </main>
    </div>
  );
}

const Index = () => {
  const data = useGameData();

  useEffect(() => {
    document.title = "Capital·Grid — Jeu quotidien des capitales";
  }, []);

  if (data.status === "loading") return <Notice text="Chargement de la grille…" />;
  if (data.status === "error") return <Notice text={data.message} />;
  if (!data.grid) return <Notice text="Pas de grille pour cette date" date={data.date} />;
  return <Game key={data.grid.date} grid={data.grid} capitals={data.capitals} />;
};

export default Index;
