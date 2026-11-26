import { forwardRef, useState } from "react";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { CapitalSearch } from "./CapitalSearch";
import { cn } from "@/lib/utils";
import { flagImgSrc } from "@/lib/countryFlags";
import type { Capital, CellState, Condition } from "@/types/capital";
import { countAvailable, type AnswerResult } from "@/lib/gameData";
import { toast } from "sonner";

interface GridCellProps {
  cell: CellState;
  rowCond: Condition;
  colCond: Condition;
  disabled: boolean;
  usedCapitals: number[];
  capitals: Capital[];
  validIds: number[];
  lineComplete?: boolean;
  onSubmit: (capitalId: number) => AnswerResult;
  onValidated?: () => void;
}

export const GridCell = forwardRef<HTMLDivElement, GridCellProps>(function GridCell(
  { cell, rowCond, colCond, disabled, usedCapitals, capitals, validIds, lineComplete, onSubmit, onValidated },
  ref
) {
  const [open, setOpen] = useState(false);
  const [shake, setShake] = useState(false);

  const handleSelect = (cap: Capital) => {
    const result = onSubmit(cap.id);
    setOpen(false);
    if (result.ok) {
      onValidated?.();
      toast.success(cap.name, { description: result.message, duration: 2200 });
    } else {
      toast.error(result.message);
      setShake(true);
      setTimeout(() => setShake(false), 400);
    }
  };

  if (cell.status === "filled") {
    return (
      <div
        ref={ref}
        data-filled="true"
        data-complete={lineComplete ? "true" : "false"}
        style={
          {
            ["--cell-accent" as string]: "hsl(var(--c-europe))",
          } as React.CSSProperties
        }
        className="cg-cell relative aspect-square animate-fade-up"
      >
        {/* Validation glow only — text & score are clean */}

        <div className="relative z-[1] flex h-full flex-col items-center justify-center gap-1 px-3 text-center">
          <p className="font-display text-sm font-semibold leading-tight text-foreground sm:text-[15px]">
            {cell.capitalName}
          </p>
          <p className="flex items-center justify-center gap-1.5 text-[10px] leading-tight text-muted-foreground/80 sm:text-[11px]">
            <span>{cell.country}</span>
            {flagImgSrc(cell.iso) && (
              <img
                src={flagImgSrc(cell.iso)}
                srcSet={`${flagImgSrc(cell.iso, 20)} 1x, ${flagImgSrc(cell.iso, 40)} 2x`}
                width={16}
                height={12}
                alt=""
                aria-hidden
                className="inline-block h-3 w-auto rounded-[2px] shadow-[0_0_0_1px_hsl(var(--border))]"
                loading="lazy"
              />
            )}
          </p>
        </div>

        <span className="cg-score">+{cell.score} pts</span>
      </div>
    );
  }

  return (
    <>
      <div
        ref={ref}
        data-disabled={disabled ? "true" : "false"}
        className={cn(
          "cg-cell aspect-square",
          shake && "animate-shake",
          disabled && "opacity-50"
        )}
      >
        <span className="cg-hover-circle" aria-hidden />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen(true)}
          aria-label={`Saisir capitale pour ${rowCond.label} et ${colCond.label}`}
          className={cn(
            "relative z-[1] flex h-full w-full items-center justify-center",
            "text-muted-foreground/50 transition-colors duration-300",
            "hover:text-foreground/70",
            "focus-visible:outline-none focus-visible:text-foreground/80",
            "disabled:cursor-not-allowed"
          )}
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-sm border-border/80 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-medium">
              Quelle capitale ?
            </DialogTitle>
            <DialogDescription className="font-mono text-[11px] uppercase tracking-widest">
              {rowCond.label} <span className="text-foreground/40">×</span>{" "}
              {colCond.label}
            </DialogDescription>
            <p className="font-mono text-[11px] text-muted-foreground">
              {(() => {
                const n = countAvailable(validIds, usedCapitals);
                return `${n} réponse${n > 1 ? "s" : ""} encore disponible${n > 1 ? "s" : ""}`;
              })()}
            </p>
          </DialogHeader>
          <CapitalSearch autoFocus capitals={capitals} onSelect={handleSelect} excluded={usedCapitals} />
        </DialogContent>
      </Dialog>
    </>
  );
});
