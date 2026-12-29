export const range = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const easeOut = (x: number) => 1 - (1 - x) ** 3;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
