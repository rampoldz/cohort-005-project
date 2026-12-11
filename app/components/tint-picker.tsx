import { useEffect, useState } from "react";
import { Ban } from "lucide-react";
import { ROYGBIV, type AccentColour } from "~/modules/rainbow";
import { TINT_STORAGE_KEY, applyTint, parseTint } from "~/modules/tint";
import { cn } from "~/lib/utils";

const SWATCH =
  "flex size-4 shrink-0 items-center justify-center rounded-full ring-offset-2 ring-offset-background transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const CHOSEN = "ring-2 ring-foreground";

export function TintPicker({ className }: { className?: string }) {
  const [tint, setTint] = useState<AccentColour | null>(null);

  useEffect(() => {
    setTint(parseTint(document.documentElement.dataset.tint));
  }, []);

  function choose(next: AccentColour | null) {
    setTint(next);
    applyTint(document.documentElement, next);
    try {
      if (next) localStorage.setItem(TINT_STORAGE_KEY, next.name);
      else localStorage.removeItem(TINT_STORAGE_KEY);
    } catch {}
  }

  return (
    <fieldset className={cn("flex items-center gap-1.5", className)}>
      <legend className="sr-only">Tint</legend>
      <button
        type="button"
        onClick={() => choose(null)}
        aria-pressed={tint === null}
        aria-label="No Tint"
        title="No Tint"
        className={cn(
          SWATCH,
          "border border-border bg-background text-muted-foreground",
          tint === null && CHOSEN
        )}
      >
        <Ban className="size-3" />
      </button>
      {ROYGBIV.map((colour) => (
        <button
          key={colour.name}
          type="button"
          onClick={() => choose(colour)}
          aria-pressed={tint === colour}
          aria-label={`${colour.name} Tint`}
          title={`${colour.name[0].toUpperCase()}${colour.name.slice(1)} Tint`}
          style={{ backgroundColor: colour.dark }}
          className={cn(SWATCH, tint === colour && CHOSEN)}
        />
      ))}
    </fieldset>
  );
}
