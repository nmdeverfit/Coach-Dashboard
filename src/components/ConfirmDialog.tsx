import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import warnCircle from '../assets/figma/onb/v2-popup-warning-circle.svg';
import warnMark from '../assets/figma/onb/v2-popup-warning-mark.svg';
import { TAGGING_V2 } from '../lib/flags';

interface ConfirmDialogProps {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** In-page confirmation, used by Dismiss and Dismiss all. */
export function ConfirmDialog({ title, body, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    confirmRef.current?.focus();
    // Its Esc goes no further: not to a popup or panel behind it, which would see it once the dialog has gone.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onCancel();
    };
    // Capture, so it runs before a popup's own Esc handler underneath (Client tagging v2's dialogs listen on window too).
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onCancel]);

  // Client tagging v2: the design system's Popup / Normal (Figma 7504:422077, the user's call, 24 Dec), over its dialogs.
  if (TAGGING_V2)
    return createPortal(
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50" onMouseDown={onCancel}>
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-body"
          className="flex w-[480px] max-w-[calc(100%-32px)] flex-col gap-[30px] rounded-lg bg-white p-[30px] shadow-dialog"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col gap-[15px]">
            <div className="flex items-center gap-2.5">
              <span className="relative size-[25px] shrink-0" aria-hidden>
                <img src={warnCircle} alt="" width={25} height={25} className="absolute inset-0" />
                <span className="absolute inset-[24%] flex justify-center">
                  <img src={warnMark} alt="" width={3.25} height={13} />
                </span>
              </span>
              <h2 id="confirm-title" className="text-[18px] font-semibold leading-normal text-black">
                {title}
              </h2>
            </div>
            <p id="confirm-body" className="text-[13px] leading-5 text-[#4a4d56]">
              {body}
            </p>
          </div>
          <div className="flex justify-end gap-[5px]">
            <button
              type="button"
              onClick={onCancel}
              className="flex h-[30px] items-center justify-center rounded-[5px] border border-[#d6dae4] bg-white px-[30px] text-[13px] font-semibold leading-[1.5] text-[#818da1] hover:bg-surface-secondary"
            >
              Cancel
            </button>
            <button
              ref={confirmRef}
              type="button"
              onClick={onConfirm}
              className="flex h-[30px] min-w-[106px] items-center justify-center rounded-[5px] bg-brand px-[30px] text-[13px] font-semibold leading-[1.5] text-white hover:bg-brand/90"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>,
      document.body,
    );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40" onMouseDown={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-body"
        className="w-[400px] rounded-lg bg-white p-6 shadow-dialog"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-title" className="text-[16px] font-bold leading-[1.4] text-ink">
          {title}
        </h2>
        <p id="confirm-body" className="mt-2 text-[13px] leading-[1.5] text-ink-tertiary">
          {body}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-8 rounded-[4px] border border-line-button px-4 text-[13px] font-semibold text-ink-tertiary hover:bg-surface-secondary"
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className="h-8 rounded-[4px] bg-ink px-4 text-[13px] font-semibold text-white hover:bg-ink/90"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
