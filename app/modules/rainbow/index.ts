import type { CSSProperties } from "react";
import * as rainbow from "./lib/rainbow";
import type { AccentColour } from "./lib/rainbow";
import type { Theme } from "~/db/schema";

export type { AccentColour, AccentColourName } from "./lib/rainbow";

/** The Rainbow: the seven Accent Colours, in ROYGBIV order. */
export const ROYGBIV = rainbow.ROYGBIV;

/** The hex of an Accent Colour's Dark Shade or Light Shade for a Theme. */
export function shadeOf(colour: AccentColour, theme: Theme): string {
  return rainbow.shadeOf(colour, theme);
}

/**
 * CSS custom properties holding both shades, so a stylesheet can pick one
 * under the `.dark` class without the page reading the Theme in JS.
 */
export function accentStyle(colour: AccentColour): CSSProperties {
  return rainbow.accentStyle(colour);
}

/**
 * The Accent Colour for the item at `index` in a list, going round the
 * Rainbow again after violet so every item gets one.
 */
export function accentAt(index: number): AccentColour {
  return rainbow.accentAt(index);
}
