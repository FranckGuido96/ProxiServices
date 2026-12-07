import React, { useId, useRef, useState } from 'react';
import { CategoryIcon } from '../CategoryIcon';
import { useDialogFocus } from '../../hooks/useDialogFocus';

const MIN_TITLE_LENGTH = 2;
const MAX_TITLE_LENGTH = 30;

// Les icônes que l'application sait afficher (voir CategoryIcon)
const ICON_OPTIONS = [
  { value: 'Wrench', label: 'Clé' },
  { value: 'Zap', label: 'Éclair' },
  { value: 'Hammer', label: 'Marteau' },
  { value: 'Paintbrush', label: 'Pinceau' },
  { value: 'Pipette', label: 'Tuyau' },
  { value: 'BrickWall', label: 'Briques' },
  { value: 'Snowflake', label: 'Flocon' },
  { value: 'Laptop', label: 'Ordinateur' },
  { value: 'Car', label: 'Voiture' },
  { value: 'Building2', label: 'Bâtiment' },
];

interface CategoryDialogProps {
  mode: 'create' | 'edit';
  initialTitle?: string;
  initialIcon?: string;
  isTitleTaken: (title: string) => boolean;
  onConfirm: (title: string, iconName: string) => void;
  onClose: () => void;
}

// Fenêtre d'ajout ou de modification d'un métier. À monter seulement quand elle est ouverte.
export const CategoryDialog: React.FC<CategoryDialogProps> = ({
  mode,
  initialTitle = '',
  initialIcon = 'Wrench',
  isTitleTaken,
  onConfirm,
  onClose,
}) => {
  const uid = useId();
  const titleId = `${uid}-title`;
  const fieldId = `${uid}-name`;
  const errorId = `${uid}-error`;
  const dialogRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState(initialTitle);
  const [icon, setIcon] = useState(initialIcon);
  const [error, setError] = useState<string | null>(null);
  useDialogFocus(dialogRef, onClose);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < MIN_TITLE_LENGTH) {
      setError(`Entrez un nom de métier (${MIN_TITLE_LENGTH} caractères minimum).`);
      return;
    }
    if (isTitleTaken(trimmed)) {
      setError('Ce métier existe déjà.');
      return;
    }
    onConfirm(trimmed, icon);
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
        className="bg-surface dark:bg-[#1A1A1E] border border-border dark:border-white/10 rounded-2xl p-5 shadow-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto outline-none"
      >
        <form onSubmit={handleSubmit} noValidate>
          <h3 id={titleId} className="text-sm font-bold text-text dark:text-white mb-4">
            {mode === 'create' ? 'Ajouter un métier' : 'Modifier le métier'}
          </h3>

          <label
            htmlFor={fieldId}
            className="block text-[10px] font-bold text-text-secondary dark:text-white/50 uppercase tracking-widest mb-1.5"
          >
            Nom du métier *
          </label>
          <input
            id={fieldId}
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            maxLength={MAX_TITLE_LENGTH}
            placeholder="Ex: Carreleur"
            autoComplete="off"
            aria-required="true"
            aria-invalid={error !== null}
            aria-describedby={error ? errorId : undefined}
            className={`w-full text-sm p-3 border rounded-xl bg-background dark:bg-[#09090B] text-text dark:text-white placeholder:text-text-secondary/60 dark:placeholder:text-white/30 focus:outline-none focus:ring-2 ${
              error
                ? 'border-red-500 dark:border-red-500/70 focus:ring-red-500/30'
                : 'border-border dark:border-white/10 focus:ring-primary-500/30 dark:focus:ring-emerald-500/30'
            }`}
          />
          {error && (
            <p id={errorId} role="alert" className="text-[11px] text-red-500 mt-1">
              {error}
            </p>
          )}

          <fieldset className="mt-4">
            <legend className="block text-[10px] font-bold text-text-secondary dark:text-white/50 uppercase tracking-widest mb-1.5">
              Icône
            </legend>
            <div className="grid grid-cols-5 gap-2">
              {ICON_OPTIONS.map(({ value, label }) => (
                <label key={value} className="relative block">
                  <input
                    type="radio"
                    name={`${uid}-icon`}
                    value={value}
                    checked={icon === value}
                    onChange={() => setIcon(value)}
                    className="peer sr-only"
                  />
                  <span className="flex items-center justify-center h-11 rounded-xl border cursor-pointer transition border-border dark:border-white/10 bg-background dark:bg-[#09090B] text-text-secondary dark:text-white/50 hover:border-primary-300 dark:hover:border-white/25 peer-checked:border-amber-400 peer-checked:bg-amber-50 peer-checked:text-amber-600 dark:peer-checked:bg-[#2A1D08] dark:peer-checked:text-amber-400 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 dark:peer-focus-visible:ring-emerald-400">
                    <CategoryIcon iconName={value} className="w-5 h-5" />
                    <span className="sr-only">{label}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex gap-2 mt-5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-border dark:border-white/10 bg-background dark:bg-white/5 text-xs font-bold text-text dark:text-white hover:bg-border dark:hover:bg-white/10 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-primary-700 hover:bg-primary-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-xs font-bold text-white transition"
            >
              {mode === 'create' ? 'Ajouter' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};