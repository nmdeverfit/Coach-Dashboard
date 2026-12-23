import { useState } from 'react';
import chevronRightSmall from '../assets/figma/onb/chevron-right-small.svg';
import dashedDivider from '../assets/figma/onb/dashed-divider.svg';
import editSvcA from '../assets/figma/onb/edit-svc-a.svg';
import editSvcB from '../assets/figma/onb/edit-svc-b.svg';
import editSvcC from '../assets/figma/onb/edit-svc-c.svg';
import { Avatar } from '../components/Avatar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useStore } from '../state/store';
import { PopupShell } from './ExistingUser';
import { CadenceChip, PrimaryButton, SecondaryButton } from './parts';
import { chipLabel, TypeMenu } from './ReviewStep';
import { clientTypes, redoSetup, ROSTER, setOnb, useOnb, type ClientType } from './state';

/** "Edit services & check-ins" icon (fluent text-bullet-list-square-settings, three layers as drawn). */
function EditServicesIcon() {
  return (
    <span className="relative size-5 shrink-0 overflow-hidden" aria-hidden>
      <span className="absolute inset-[2.08%_0_2.08%_4.17%]">
        <img src={editSvcA} alt="" className="absolute left-[calc(50%-0.99px)] top-[calc(50%-0.86px)] size-[14.946px] max-w-none -translate-x-1/2 -translate-y-1/2" />
        <img src={editSvcB} alt="" className="absolute left-[calc(50%-0.99px)] top-[calc(50%-3.79px)] h-[1.601px] w-[8.54px] max-w-none -translate-x-1/2 -translate-y-1/2" />
        <img src={editSvcC} alt="" className="absolute left-[calc(50%+3.82px)] top-[calc(50%+3.95px)] h-[8.779px] w-[9.285px] max-w-none -translate-x-1/2 -translate-y-1/2" />
      </span>
    </span>
  );
}

/**
 * Dashboard Settings › Edit client types (Figma menu `7431:357771`, popup `7431:396873`; the user's call): step 3's
 * review straight away, as "Client types". The types on the left, the one on show on the right with its clients; a
 * client can still be moved ("Wrong type? Choose another"). Moves wait for Save changes; Cancel, × or Esc drop them.
 * Edit services & check-ins warns that the setup will be redone and override the current types, then opens step 1.
 */
export function EditTypesPopup() {
  const s = useOnb();
  const { showToast } = useStore();
  const [draft, setDraft] = useState(s.assignment);
  const [idx, setIdx] = useState(0);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const all = clientTypes(s);
  const types = s.order.map((id) => all.find((t) => t.id === id)).filter((t): t is ClientType => !!t);
  const cur = types[Math.min(idx, types.length - 1)];
  const members = (id: string) => ROSTER.filter((c) => draft[c.id] === id);
  const shown = cur ? members(cur.id) : [];
  const regular = types.filter((t) => t.id !== 'selfserve');
  const self = types.find((t) => t.id === 'selfserve');
  const moved = ROSTER.filter((c) => draft[c.id] !== s.assignment[c.id]).length;

  const close = () => setOnb({ editTypes: false });
  const save = () => {
    setOnb({ assignment: draft, editTypes: false });
    showToast(moved ? `Client types saved · ${moved} ${moved === 1 ? 'client' : 'clients'} moved` : 'Client types saved');
  };
  const move = (clientId: string, typeId: string) => {
    setMenuFor(null);
    if (draft[clientId] === typeId) return;
    setDraft({ ...draft, [clientId]: typeId });
    const t = all.find((x) => x.id === typeId)!;
    const who = ROSTER.find((c) => c.id === clientId)!;
    showToast(`${who.name} moved to ${t.name} · ${chipLabel(t)}`);
  };

  const typeRow = (t: ClientType) => {
    const i = types.indexOf(t);
    const on = t === cur;
    return (
      <li key={t.id}>
        <button
          type="button"
          aria-current={on ? 'true' : undefined}
          onClick={() => {
            setMenuFor(null);
            setIdx(i);
          }}
          className={`flex w-full items-center gap-3 overflow-hidden p-3 text-left ${
            on ? 'rounded-r-lg border-l-[3px] border-brand bg-surface-secondary' : 'rounded-lg hover:bg-surface-secondary/60'
          }`}
        >
          <span className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className={`text-[14px] leading-[1.5] text-ink ${on ? 'font-bold' : 'font-semibold'}`}>{t.name}</span>
            <span className="flex">
              <CadenceChip cadence={t.cadence}>{chipLabel(t)}</CadenceChip>
            </span>
          </span>
          <span className="flex w-[19px] shrink-0 items-center justify-center rounded border border-line-chip bg-white px-[3px] py-0.5 text-[11px] font-semibold leading-normal text-ink/80">
            {members(t.id).length}
          </span>
        </button>
      </li>
    );
  };

  return (
    <PopupShell width={1024} height={800} label="Client types" onClose={close} className="rounded-lg">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
        <h2 className="text-[17px] font-bold leading-[1.35] text-ink">Client types</h2>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="flex w-[321px] shrink-0 flex-col border-r border-line">
          <nav aria-label="Your client types" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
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
          <div className="shrink-0 p-4">
            <button
              type="button"
              onClick={() => setConfirm(true)}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-6 text-[14px] font-semibold leading-5 tracking-[-0.28px] text-[#4d4d4d] hover:bg-surface-secondary"
            >
              <EditServicesIcon />
              Edit services &amp; check-ins
            </button>
          </div>
        </div>
        <div className="min-w-0 flex-1 overflow-y-auto px-2.5 pt-2.5">
          {cur && (
            <div className="flex flex-col gap-5 px-[30px] pb-8 pt-[30px]">
              <div className="flex flex-col gap-1.5">
                <p className="text-[12px] font-semibold leading-[1.5] text-ink-secondary">
                  TYPE {types.indexOf(cur) + 1} OF {types.length}
                </p>
                <h3 className="flex items-center gap-2">
                  <span className="text-[20px] font-bold leading-[1.3] text-ink">{cur.name}</span>
                  <CadenceChip cadence={cur.cadence}>{chipLabel(cur)}</CadenceChip>
                </h3>
                <p className="text-[12px] font-semibold leading-[1.5] text-ink-secondary">
                  {shown.length} {shown.length === 1 ? 'client' : 'clients'}
                </p>
              </div>
              {shown.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line-light px-4 py-6 text-center text-[13px] leading-[1.5] text-ink-tertiary">
                  No clients in this type.
                </p>
              ) : (
                <ul aria-label={`${cur.name} clients`} className="rounded-lg border border-line bg-white">
                  {shown.map((c, i) => {
                    const menu = menuFor === c.id;
                    return (
                      <li
                        key={c.id}
                        className={`group relative flex items-center gap-4 px-4 py-2.5 first:rounded-t-lg last:rounded-b-lg ${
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
      <div className="flex h-[81px] shrink-0 items-center justify-end gap-2 border-t border-line px-[30px]">
        <SecondaryButton onClick={close}>Cancel</SecondaryButton>
        <PrimaryButton onClick={save}>Save changes</PrimaryButton>
      </div>
      {confirm && (
        <ConfirmDialog
          title="Edit services and check-ins?"
          body="You’ll set up your services and check-ins again, and we’ll sort your clients from your new answers. This replaces your current client types, including any clients you moved by hand."
          confirmLabel="Continue"
          onConfirm={() => {
            setConfirm(false);
            redoSetup();
          }}
          onCancel={() => setConfirm(false)}
        />
      )}
    </PopupShell>
  );
}
