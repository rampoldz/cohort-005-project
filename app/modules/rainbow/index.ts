import {
  ROYGBIV as rainbow,
  shadeOf as shade,
  accentStyle as style,
  type AccentColour,
  type ThemeName,
} from "./lib/rainbow";

export type { AccentColour, ThemeName };

/** The Rainbow: the seven Accent Colours, in ROYGBIV order. */
export const ROYGBIV = rainbow;

/** The hex of an Accent Colour's Dark Shade or Light Shade for a Theme. */
export function shadeOf(colour: AccentColour, theme: ThemeName): string {
  return shade(colour, theme);
}

/**
 * CSS custom properties holding both shades, so a stylesheet can pick one
 * under the `.dark` class without the page reading the Theme in JS.
 */
export function accentStyle(colour: AccentColour) {
  return style(colour);
}
