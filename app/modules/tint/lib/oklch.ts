// sRGB hex to the hue angle of OKLCH, per Björn Ottosson's OKLab
// (https://bottosson.github.io/posts/oklab/). The stylesheet builds every
// tinted colour in `oklch()`, so the hue has to be in that space, not HSL's.
function toLinear(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}

export function oklchHue(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) =>
    toLinear(parseInt(hex.slice(i, i + 2), 16) / 255)
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const degrees = (Math.atan2(bAxis, a) * 180) / Math.PI;
  return Math.round(((degrees + 360) % 360) * 100) / 100;
}
