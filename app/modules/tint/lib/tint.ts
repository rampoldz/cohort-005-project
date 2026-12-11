import { ROYGBIV, type AccentColour } from "~/modules/rainbow";
import { oklchHue } from "./oklch";

export const TINT_STORAGE_KEY = "cadence-tint";

export type TintTarget = {
  dataset: DOMStringMap;
  style: {
    setProperty(name: string, value: string): void;
    removeProperty(name: string): string;
  };
};

export function parseTint(
  value: string | null | undefined
): AccentColour | null {
  return ROYGBIV.find((colour) => colour.name === value) ?? null;
}

export function tintHue(colour: AccentColour): number {
  return oklchHue(colour.dark);
}

export function applyTint(root: TintTarget, colour: AccentColour | null): void {
  if (colour) {
    root.dataset.tint = colour.name;
    root.style.setProperty("--tint-hue", String(tintHue(colour)));
  } else {
    delete root.dataset.tint;
    root.style.removeProperty("--tint-hue");
  }
}

export function tintScript(): string {
  const hues = Object.fromEntries(ROYGBIV.map((c) => [c.name, tintHue(c)]));
  return `(function() {
  try {
    var hues = ${JSON.stringify(hues)};
    var tint = localStorage.getItem(${JSON.stringify(TINT_STORAGE_KEY)});
    if (Object.prototype.hasOwnProperty.call(hues, tint)) {
      var root = document.documentElement;
      root.dataset.tint = tint;
      root.style.setProperty('--tint-hue', String(hues[tint]));
    }
  } catch (e) {}
})();`;
}
