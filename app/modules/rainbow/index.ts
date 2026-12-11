import * as rainbow from "./lib/rainbow";
import type { AccentColour, ThemeName } from "./lib/rainbow";

export type { AccentColour, ThemeName };

export const ROYGBIV = rainbow.ROYGBIV;

export function shadeOf(colour: AccentColour, theme: ThemeName): string {
  return rainbow.shadeOf(colour, theme);
}

/**
 * CSS custom properties holding both shades, so a stylesheet can pick one
 * under the `.dark` class without the page reading the Theme in JS.
 */
export function accentStyle(colour: AccentColour) {
  return rainbow.accentStyle(colour);
}
