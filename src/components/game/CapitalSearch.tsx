import { useState } from "react";
import { Search } from "lucide-react";
import { searchCapitals } from "@/lib/gameData";
import { flagImgSrc } from "@/lib/countryFlags";
import type { Capital } from "@/types/capital";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CapitalSearchProps {
  capitals: Capital[];
  onSelect: (capital: Capital) => void;
  excluded?: number[];
  autoFocus?: boolean;
}

export function CapitalSearch({ capitals, onSelect, excluded = [], autoFocus }: CapitalSearchProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = searchCapitals(capitals, query, excluded, 8);

  const handleSelect = (cap: Capital) => {
    setQuery("");
    onSelect(cap);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results.length > 0) {
      e.preventDefault();
      handleSelect(results[active] ?? results[0]);
    }
  };

  return (
    <div className="w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
        <Input
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Tape une capitale…"
          className="rounded-sm border-border/80 pl-9 font-sans text-sm"
        />
      </div>
      {results.length > 0 && (
        <ul className="mt-2 max-h-64 overflow-y-auto rounded-sm border border-border/80 bg-popover">
          {results.map((cap, i) => (
            <li key={cap.id}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => handleSelect(cap)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition-colors",
                  i === active && "bg-secondary"
                )}
              >
                <span className="flex items-center gap-2">
                  {flagImgSrc(cap.iso) && (
                    <img
                      src={flagImgSrc(cap.iso)}
                      srcSet={`${flagImgSrc(cap.iso, 20)} 1x, ${flagImgSrc(cap.iso, 40)} 2x`}
                      width={16}
                      height={12}
                      alt=""
                      aria-hidden
                      className="inline-block h-3 w-auto rounded-[2px] shadow-[0_0_0_1px_hsl(var(--border))]"
                      loading="lazy"
                    />
                  )}
                  <span className="font-display font-semibold">{cap.name}</span>
                </span>
                <span className="font-mono text-xs text-muted-foreground">{cap.country}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {query.trim() && results.length === 0 && (
        <p className="mt-2 px-1 font-mono text-xs text-muted-foreground">Aucune capitale trouvée.</p>
      )}
    </div>
  );
}
