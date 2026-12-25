/** Exact fraction arithmetic on integers. Nothing here ever uses a decimal. */

export interface Frac {
  num: number;
  /** Always positive. */
  den: number;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

export function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

/** Builds a fraction without simplifying it. Throws on a zero denominator. */
export function frac(num: number, den = 1): Frac {
  if (!Number.isSafeInteger(num) || !Number.isSafeInteger(den)) throw new RangeError('Fractions need whole numbers on top and bottom');
  if (den === 0) throw new RangeError('The denominator can’t be 0');
  return den < 0 ? { num: -num, den: -den } : { num, den };
}

export function simplify({ num, den }: Frac): Frac {
  const g = gcd(num, den);
  return frac(num / g, den / g);
}

export const add = (a: Frac, b: Frac): Frac => simplify(frac(a.num * b.den + b.num * a.den, a.den * b.den));
export const subtract = (a: Frac, b: Frac): Frac => simplify(frac(a.num * b.den - b.num * a.den, a.den * b.den));
export const multiply = (a: Frac, b: Frac): Frac => simplify(frac(a.num * b.num, a.den * b.den));
/** Throws when dividing by zero. */
export const divide = (a: Frac, b: Frac): Frac => simplify(frac(a.num * b.den, a.den * b.num));

/** Same value, whatever the form: 3/2 equals 6/4. */
export const equals = (a: Frac, b: Frac): boolean => a.num * b.den === b.num * a.den;

export function fromMixed(whole: number, num: number, den: number): Frac {
  const part = frac(num, den);
  return frac(whole * part.den + part.num, part.den);
}

/** Splits a fraction that isn't negative into a whole number and a remainder over the same bottom. */
export function toMixed({ num, den }: Frac): { whole: number; num: number; den: number } {
  const rest = num % den;
  return { whole: (num - rest) / den, num: rest, den };
}

/** Reads `"3/4"`, `"2 1/6"` or `"4"`. */
export function parseFrac(text: string): Frac {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$|^(\d+)$/.exec(text);
  if (!m) throw new SyntaxError(`Not a fraction: ${text}`);
  if (m[4] !== undefined) return frac(Number(m[4]));
  return fromMixed(Number(m[1] ?? 0), Number(m[2]), Number(m[3]));
}

/** `"13/6"`, even when the top is bigger. */
export const formatFrac = ({ num, den }: Frac): string => `${num}/${den}`;

/** `"2 1/6"`, `"5/6"` or `"2"`. */
export function formatMixed(f: Frac): string {
  const { whole, num, den } = toMixed(f);
  if (num === 0) return String(whole);
  return whole === 0 ? `${num}/${den}` : `${whole} ${num}/${den}`;
}
