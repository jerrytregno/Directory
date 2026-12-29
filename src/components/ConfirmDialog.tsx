"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

export function ConfirmDialog({
  open,
  title,
  confirmLabel,
  pending = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  confirmLabel: string;
  pending?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#111827]/40 px-4"
      role="presentation"
      onMouseDown={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="w-full max-w-sm rounded-md border border-line bg-white p-6 shadow-[0_16px_40px_rgba(18,32,51,0.16)]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <p
          id="confirm-dialog-title"
          className="text-center text-base font-semibold text-ink"
        >
          {title}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-sand"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-md bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark disabled:opacity-60"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? "Submitting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
