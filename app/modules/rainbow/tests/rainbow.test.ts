import { describe, it, expect } from "vitest";
import { Theme } from "~/db/schema";
import { ROYGBIV, shadeOf, accentStyle } from "../index";
import { hexToHsl, hueDistance } from "./hsl";

// Rounding HSL to 8-bit hex channels moves the hue by at most about a degree.
const HUE_TOLERANCE_DEGREES = 2;
const HEX = /^#[0-9A-F]{6}$/i;

describe("ROYGBIV", () => {
  it("has exactly seven Accent Colours, named in ROYGBIV order", () => {
    expect(ROYGBIV.map((c) => c.name)).toEqual([
      "red",
      "orange",
      "yellow",
      "green",
      "blue",
      "indigo",
      "violet",
    ]);
  });

  it("cannot be changed at runtime", () => {
    expect(Object.isFrozen(ROYGBIV)).toBe(true);
  });

  describe.each(ROYGBIV)("$name", (colour) => {
    const dark = hexToHsl(colour.dark);
    const light = hexToHsl(colour.light);

    it("has hex Light and Dark Shades", () => {
      expect(colour.dark).toMatch(HEX);
      expect(colour.light).toMatch(HEX);
    });

    it(`keeps its Dark Shade's hue in its Light Shade, within ${HUE_TOLERANCE_DEGREES}°`, () => {
      expect(hueDistance(light.hue, dark.hue)).toBeLessThanOrEqual(
        HUE_TOLERANCE_DEGREES
      );
    });

    it("has a pastel Light Shade: lightness at least 80%, less saturated than the Dark Shade", () => {
      expect(light.lightness).toBeGreaterThanOrEqual(80);
      expect(light.saturation).toBeLessThan(dark.saturation);
    });
  });

  it("gives every Accent Colour distinct Light and Dark Shades", () => {
    expect(new Set(ROYGBIV.map((c) => c.dark)).size).toBe(7);
    expect(new Set(ROYGBIV.map((c) => c.light)).size).toBe(7);
  });
});

describe("shadeOf", () => {
  it.each(ROYGBIV)("returns $name's Dark Shade for the dark Theme", (c) => {
    expect(shadeOf(c, Theme.Dark)).toBe(c.dark);
  });

  it.each(ROYGBIV)("returns $name's Light Shade for the light Theme", (c) => {
    expect(shadeOf(c, Theme.Light)).toBe(c.light);
  });
});

describe("accentStyle", () => {
  it("returns both shades as CSS custom properties", () => {
    const blue = ROYGBIV[4];
    expect(accentStyle(blue)).toEqual({
      "--accent-light": "#BEBEF4",
      "--accent-dark": "#0000FF",
    });
  });
});
