import { ROYGBIV, type AccentColour } from "~/modules/rainbow";
import { oklchHue } from "./oklch";

export const TINT_STORAGE_KEY = "cadence-tint";
const HUE_PROPERTY = "--tint-hue";

export type TintStorage = {
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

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
    root.style.setProperty(HUE_PROPERTY, String(tintHue(colour)));
  } else {
    delete root.dataset.tint;
    root.style.removeProperty(HUE_PROPERTY);
  }
}

export function saveTint(
  browser: { readonly localStorage: TintStorage },
  colour: AccentColour | null
): void {
  try {
    if (colour) browser.localStorage.setItem(TINT_STORAGE_KEY, colour.name);
    else browser.localStorage.removeItem(TINT_STORAGE_KEY);
  } catch {}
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
      root.style.setProperty(${JSON.stringify(HUE_PROPERTY)}, String(hues[tint]));
    }
  } catch (e) {}
})();`;
}
