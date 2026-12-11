import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './icons';

/** Accessible modal dialog with focus trap-lite, Escape to close and backdrop click. */
export function Modal({ children, onClose, label, className, wide }: { children: ReactNode; onClose: () => void; label: string; className?: string; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    if (el && !el.contains(document.activeElement)) {
      const f = el.querySelector<HTMLElement>('[autofocus], button, [href], input, textarea, select');
      f?.focus();
    }
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', h, true);
    return () => {
      window.removeEventListener('keydown', h, true);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="modal-back" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={'modal' + (wide ? ' wide' : '') + (className ? ' ' + className : '')} role="dialog" aria-modal="true" aria-label={label}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close">
          <Icon name="close" />
        </button>
        {children}
      </div>
    </div>
  );
}
