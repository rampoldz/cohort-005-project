import { describe, it, expect } from "vitest";
import { ROYGBIV } from "~/modules/rainbow";
import {
  TINT_STORAGE_KEY,
  parseTint,
  tintHue,
  applyTint,
  saveTint,
  tintScript,
} from "../index";
import { fakeRoot, runInHead } from "./fake-root";

function byName(name: string) {
  const colour = parseTint(name);
  if (!colour) throw new Error(`${name} is not in the Rainbow`);
  return colour;
}

describe("TINT_STORAGE_KEY", () => {
  it("is cadence-tint, beside cadence-theme", () => {
    expect(TINT_STORAGE_KEY).toBe("cadence-tint");
  });
});

describe("parseTint", () => {
  it.each(ROYGBIV)("reads $name as that Accent Colour", (colour) => {
    expect(parseTint(colour.name)).toBe(colour);
  });

  it.each([null, undefined, "", "none", "RED", "pink", "toString"])(
    "reads %s as no Tint",
    (value) => {
      expect(parseTint(value)).toBeNull();
    }
  );
});

describe("tintHue", () => {
  // Reference OKLCH hues for the pure sRGB primaries.
  it.each([
    { name: "red", hue: 29.23 },
    { name: "green", hue: 142.5 },
    { name: "blue", hue: 264.05 },
    { name: "yellow", hue: 109.77 },
  ])("puts $name at about $hue°", ({ name, hue }) => {
    expect(tintHue(byName(name))).toBeCloseTo(hue, 0);
  });

  // Mixed and dark colours exercise the sRGB transfer curve, both its linear
  // segment (channels up to 10/255) and its power segment. References are
  // Chromium's own `oklch(from <hex> l c h)`.
  it.each([
    { hex: "#4B0082", hue: 301.69 },
    { hex: "#EE82EE", hue: 327.22 },
    { hex: "#336699", hue: 250.44 },
    { hex: "#FF0A00", hue: 29.54 },
    { hex: "#0A80FF", hue: 256.47 },
    { hex: "#05FF80", hue: 151.13 },
    { hex: "#0A0200", hue: 51.16 },
  ])("matches the browser's hue for $hex", ({ hex, hue }) => {
    const colour = { name: hex, dark: hex, light: hex };
    expect(tintHue(colour)).toBeCloseTo(hue, 1);
  });

  it("is an angle in [0, 360) for every Rainbow colour", () => {
    for (const colour of ROYGBIV) {
      expect(tintHue(colour)).toBeGreaterThanOrEqual(0);
      expect(tintHue(colour)).toBeLessThan(360);
    }
  });

  it("gives every Rainbow colour its own hue", () => {
    expect(new Set(ROYGBIV.map(tintHue)).size).toBe(7);
  });

  it("gives a colour whose OKLab angle is negative a positive hue", () => {
    expect(tintHue(byName("violet"))).toBeGreaterThan(300);
  });
});

describe("applyTint", () => {
  it("marks the root with the Tint's name and hue", () => {
    const { root, properties } = fakeRoot();
    applyTint(root, byName("blue"));
    expect(root.dataset.tint).toBe("blue");
    expect(properties.get("--tint-hue")).toBe(String(tintHue(byName("blue"))));
  });

  it("replaces one Tint with another", () => {
    const { root, properties } = fakeRoot();
    applyTint(root, byName("blue"));
    applyTint(root, byName("orange"));
    expect(root.dataset.tint).toBe("orange");
    expect(properties.get("--tint-hue")).toBe(
      String(tintHue(byName("orange")))
    );
  });

  it("takes the Tint off for null", () => {
    const { root, properties } = fakeRoot();
    applyTint(root, byName("blue"));
    applyTint(root, null);
    expect("tint" in root.dataset).toBe(false);
    expect(properties.has("--tint-hue")).toBe(false);
  });
});

describe("tintScript", () => {
  it.each(ROYGBIV)("applies a stored $name before first paint", (colour) => {
    const { root, properties } = runInHead(tintScript(), {
      "cadence-tint": colour.name,
    });
    expect(root.dataset.tint).toBe(colour.name);
    expect(properties.get("--tint-hue")).toBe(String(tintHue(colour)));
  });

  it.each([
    { stored: "nothing", items: {} as Record<string, string> },
    { stored: "pink", items: { "cadence-tint": "pink" } },
    { stored: "constructor", items: { "cadence-tint": "constructor" } },
    { stored: "a colour under another key", items: { "cadence-theme": "red" } },
  ])("leaves the page untinted when $stored is stored", ({ items }) => {
    const { root, properties } = runInHead(tintScript(), items);
    expect(root.dataset.tint).toBeUndefined();
    expect(properties.size).toBe(0);
  });

  it("leaves the page untinted when storage is blocked", () => {
    const { root, refused } = runInHead(tintScript(), "blocked");
    expect(refused).toBe(true);
    expect(root.dataset.tint).toBeUndefined();
  });
});

describe("saveTint", () => {
  function browserWith(items: Record<string, string>) {
    return {
      localStorage: {
        setItem(key: string, value: string) {
          items[key] = value;
        },
        removeItem(key: string) {
          delete items[key];
        },
      },
    };
  }

  it("keeps a Tint that the head script applies on the next visit", () => {
    const items: Record<string, string> = {};
    saveTint(browserWith(items), byName("green"));
    const { root } = runInHead(tintScript(), items);
    expect(root.dataset.tint).toBe("green");
  });

  it("forgets the Tint for null, so the next visit is untinted", () => {
    const items: Record<string, string> = {};
    saveTint(browserWith(items), byName("green"));
    saveTint(browserWith(items), null);
    expect(items).toEqual({});
    const { root } = runInHead(tintScript(), items);
    expect(root.dataset.tint).toBeUndefined();
  });

  it("leaves other stored values alone", () => {
    const items: Record<string, string> = { "cadence-theme": "dark" };
    saveTint(browserWith(items), byName("red"));
    saveTint(browserWith(items), null);
    expect(items).toEqual({ "cadence-theme": "dark" });
  });

  it("does not throw when storage is blocked", () => {
    const blocked = {
      get localStorage(): never {
        throw new Error("SecurityError");
      },
    };
    expect(() => saveTint(blocked, byName("red"))).not.toThrow();
    expect(() => saveTint(blocked, null)).not.toThrow();
  });
});
