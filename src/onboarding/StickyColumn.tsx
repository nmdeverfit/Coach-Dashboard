import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Today's Brief in the onboarding artifact (the user's call): the page scrolls as one, and once the brief's end is in
 * view it stays there (sticky to the bottom of the view) while the right column scrolls on. A brief shorter than the
 * view sticks to the top and still fills the view's height.
 */
export function StickyColumn({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, minHeight: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    const scroller = el?.closest<HTMLElement>('[data-view-layer]');
    if (!el || !scroller) return;
    const measure = () => {
      const view = scroller.clientHeight;
      const top = Math.min(0, view - el.offsetHeight);
      setPos((p) => (p.top === top && p.minHeight === view ? p : { top, minHeight: view }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(scroller);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={`sticky self-start ${className}`} style={{ top: pos.top, minHeight: pos.minHeight || undefined }}>
      {children}
    </div>
  );
}
