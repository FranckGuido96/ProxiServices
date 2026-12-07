import React, { useId, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDialogFocus } from '../../hooks/useDialogFocus';

interface ReasonDialogProps {
  title: string;
  description: string;
  label: string;
  confirmLabel: string;
  minLength?: number;
  // Où remettre le focus si le bouton qui a ouvert la fenêtre n'existe plus après la confirmation
  returnFocusRef?: RefObject<HTMLElement | null>;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

// Fenêtre qui demande un motif obligatoire (rejet d'une inscription, suspension d'un profil).
// À monter seulement quand elle est ouverte.
export const ReasonDialog: React.FC<ReasonDialogProps> = ({
  title,
  description,
  label,
  confirmLabel,
  minLength = 5,
  returnFocusRef,
  onConfirm,
  onClose,
}) => {
  const uid = useId();
  const titleId = `${uid}-title`;
  const fieldId = `${uid}-reason`;
  const errorId = `${uid}-error`;
  const dialogRef = useRef<HTMLDivElement>(null);
  const [reason, setReason] = useState('');
  const [showError, setShowError] = useState(false);
  useDialogFocus(dialogRef, onClose, returnFocusRef);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < minLength) {
      setShowError(true);
      return;
    }
    onConfirm(trimmed);
  };

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 bg-black/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center px-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="bg-surface dark:bg-[#1A1A1E] border border-border dark:border-white/10 rounded-2xl p-5 shadow-2xl w-full max-w-sm outline-none"
      >
        <form onSubmit={handleSubmit} noValidate>
          <h3 id={titleId} className="text-sm font-bold text-text dark:text-white">
            {title}
          </h3>
          <p className="text-xs text-text-secondary dark:text-white/50 mt-1 mb-4 leading-relaxed">{description}</p>

          <label htmlFor={fieldId} className="block text-[10px] font-bold text-text-secondary dark:text-white/50 uppercase tracking-widest mb-1.5">
            {label} *
          </label>
          <textarea
            id={fieldId}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setShowError(false);
            }}
            rows={3}
            maxLength={200}
            aria-required="true"
            aria-invalid={showError}
            aria-describedby={showError ? errorId : undefined}
            className={`w-full text-xs p-3 border rounded-xl bg-background dark:bg-[#09090B] text-text dark:text-white focus:outline-none focus:ring-2 resize-none ${
              showError
                ? 'border-red-500 dark:border-red-500/70 focus:ring-red-500/30'
                : 'border-border dark:border-white/10 focus:ring-primary-500/30 dark:focus:ring-emerald-500/30'
            }`}
          />
          {showError && (
            <p id={errorId} role="alert" className="text-[11px] text-red-500 mt-1">
              Indiquez un motif d'au moins {minLength} caractères.
            </p>
          )}

          <div className="flex gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-border dark:border-white/10 bg-background dark:bg-white/5 text-xs font-bold text-text dark:text-white hover:bg-border dark:hover:bg-white/10 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 text-xs font-bold text-white transition"
            >
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};