import { describe, it, expect } from "vitest";
import { hexToHsl, hueDistance } from "./hsl";

// The Rainbow tests lean on these helpers, so they are checked against
// known conversions.
describe("hexToHsl", () => {
  it.each([
    { hex: "#FF0000", hue: 0, saturation: 100, lightness: 50 },
    { hex: "#00FFFF", hue: 180, saturation: 100, lightness: 50 },
    { hex: "#FF00FF", hue: 300, saturation: 100, lightness: 50 },
    { hex: "#0000FF", hue: 240, saturation: 100, lightness: 50 },
    { hex: "#00FF00", hue: 120, saturation: 100, lightness: 50 },
    { hex: "#F4BEBE", hue: 0, saturation: 71.1, lightness: 85.1 },
    { hex: "#4B0082", hue: 274.6, saturation: 100, lightness: 25.5 },
    { hex: "#BF4040", hue: 0, saturation: 49.8, lightness: 50 },
    { hex: "#40BF80", hue: 150, saturation: 49.8, lightness: 50 },
    { hex: "#FFFFFF", hue: 0, saturation: 0, lightness: 100 },
    { hex: "#808080", hue: 0, saturation: 0, lightness: 50.2 },
  ])("converts $hex", ({ hex, hue, saturation, lightness }) => {
    const hsl = hexToHsl(hex);
    expect(hsl.hue).toBeCloseTo(hue, 0);
    expect(hsl.saturation).toBeCloseTo(saturation, 0);
    expect(hsl.lightness).toBeCloseTo(lightness, 0);
  });
});

describe("hueDistance", () => {
  it("measures the short way round the colour wheel", () => {
    expect(hueDistance(10, 350)).toBe(20);
    expect(hueDistance(350, 10)).toBe(20);
    expect(hueDistance(90, 30)).toBe(60);
  });
});
