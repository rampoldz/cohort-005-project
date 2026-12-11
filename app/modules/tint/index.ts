import type { AccentColour } from "~/modules/rainbow";
import {
  TINT_STORAGE_KEY as storageKey,
  parseTint as parse,
  tintHue as hue,
  applyTint as apply,
  saveTint as save,
  tintScript as script,
  type TintTarget,
  type TintStorage,
} from "./lib/tint";

export type { TintTarget, TintStorage };

/** Where the browser keeps a Person's Tint between visits. */
export const TINT_STORAGE_KEY = storageKey;

/**
 * The Accent Colour a stored value names, or `null` for no Tint. Anything
 * that is not a Rainbow colour's name, including a missing value, is no Tint.
 */
export function parseTint(
  value: string | null | undefined
): AccentColour | null {
  return parse(value);
}

/** The OKLCH hue, in degrees, the stylesheet builds a Tint's colours from. */
export function tintHue(colour: AccentColour): number {
  return hue(colour);
}

/**
 * Puts a Tint on the page root (`data-tint` and `--tint-hue`), or takes it
 * off for `null`. The stylesheet does the rest, in either Theme.
 */
export function applyTint(root: TintTarget, colour: AccentColour | null): void {
  apply(root, colour);
}

/**
 * Keeps a Person's Tint in the browser for their next visit, or forgets it
 * for `null`. Blocked storage leaves the Tint for this visit only.
 */
export function saveTint(
  browser: { readonly localStorage: TintStorage },
  colour: AccentColour | null
): void {
  save(browser, colour);
}

/**
 * A script for `<head>` that applies the stored Tint before first paint, so
 * a tinted page never flashes grey.
 */
export function tintScript(): string {
  return script();
}
