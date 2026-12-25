const ORDINALS = [
  '', '', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
  'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth',
];

/** Spoken form for screen readers: "2 and 1 sixth", "3 fourths", "13 over 36". */
export function spokenFraction(num: number, den: number, whole?: number): string {
  const name = ORDINALS[den];
  const part = !name ? `${num} over ${den}` : num === 1 ? `1 ${name}` : `${num} ${den === 2 ? 'halves' : `${name}s`}`;
  return whole === undefined ? part : `${whole} and ${part}`;
}
