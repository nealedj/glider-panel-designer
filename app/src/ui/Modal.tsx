import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** The native top layer makes the rest of the editor inert and restores the opener on close. */
export function Modal({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="overlay" aria-label={label}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDownCapture={(e) => {
        if (e.key !== 'Tab') return;
        // Keep focus inside the dialog even at the browser chrome boundary.
        const items = [...ref.current!.querySelectorAll<HTMLElement>('button:enabled, input:enabled, select:enabled, textarea:enabled, a[href], summary, [tabindex="0"]')]
          .filter((el) => el.tabIndex >= 0 && el.getClientRects().length);
        const first = items[0];
        const last = items.at(-1);
        if (e.target === (e.shiftKey ? first : last)) {
          e.preventDefault();
          (e.shiftKey ? last : first)?.focus();
        }
      }}>
      {children}
    </dialog>
  );
}
