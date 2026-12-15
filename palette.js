import { Color, SRGBColorSpace } from "three";

// One grade for every painted colour in the village. The original palette
// was authored as bright poster paint. This pulls it toward weathered
// limewash, slate and oxidised paint while keeping each hue recognisable.
const cache = new Map(),
  c = new Color(),
  hsl = {};
export function grade(hex) {
  let out = cache.get(hex);
  if (out !== undefined) return out;
  c.setHex(hex).getHSL(hsl, SRGBColorSpace);
  let { h, s, l } = hsl;
  if (h > 0.42 && h < 0.57) {
    // Signature teal joinery becomes a greyed harbour green.
    h = 0.445 + (h - 0.42) * 0.35;
    s *= 0.46;
    l = l * 0.9 + 0.025;
  } else if (h > 0.88 || h < 0.02) s *= 0.7;
  else if (h < 0.13) {
    s *= 0.74;
    l *= 0.97;
  } else s *= 0.82;
  out = c.setHSL(h, s, l, SRGBColorSpace).getHex(SRGBColorSpace);
  cache.set(hex, out);
  return out;
}
