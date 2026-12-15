'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/** Di HP muncul dari bawah, di desktop di tengah. */
export function Modal({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);

    return (
        <dialog ref={ref} aria-label={label}
            onCancel={(e) => { e.preventDefault(); onClose(); }}
            onClick={(e) => { if (e.target === ref.current) onClose(); }}
            className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-white p-0 backdrop:bg-black/40 md:m-auto md:max-w-md md:rounded-3xl">
            {children}
        </dialog>
    );
}
