import { useEffect, useState } from 'react';
import checkWhiteSm from '../assets/figma/onb/check-white-sm.svg';
import checkWhite from '../assets/figma/onb/check-white.svg';
import chevronDown16 from '../assets/figma/onb/chevron-down-16.svg';
import chevronDown20 from '../assets/figma/onb/chevron-down-20.svg';
import chevronUp16 from '../assets/figma/onb/chevron-up-16.svg';
import chevronUp20 from '../assets/figma/onb/chevron-up-20.svg';
import { PrimaryButton, SecondaryButton, SelfServeIcon, ServiceIcons, SetupFooter, SetupFrame, Stepper } from './parts';
import { closeSetup, LoadingDots, SortingPopup } from './ExistingUser';
import { CADENCES, clientTypes, inPopup, runSort, SERVICES, setOnb, useOnb, type CadenceKey, type ServiceKey } from './state';

/** The stepper's jump back to a step already reached. */
export function goStep(n: number) {
  setOnb({ screen: n === 1 ? 'services' : n === 2 ? 'checkins' : 'review' });
}

/** A square tick box (Selected check): white with a light ring, brand with a white tick once on. */
function TickBox({ on, size = 20 }: { on: boolean; size?: 16 | 20 }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center ${size === 20 ? 'size-5 rounded-[3.6px]' : 'size-4 rounded-[2.9px]'} ${
        on ? 'bg-brand' : `border-line-light ${size === 20 ? 'border-[0.9px] bg-white' : 'border-[0.73px] bg-surface-secondary'}`
      }`}
    >
      {on && <img src={size === 20 ? checkWhite : checkWhiteSm} alt="" width={size === 20 ? 11.8 : 9.5} height={size === 20 ? 11.8 : 9.5} />}
    </span>
  );
}

/** Round radio (Selected check, rounded): brand with a white tick when picked. */
function Radio({ on, label, onPick }: { on: boolean; label: string; onPick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onPick} className="flex items-center gap-2">
      <span
        aria-hidden
        className={`flex size-5 items-center justify-center rounded-full border-[0.9px] border-line-light ${on ? 'border-brand bg-brand' : 'bg-white'}`}
      >
        {on && <img src={checkWhite} alt="" width={11.8} height={11.8} />}
      </span>
      <span className="text-[14px] font-semibold leading-[1.35] text-ink">{label}</span>
    </button>
  );
}

/** Step 1, What services do you provide? (Figma `7330:295001`, expanded `7421:325236`). */
export function ServicesStep() {
  const s = useOnb();
  const [tracks, setTracks] = useState(false);
  const [other, setOther] = useState(s.otherService !== '');
  const toggle = (key: ServiceKey) =>
    setOnb({ services: s.services.includes(key) ? s.services.filter((k) => k !== key) : [...s.services, key] });
  return (
    <SetupFrame step={1} reached={s.reached} onGo={goStep}>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="flex flex-col gap-8 px-10 pt-10">
          <h2 className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-[24px] font-bold leading-[1.3] text-ink">What services do you provide?</span>
            <span className="text-[14px] leading-[1.5] text-ink-muted">(Pick all that apply)</span>
          </h2>
          <div className="flex flex-col gap-4">
            <div role="group" aria-label="Services" className="flex items-start gap-3">
              {SERVICES.map((svc) => {
                const on = s.services.includes(svc.key);
                return (
                  <div
                    key={svc.key}
                    role="checkbox"
                    aria-checked={on}
                    tabIndex={0}
                    onClick={() => toggle(svc.key)}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        toggle(svc.key);
                      }
                    }}
                    className={`relative flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5 self-stretch rounded-xl p-4 outline-none ring-inset transition-[box-shadow,background-color] focus-visible:ring-2 focus-visible:ring-brand/40 ${
                      on ? 'bg-brand/[0.08] shadow-[inset_0_0_0_1px_#184eff]' : 'bg-surface-secondary hover:shadow-[inset_0_0_0_1px_#dfe0e5]'
                    }`}
                  >
                    <div className="pb-1.5">
                      <ServiceIcons service={svc.key} size="lg" />
                    </div>
                    <p className="text-[15px] font-bold leading-[1.35] text-ink">{svc.label}</p>
                    <p className="text-[12px] leading-[1.45] text-ink-tertiary">{svc.sub}</p>
                    <span className="h-0.5" />
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        aria-expanded={tracks}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTracks(!tracks);
                        }}
                        className="flex w-full items-center gap-1 border-t border-line pt-3 text-[10px] font-semibold uppercase leading-[1.5] tracking-[0.4px] text-ink-secondary hover:text-ink"
                      >
                        What we track
                        <img src={tracks ? chevronUp16 : chevronDown16} alt="" width={16} height={16} />
                      </button>
                      {tracks && (
                        <ul className="list-disc whitespace-nowrap pl-[19.5px] text-[13px] leading-[1.5] tracking-[-0.26px] text-ink-tertiary">
                          {svc.tracks.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <span className="absolute right-[14.33px] top-[17px]">
                      <TickBox on={on} />
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                aria-expanded={other}
                onClick={() => setOther(!other)}
                className={`flex w-fit items-center gap-1 text-[14px] font-semibold leading-[1.45] ${other ? 'text-brand' : 'text-ink-tertiary hover:text-ink'}`}
              >
                Don’t see the service you provide?
                <img src={other ? chevronUp20 : chevronDown20} alt="" width={20} height={20} />
              </button>
              {other && (
                <textarea
                  autoFocus
                  value={s.otherService}
                  onChange={(e) => setOnb({ otherService: e.target.value })}
                  placeholder="Tell us what you offer, for example habit coaching or a running club. We'll use it to add more options."
                  className="h-20 w-full resize-none rounded-lg border border-line-light bg-white px-3 py-2.5 text-[14px] leading-[22px] text-ink outline-none placeholder:text-[#8c8c8c] focus:border-brand"
                />
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-1 items-start px-10 pt-10">
          <div className="flex flex-1 items-start gap-2 border-t border-line py-5">
            <SelfServeIcon />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="text-[16px] font-bold leading-[1.35] text-ink">Do you have clients on a self-serve plan?</p>
              <p className="text-[12px] leading-[1.45] text-ink-tertiary">They buy a plan and follow it on their own. You rarely or never check in.</p>
            </div>
            <div role="radiogroup" aria-label="Clients on a self-serve plan" className="flex items-center gap-6">
              <Radio on={s.selfServe === true} label="Yes" onPick={() => setOnb({ selfServe: true })} />
              <Radio on={s.selfServe === false} label="No" onPick={() => setOnb({ selfServe: false })} />
            </div>
          </div>
        </div>
      </div>
      <SetupFooter>
        <SecondaryButton onClick={() => (inPopup(s) ? closeSetup() : setOnb({ screen: 'welcome' }))}>Cancel</SecondaryButton>
        <PrimaryButton
          width={160}
          // Both questions need an answer: at least one service, and Yes or No on self-serve (nothing is picked up front).
          disabled={s.services.length === 0 || s.selfServe === null}
          onClick={() => setOnb((p) => ({ screen: 'checkins', reached: Math.max(p.reached, 2) }))}
        >
          Next
        </PrimaryButton>
      </SetupFooter>
    </SetupFrame>
  );
}

/** One check-in chip of step 2 (Chip): ring and tick box, brand tint once picked. */
function CadenceChipToggle({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      onClick={onToggle}
      className={`flex items-center gap-2 rounded-full border px-2.5 py-2 text-[12px] font-semibold leading-[1.35] text-ink ${
        on ? 'border-brand bg-brand/[0.08]' : 'border-line-light bg-white hover:bg-surface-secondary'
      }`}
    >
      <TickBox on={on} size={16} />
      {label}
    </button>
  );
}

/** Step 2, How often do you check in? (Figma `7403:293218`): the types show on the right as soon as one is picked. */
export function CheckinsStep() {
  const s = useOnb();
  const types = clientTypes(s);
  const picked = s.services.filter((k) => s.cadences[k].length > 0);
  const ready = s.services.length > 0 && picked.length === s.services.length;
  const toggle = (svc: ServiceKey, c: CadenceKey) => {
    const cur = s.cadences[svc];
    setOnb({ cadences: { ...s.cadences, [svc]: cur.includes(c) ? cur.filter((k) => k !== c) : [...cur, c] } });
  };
  const shown = picked.length > 0;
  return (
    <SetupFrame step={2} reached={s.reached} onGo={goStep}>
      <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-10 pb-10 pt-10">
        <div className="flex flex-col gap-2">
          <h2 className="text-[24px] font-bold leading-[1.3] text-ink">How often do you check in?</h2>
          <p className="text-[14px] leading-[1.5] text-ink-tertiary">
            Set the check-ins for each service. Pick more than one if different clients get different check-ins.
          </p>
        </div>
        <div className="flex items-start gap-2.5">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            {SERVICES.filter((svc) => s.services.includes(svc.key)).map((svc) => (
              <section key={svc.key} aria-label={svc.label} className="flex flex-col gap-1.5 rounded-xl border-[1.5px] border-line bg-white p-3">
                <div className="flex items-center gap-2">
                  <ServiceIcons service={svc.key} size="sm" />
                  <h3 className="text-[15px] font-bold leading-[1.35] text-ink">{svc.label}</h3>
                </div>
                <span className="h-0.5" />
                <div className="flex flex-wrap gap-1.5">
                  {CADENCES.map((c) => (
                    <CadenceChipToggle key={c.key} on={s.cadences[svc.key].includes(c.key)} label={c.label} onToggle={() => toggle(svc.key, c.key)} />
                  ))}
                </div>
              </section>
            ))}
            {s.selfServe === true && (
              <section aria-label="Self-serve plan" className="flex flex-col gap-1.5 rounded-xl border-[1.5px] border-line bg-white px-3 pb-4 pt-3">
                <div className="flex items-center gap-1.5">
                  <SelfServeIcon />
                  <p className="flex items-baseline gap-2 leading-[1.35]">
                    <span className="text-[15px] font-bold text-ink">Self-serve plan</span>
                    <span className="text-[12px] text-ink-tertiary">(Nothing to set)</span>
                  </p>
                </div>
                <p className="text-[12px] leading-[1.5] text-ink">
                  No regular to-dos for these clients. We’ll only flag someone who looks at risk or whose plan is about to end.
                </p>
              </section>
            )}
          </div>
          {shown && (
            <aside
              aria-label="Your client types"
              className="flex w-[333px] shrink-0 animate-fade-in flex-col gap-4 rounded-xl bg-surface-secondary p-4 font-semibold"
            >
              <p className="text-[14px] leading-[1.5] tracking-[-0.28px] text-ink-tertiary">
                You have {types.length} {types.length === 1 ? 'type' : 'types'} of clients
              </p>
              <ol className="flex flex-col gap-2 text-[13px]">
                {types.map((t, i) => (
                  <li key={t.id} className="flex animate-fade-in items-start gap-2 rounded-lg bg-white px-3 py-2 leading-[1.5]">
                    <span className="text-ink-secondary">{i + 1}.</span>
                    <span className="min-w-0 flex-1 text-ink">{t.line}</span>
                  </li>
                ))}
              </ol>
            </aside>
          )}
        </div>
      </div>
      <SetupFooter note={shown ? `${types.length} client ${types.length === 1 ? 'type' : 'types'}` : null}>
        <SecondaryButton onClick={() => setOnb({ screen: 'services' })}>Back</SecondaryButton>
        <PrimaryButton
          width={160}
          disabled={!ready}
          onClick={() => {
            runSort();
            setOnb({ screen: 'sorting' });
          }}
        >
          Next
        </PrimaryButton>
      </SetupFooter>
    </SetupFrame>
  );
}

/** How long "Sorting your clients" plays: the loop video runs twice (6.6 s). */
const SORTING_MS = 6600;

/** Sorting your clients (Figma `7413:320748`): the setup's loop video, then step 3. */
export function SortingScreen() {
  const s = useOnb();
  useEffect(() => {
    const t = window.setTimeout(() => setOnb((p) => ({ screen: 'review', reached: Math.max(p.reached, 3) })), SORTING_MS);
    return () => window.clearTimeout(t);
  }, []);
  if (inPopup(s)) return <SortingPopup />;
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <Stepper current={3} reached={Math.max(s.reached, 3)} />
      <div role="status" aria-live="polite" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-10 bg-white pb-[60px]">
        <video
          src="media/sorting-loop.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
          className="block h-[240px] w-[748px] rounded-xl bg-[#0b55da] object-cover"
        />
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-[26px] font-bold leading-[1.3] text-ink">
            Sorting your clients
            <LoadingDots />
          </h2>
          <p className="text-[14px] leading-[1.65] text-ink-tertiary">Everfit Intelligence reads what you set up for each client and what they log.</p>
        </div>
      </div>
    </div>
  );
}
