export const clamp = (x: number, a = 0, b = 1) =>
  Math.min(b, Math.max(a, x));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const ease = (t: number) => t * t * (3 - 2 * t);

export const easeOut = (t: number) => 1 - (1 - t) ** 3;

export const span = (p: number, a: number, b: number) =>
  clamp((p - a) / (b - a));
