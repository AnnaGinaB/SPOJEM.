// Turns a saved crop (focus point in %, zoom) into CSS for an <img> filling its tile.
export const DEFAULT_CROP = { fx: 50, fy: 50, zoom: 1 };

export function cropStyle(c) {
  const { fx = 50, fy = 50, zoom = 1 } = c || {};
  return {
    objectFit: 'cover',
    objectPosition: `${fx}% ${fy}%`,
    transform: zoom > 1 ? `scale(${zoom})` : undefined,
    transformOrigin: `${fx}% ${fy}%`,
  };
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
