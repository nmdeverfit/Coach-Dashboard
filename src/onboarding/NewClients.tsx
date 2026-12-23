import { ChevronDown, Plus } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { getClient, useStore } from '../state/store';
import { PopupShell } from './ExistingUser';
import { CadenceChip, PrimaryButton, SecondaryButton } from './parts';
import { chipLabel, TypeMenu } from './ReviewStep';
import { CADENCES, clientTypes, makeType, saveNewClients, setOnb, useOnb, type CadenceKey, type ClientType, type ServiceKey } from './state';

/**
 * New client joins (the user's call; from the Client Types v2 artifact's flow of the same name): clients who joined
 * today have no client type yet. Today's Brief shows a card over the to-dos; Pick type opens the New clients popup,
 * where each one gets a type before Save.
 */

const pillNew = 'inline-flex h-5 shrink-0 items-center rounded-full bg-brand px-2 text-[11px] font-bold text-white';

/** The card at the top of Today's Brief's to-dos while anyone who joined has no type. */
export function NewClientsCard() {
  const { newClients } = useOnb();
  if (!newClients.length) return null;
  const people = newClients.map(getClient);
  const one = people.length === 1 ? people[0] : null;
  return (
    <section aria-label="New clients" className="flex animate-fade-in items-center gap-2.5 rounded-xl border border-brand/25 bg-[#f3f6ff] py-2.5 pl-3.5 pr-3">
      <span className={pillNew}>New</span>
      <span className="flex shrink-0">
        {people.map((c, i) => (
          <span key={c.id} className={`rounded-full ring-2 ring-white ${i ? '-ml-1.5' : ''}`}>
            <Avatar name={c.name} src={c.avatar} size={24} />
          </span>
        ))}
      </span>
      <p className="min-w-0 flex-1 text-[13px] font-semibold leading-[1.5] text-ink">
        {one ? `${one.name} just joined. Pick how you coach ${one.firstName}.` : `${people.length} new clients joined. Pick how you coach each one.`}
      </p>
      <button
        type="button"
        onClick={() => setOnb({ newClientsOpen: true })}
        className="flex h-8 shrink-0 items-center rounded-lg bg-brand px-4 text-[13px] font-semibold text-white hover:bg-brand/90"
      >
        Pick type
      </button>
    </section>
  );
}

const SERVICE_OPTIONS: { key: ServiceKey | 'selfserve'; label: string }[] = [
  { key: 'both', label: 'Training & Nutrition' },
  { key: 'training', label: 'Training only' },
  { key: 'nutrition', label: 'Nutrition only' },
  { key: 'selfserve', label: 'Self-serve plan' },
];

const selectCls = 'h-[34px] min-w-0 flex-1 rounded-lg border border-line-light bg-white px-2 text-[13px] text-ink outline-none focus:border-brand';

/** "Add a type", inside the type menu: a service and, unless Self-serve, a check-in. */
function AddType({ onAdd, onCancel }: { onAdd: (t: ClientType) => void; onCancel: () => void }) {
  const [service, setService] = useState<ServiceKey | 'selfserve'>('both');
  const [cadence, setCadence] = useState<CadenceKey>('week');
  return (
    <div className="mt-1 flex flex-col gap-2 border-t border-line px-4 pb-2 pt-2.5">
      <p className="text-[13px] font-semibold text-ink">Add a type</p>
      <div className="flex gap-2">
        <select aria-label="Service" value={service} onChange={(e) => setService(e.target.value as ServiceKey | 'selfserve')} className={selectCls}>
          {SERVICE_OPTIONS.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>
        {service !== 'selfserve' && (
          <select aria-label="Check-ins" value={cadence} onChange={(e) => setCadence(e.target.value as CadenceKey)} className={selectCls}>
            {CADENCES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="h-8 rounded-lg border border-line-light px-3 text-[13px] font-semibold text-ink hover:bg-surface-secondary">
          Cancel
        </button>
        <button type="button" onClick={() => onAdd(makeType(service, cadence))} className="h-8 rounded-lg bg-brand px-3 text-[13px] font-semibold text-white hover:bg-brand/90">
          Add
        </button>
      </div>
    </div>
  );
}

/** The New client / N new clients popup: one row per client, each with its type picker; Save once all are picked. */
export function NewClientsPopup() {
  const s = useOnb();
  const { showToast } = useStore();
  const [pick, setPick] = useState<Record<string, string>>({});
  const [added, setAdded] = useState<ClientType[]>([]);
  const [menu, setMenu] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const saved = clientTypes(s);
  const types = [...s.order.map((id) => saved.find((t) => t.id === id)).filter((t): t is ClientType => !!t), ...added.filter((a) => !saved.some((t) => t.id === a.id))];
  const people = s.newClients.map(getClient);
  const left = people.filter((c) => !pick[c.id]).length;
  const typeOf = (id: string) => types.find((t) => t.id === id);

  const close = () => setOnb({ newClientsOpen: false });
  const save = () => {
    saveNewClients(pick, added);
    showToast(`Saved. To-dos for ${people.length} new ${people.length === 1 ? 'client' : 'clients'} show up in a minute.`);
  };
  const choose = (clientId: string, typeId: string) => {
    setMenu(null);
    setAdding(false);
    setPick((p) => ({ ...p, [clientId]: typeId }));
  };

  return (
    <PopupShell width={640} label={people.length === 1 ? 'New client' : `${people.length} new clients`} onClose={close} className="rounded-2xl">
      <div className="flex h-[60px] shrink-0 items-center border-b border-line px-7">
        <h2 className="text-[17px] font-bold leading-[1.35] text-ink">{people.length === 1 ? 'New client' : `${people.length} new clients`}</h2>
      </div>
      <div className="flex flex-col gap-3.5 px-7 pb-2 pt-5">
        <p className="text-[14px] leading-[1.5] text-ink-tertiary">Pick how you coach each one, so we suggest the right things.</p>
        <ul aria-label="New clients" className="rounded-xl border border-line bg-white">
          {people.map((c, i) => {
            const t = pick[c.id] ? typeOf(pick[c.id]) : undefined;
            const open = menu === c.id;
            return (
              <li key={c.id} className={`relative flex items-center gap-3 px-4 py-2.5 ${i ? 'border-t border-line' : ''}`}>
                <Avatar name={c.name} src={c.avatar} size={32} />
                <span className="flex min-w-0 flex-1 flex-col leading-[1.4]">
                  <span className="flex items-center gap-1.5 text-[14px] font-semibold text-ink">
                    <span className="truncate">{c.name}</span>
                    <span className={pillNew}>New</span>
                  </span>
                  <span className="text-[12px] text-ink-tertiary">Joined today</span>
                </span>
                <span className="relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={open}
                    onClick={() => {
                      setAdding(false);
                      setMenu(open ? null : c.id);
                    }}
                    className={`flex h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border pl-3 pr-2.5 text-[13px] font-semibold ${
                      t ? 'border-line-light text-ink' : 'border-dashed border-ink-muted text-ink-tertiary hover:border-brand hover:text-brand'
                    }`}
                  >
                    {t ? (
                      <>
                        {t.name}
                        <CadenceChip cadence={t.cadence}>{chipLabel(t)}</CadenceChip>
                      </>
                    ) : (
                      'Pick a type'
                    )}
                    <ChevronDown size={14} aria-hidden />
                  </button>
                  {open && (
                    <TypeMenu
                      types={types}
                      current={pick[c.id] ?? ''}
                      onPick={(id) => choose(c.id, id)}
                      onClose={() => {
                        setMenu(null);
                        setAdding(false);
                      }}
                      footer={
                        adding ? (
                          <AddType
                            onCancel={() => setAdding(false)}
                            onAdd={(nt) => {
                              if (!types.some((x) => x.id === nt.id)) setAdded((a) => [...a, nt]);
                              choose(c.id, nt.id);
                            }}
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAdding(true)}
                            className="mt-1 flex items-center gap-2 border-t border-line px-4 pb-1.5 pt-2.5 text-left text-[13px] font-semibold text-brand hover:bg-surface-secondary"
                          >
                            <Plus size={14} aria-hidden />
                            Don’t see it? Add a type
                          </button>
                        )
                      }
                    />
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-3 flex shrink-0 items-center justify-end gap-3 border-t border-line px-7 py-4">
        <span className="min-w-0 flex-1 text-[13px] text-ink-tertiary">{left ? `${left} left to pick` : 'All set'}</span>
        <SecondaryButton onClick={close}>Cancel</SecondaryButton>
        <PrimaryButton onClick={save} disabled={left > 0}>
          Save
        </PrimaryButton>
      </div>
    </PopupShell>
  );
}
