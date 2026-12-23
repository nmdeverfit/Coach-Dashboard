import { useEffect, useRef, useState, type ReactNode } from 'react';
import aiSparkle from '../assets/figma/onb/ai-sparkle-16.svg';
import checkBrand from '../assets/figma/onb/check-brand.svg';
import checkWhite11 from '../assets/figma/onb/check-white-11.svg';
import chevronRightSmall from '../assets/figma/onb/chevron-right-small.svg';
import dashedDivider from '../assets/figma/onb/dashed-divider.svg';
import { Avatar } from '../components/Avatar';
import { useStore } from '../state/store';
import { CadenceChip, PrimaryButton, SecondaryButton, SetupFooter, SetupFrame } from './parts';
import { goStep } from './SetupSteps';
import { CADENCES, clientTypes, ROSTER, setOnb, useOnb, type ClientType } from './state';

export const chipLabel = (t: ClientType) => CADENCES.find((c) => c.key === t.cadence)!.chip;

/** The "Wrong type? Choose another" menu (CG/Add to group menu): every type, the client's own ticked. */
export function TypeMenu({
  types,
  current,
  onPick,
  onClose,
  footer,
}: {
  types: ClientType[];
  current: string;
  onPick: (id: string) => void;
  onClose: () => void;
  /** Under the types (New clients: Don't see it? Add a type). */
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Esc closes the menu only, not the popup around it (that listens on window, after document).
      e.stopPropagation();
      onClose();
    };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', down);
      document.removeEventListener('keydown', key);
    };
  }, [onClose]);
  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Type of client"
      className="absolute right-0 top-[calc(100%+6px)] z-20 flex w-[339px] animate-fade-in flex-col rounded-lg border border-line bg-white pb-1 pt-1 [filter:drop-shadow(0_8px_12px_rgba(32,35,83,0.14))]"
    >
      <p className="px-4 py-2 text-[11px] font-semibold uppercase leading-[1.5] tracking-[0.44px] text-ink-secondary">Type of client</p>
      {types.map((t, i) => {
        const on = t.id === current;
        return (
          <button
            key={t.id}
            type="button"
            role="menuitemradio"
            aria-checked={on}
            onClick={() => onPick(t.id)}
            className={`flex items-center gap-2 px-4 py-2 text-left ${i < types.length - 1 && !on ? 'border-b border-line' : ''} ${
              on ? 'bg-brand/[0.05]' : 'hover:bg-surface-secondary'
            }`}
          >
            <span className="flex min-w-0 flex-1 items-start gap-2">
              <span className={`text-[13px] font-semibold leading-[1.5] ${on ? 'text-brand' : 'text-ink'}`}>{t.name}</span>
              <CadenceChip cadence={t.cadence}>{chipLabel(t)}</CadenceChip>
            </span>
            {on && <img src={checkBrand} alt="" width={16} height={16} />}
          </button>
        );
      })}
      {footer}
    </div>
  );
}

/** Step 3, Review your list (Figma `7403:293652`, hover `7412:295491`, the last type `7412:296411`). */
export function ReviewStep() {
  const s = useOnb();
  const { showToast } = useStore();
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const all = clientTypes(s);
  const types = s.order.map((id) => all.find((t) => t.id === id)).filter((t): t is ClientType => !!t);
  const idx = Math.min(s.reviewIndex, types.length - 1);
  const cur = types[idx];
  const members = (id: string) => ROSTER.filter((c) => s.assignment[c.id] === id);
  const shown = cur ? members(cur.id) : [];
  const last = idx === types.length - 1;
  const regular = types.filter((t) => t.id !== 'selfserve');
  const self = types.find((t) => t.id === 'selfserve');

  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [idx]);

  const open = (i: number) => {
    setMenuFor(null);
    setOnb({ reviewIndex: i });
  };
  const next = () => {
    if (!cur) return;
    const reviewed = s.reviewed.includes(cur.id) ? s.reviewed : [...s.reviewed, cur.id];
    if (last) setOnb({ reviewed, screen: 'setting-up' });
    else setOnb({ reviewed, reviewIndex: idx + 1 });
  };
  const back = () => (idx > 0 ? open(idx - 1) : setOnb({ screen: 'checkins' }));
  const move = (clientId: string, typeId: string) => {
    setMenuFor(null);
    if (s.assignment[clientId] === typeId) return;
    setOnb({ assignment: { ...s.assignment, [clientId]: typeId } });
    const t = all.find((x) => x.id === typeId)!;
    const who = ROSTER.find((c) => c.id === clientId)!;
    showToast(`${who.name} moved to ${t.name} · ${chipLabel(t)}`);
  };

  const typeRow = (t: ClientType) => {
    const i = types.indexOf(t);
    const on = i === idx;
    const done = s.reviewed.includes(t.id) && !on;
    return (
      <li key={t.id}>
        <button
          type="button"
          aria-current={on ? 'true' : undefined}
          onClick={() => open(i)}
          className={`flex w-full items-center gap-3 overflow-hidden p-3 text-left ${
            on ? 'rounded-r-lg border-l-[3px] border-brand bg-surface-secondary' : 'rounded-lg hover:bg-surface-secondary/60'
          }`}
        >
          <span className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className={`text-[14px] leading-[1.5] text-ink ${on ? 'font-bold' : 'font-semibold'}`}>{t.name}</span>
            <span className="flex items-center gap-1">
              <span className="text-[12px] leading-[1.5] text-ink-secondary">Check-in:</span>
              <CadenceChip cadence={t.cadence}>{chipLabel(t)}</CadenceChip>
            </span>
          </span>
          {done ? (
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#059669]" aria-label="Reviewed">
              <img src={checkWhite11} alt="" width={10.9} height={10.9} />
            </span>
          ) : (
            <span className="flex w-[19px] shrink-0 items-center justify-center rounded border border-line-chip bg-white px-[3px] py-0.5 text-[11px] font-semibold leading-normal text-ink/80">
              {members(t.id).length}
            </span>
          )}
        </button>
      </li>
    );
  };

  return (
    <SetupFrame step={3} reached={s.reached} onGo={goStep}>
      <div className="flex shrink-0 items-center gap-2 border-b border-line py-3 pl-5">
        <img src={aiSparkle} alt="" width={16} height={16} />
        <p className="text-[13px] leading-[1.5] text-[#484848]">
          <span className="font-semibold">We sorted your clients based on their data.</span> Check each type and move anyone who’s in the wrong one.
        </p>
      </div>
      <div className="flex min-h-0 flex-1">
        <nav aria-label="Your client types" className="flex w-[320px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-line p-5">
          <p className="px-1 text-[14px] font-semibold leading-[1.5] text-ink-muted">Your {types.length} client types</p>
          <ul className="flex flex-col">
            {regular.map(typeRow)}
            {self && regular.length > 0 && (
              <li aria-hidden className="h-2">
                <img src={dashedDivider} alt="" className="block h-2 w-full" />
              </li>
            )}
            {self && typeRow(self)}
          </ul>
        </nav>
        <div ref={listRef} className="min-w-0 flex-1 overflow-y-auto px-2.5 pt-2.5">
          {cur && (
            <div className="flex flex-col gap-5 px-[30px] pb-8 pt-[30px]">
              <div className="flex flex-col gap-1.5">
                <p className="text-[12px] font-semibold leading-[1.5] text-ink-secondary">
                  TYPE {idx + 1} OF {types.length}
                </p>
                <h2 className="flex items-center gap-2">
                  <span className="text-[20px] font-bold leading-[1.3] text-ink">{cur.name}</span>
                  <CadenceChip cadence={cur.cadence}>{chipLabel(cur)}</CadenceChip>
                </h2>
                <p className="text-[12px] font-semibold leading-[1.5] text-ink-secondary">
                  {shown.length} {shown.length === 1 ? 'client' : 'clients'}
                </p>
              </div>
              {cur.id === 'selfserve' && (
                <div className="flex flex-col gap-2 rounded-lg bg-surface-secondary p-4">
                  <p className="text-[14px] font-semibold leading-[1.5] text-ink">Lighter monitoring for these clients</p>
                  <ul className="list-disc pl-[19.5px] text-[13px] leading-[1.5] text-ink-tertiary">
                    <li>You don’t check in with them, or only now and then.</li>
                    <li>No regular to-dos or reminders.</li>
                    <li>We’ll flag anyone who looks at risk or whose plan is about to end.</li>
                  </ul>
                </div>
              )}
              {shown.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line-light px-4 py-6 text-center text-[13px] leading-[1.5] text-ink-tertiary">
                  No clients in this type. Move someone here from another type, or go on.
                </p>
              ) : (
                <ul aria-label={`${cur.name} clients`} className="rounded-xl border border-line bg-white">
                  {shown.map((c, i) => {
                    const menu = menuFor === c.id;
                    return (
                      <li
                        key={c.id}
                        className={`group relative flex items-center gap-4 px-4 py-2.5 first:rounded-t-xl last:rounded-b-xl ${
                          i < shown.length - 1 ? 'border-b border-line' : ''
                        } ${menu ? 'bg-surface-secondary' : 'bg-white hover:bg-surface-secondary'}`}
                      >
                        <span className="flex min-w-0 flex-1 items-center gap-3">
                          <Avatar name={c.name} src={c.avatar} size={32} />
                          <span className="truncate text-[14px] font-semibold leading-[1.5] text-ink">{c.name}</span>
                        </span>
                        <span className={`relative ${menu ? 'flex' : 'hidden group-hover:flex group-focus-within:flex'}`}>
                          <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={menu}
                            onClick={() => setMenuFor(menu ? null : c.id)}
                            className="flex items-center gap-1 text-[13px] font-semibold leading-[1.5] text-brand underline decoration-from-font underline-offset-2"
                          >
                            Wrong type? Choose another
                            <img src={chevronRightSmall} alt="" width={16} height={16} className={menu ? '-rotate-90' : 'rotate-90'} />
                          </button>
                          {menu && <TypeMenu types={types} current={cur.id} onPick={(id) => move(c.id, id)} onClose={() => setMenuFor(null)} />}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
      <SetupFooter note={<span className="text-[14px] text-ink-tertiary">Not sure? Pick the closest. You can always change any client later from their profile.</span>}>
        <SecondaryButton onClick={back}>Back</SecondaryButton>
        <PrimaryButton width={last ? undefined : 200} onClick={next}>
          {last ? 'Looks good, finish set up!' : 'Looks good, next!'}
        </PrimaryButton>
      </SetupFooter>
    </SetupFrame>
  );
}
