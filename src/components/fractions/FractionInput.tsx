import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import type { FractionEntry } from '@/domain/fractions/checkAnswer';
import { NumberPad } from '../times/NumberPad';

type Field = keyof FractionEntry;

const LABEL: Record<Field, string> = { whole: 'Whole', num: 'Top', den: 'Bottom' };
const MAX_DIGITS = 3;

/**
 * Whole, top and bottom boxes with the on-screen number pad. The pad types into the
 * highlighted box. `inputMode="none"` keeps the phone's own keyboard from covering it.
 */
export function FractionInput({
  entry,
  prefix,
  startIn,
  onChange,
  onSubmit,
}: {
  entry: FractionEntry;
  /** Shown before the boxes, e.g. "n =". */
  prefix?: string;
  startIn: Field;
  onChange: (entry: FractionEntry) => void;
  onSubmit: () => void;
}) {
  const [active, setActive] = useState<Field>(startIn);
  const inputs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});

  const empty = !entry.whole && !entry.num && !entry.den;

  // Ready to type straight away with a real keyboard. Remount (new key) to start over.
  useEffect(() => {
    inputs.current[startIn]?.focus({ preventScroll: true });
  }, [startIn]);

  const set = (field: Field, value: string) => onChange({ ...entry, [field]: value.replace(/\D/g, '').slice(0, MAX_DIGITS) });

  const onKeyDown = (field: Field) => (e: KeyboardEvent) => {
    const to: Field | undefined = field === 'num' && (e.key === '/' || e.key === 'ArrowDown') ? 'den' : field === 'den' && e.key === 'ArrowUp' ? 'num' : field === 'whole' && e.key === ' ' ? 'num' : undefined;
    if (!to) return;
    e.preventDefault();
    inputs.current[to]?.focus();
  };

  const box = (field: Field) => (
    <label className="grid justify-items-center gap-1 text-sm font-medium text-slate-600">
      <span className={field === 'den' ? 'order-last' : ''}>{LABEL[field]}</span>
      <input
        ref={(el) => {
          inputs.current[field] = el;
        }}
        type="text"
        inputMode="none"
        autoComplete="off"
        value={entry[field]}
        onFocus={() => setActive(field)}
        onChange={(e) => set(field, e.target.value)}
        onKeyDown={onKeyDown(field)}
        className={`w-20 rounded-xl text-center text-3xl font-bold tabular-nums ring-2 ${field === 'whole' ? 'h-20' : 'h-14'} ${
          active === field ? 'bg-indigo-50 text-indigo-800 ring-indigo-500' : 'bg-white text-slate-800 ring-slate-300'
        }`}
      />
    </label>
  );

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div role="group" aria-label="Your answer" className="flex items-center justify-center gap-4">
        {prefix && <span className="text-3xl font-bold">{prefix}</span>}
        <div className="pb-6">{box('whole')}</div>
        <div className="grid gap-2">
          {box('num')}
          <div aria-hidden="true" className="h-1 rounded-full bg-slate-800" />
          {box('den')}
        </div>
      </div>
      <p className="text-center text-sm text-slate-500">Tap a box, then a number. Leave boxes empty if you don’t need them.</p>
      <NumberPad
        disabled={false}
        canSubmit={!empty}
        onDigit={(d) => set(active, entry[active] + d)}
        onDelete={() => set(active, entry[active].slice(0, -1))}
        onSubmit={onSubmit}
      />
      {/* Lets Enter submit from any box. */}
      <button type="submit" className="hidden" tabIndex={-1} aria-hidden="true" />
    </form>
  );
}
