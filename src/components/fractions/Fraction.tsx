import { spokenFraction } from '@/domain/fractions/words';

/** A top or bottom number. `now` is the small number left after canceling. */
export interface FractionPart {
  value: number;
  now?: number;
}

interface FractionProps {
  num: number | FractionPart;
  den: number | FractionPart;
  whole?: number;
}

const toPart = (p: number | FractionPart): FractionPart => (typeof p === 'number' ? { value: p } : p);

/** A stacked fraction or mixed number, with optional canceling. Screen readers hear it in words. */
export function Fraction({ num, den, whole }: FractionProps) {
  const top = toPart(num);
  const bottom = toPart(den);
  const canceled = top.now !== undefined || bottom.now !== undefined;
  const spoken = canceled ? `${spokenPart(top)} over ${spokenPart(bottom)}` : spokenFraction(top.value, bottom.value, whole);
  return (
    <span className="whitespace-nowrap">
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true">
        {whole !== undefined && <span className="mr-[0.08em]">{whole}</span>}
        <span className="frac">
          <span className="frac-num">
            <Part {...top} />
          </span>
          <span className="frac-den">
            <Part {...bottom} />
          </span>
        </span>
      </span>
    </span>
  );
}

function spokenPart({ value, now }: FractionPart): string {
  return now === undefined ? String(value) : `${value} canceled to ${now},`;
}

function Part({ value, now }: FractionPart) {
  if (now === undefined) return value;
  return (
    <>
      <span className="frac-canceled">{value}</span>
      <span className="frac-now">{now}</span>
    </>
  );
}
