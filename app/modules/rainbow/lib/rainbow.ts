import type { CSSProperties } from "react";

// A local union rather than `Theme` from `~/db/schema`, so this module stays
// safe to import in the browser. `Theme.Light` and `Theme.Dark` are
// assignable to it.
export type ThemeName = "light" | "dark";

export type AccentColour = {
  readonly name: string;
  readonly dark: string;
  readonly light: string;
};

// Each Light Shade is hsl(<Dark Shade's hue>, 70%, 85%), rounded to hex.
export const ROYGBIV: readonly AccentColour[] = Object.freeze([
  { name: "red", dark: "#FF0000", light: "#F4BEBE" },
  { name: "orange", dark: "#FF7F00", light: "#F4D9BE" },
  { name: "yellow", dark: "#FFFF00", light: "#F4F4BE" },
  { name: "green", dark: "#00FF00", light: "#BEF4BE" },
  { name: "blue", dark: "#0000FF", light: "#BEBEF4" },
  { name: "indigo", dark: "#4B0082", light: "#DDBEF4" },
  { name: "violet", dark: "#EE82EE", light: "#F4BEF4" },
]);

export function shadeOf(colour: AccentColour, theme: ThemeName): string {
  return theme === "dark" ? colour.dark : colour.light;
}

export function accentStyle(colour: AccentColour): CSSProperties {
  // React accepts custom properties at runtime; its types do not list them.
  return {
    "--accent-light": colour.light,
    "--accent-dark": colour.dark,
  } as CSSProperties;
}

export function accentAt(index: number): AccentColour {
  const size = ROYGBIV.length;
  return ROYGBIV[((Math.trunc(index) % size) + size) % size];
}
