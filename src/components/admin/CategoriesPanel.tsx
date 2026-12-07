import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { AdminCategory } from '../../types/admin';
import { CategoryIcon } from '../CategoryIcon';
import { FilterChips } from './AdminControls';
import { CategoryDialog } from './CategoryDialog';
import { adminButton } from './styles';

interface CategoriesPanelProps {
  categories: AdminCategory[];
  providerCounts: Record<string, number>;
  isTitleTaken: (title: string, excludeId?: string) => boolean;
  onAdd: (title: string, iconName: string) => void;
  onUpdate: (id: string, title: string, iconName: string) => void;
  onArchive: (id: string) => void;
  onRestore: (id: string) => void;
}

type CategoryFilter = 'active' | 'archived';
type DialogState = { mode: 'create' } | { mode: 'edit'; category: AdminCategory } | null;

const formatProviderCount = (count: number) => `${count} prestataire${count > 1 ? 's' : ''} actif${count > 1 ? 's' : ''}`;

export const CategoriesPanel: React.FC<CategoriesPanelProps> = ({
  categories,
  providerCounts,
  isTitleTaken,
  onAdd,
  onUpdate,
  onArchive,
  onRestore,
}) => {
  const [filter, setFilter] = useState<CategoryFilter>('active');
  const [dialog, setDialog] = useState<DialogState>(null);

  const activeCount = categories.filter((c) => !c.archived).length;
  const archivedCount = categories.length - activeCount;

  const visible = categories
    .filter((c) => c.archived === (filter === 'archived'))
    .sort((a, b) => a.title.localeCompare(b.title, 'fr'));

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setDialog({ mode: 'create' })}
        className="w-full flex items-center justify-center gap-2 bg-primary-700 hover:bg-primary-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-semibold text-sm py-3 rounded-xl transition outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:focus-visible:ring-emerald-400"
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
        Ajouter un métier
      </button>

      <FilterChips<CategoryFilter>
        label="Filtrer les catégories"
        options={[
          { value: 'active', label: 'Actives', count: activeCount },
          { value: 'archived', label: 'Archivées', count: archivedCount },
        ]}
        value={filter}
        onChange={setFilter}
      />

      {visible.length === 0 ? (
        <p className="text-center text-xs text-text-secondary dark:text-white/50 py-10">Aucune catégorie dans cette liste.</p>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((category) => {
            const count = providerCounts[category.id] ?? 0;
            return (
              <li
                key={category.id}
                className="bg-surface dark:bg-[#121215] border border-border dark:border-white/10 rounded-2xl p-4 shadow-sm dark:shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="w-11 h-11 rounded-full bg-amber-50 border border-amber-300 dark:bg-[#2A1D08] dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0"
                  >
                    <CategoryIcon iconName={category.iconName} className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-text dark:text-white">{category.title}</h3>
                    <p className="text-[11px] text-text-secondary dark:text-white/50 mt-0.5">
                      {category.archived
                        ? "Archivée : n'est plus proposée aux clients ni à l'inscription"
                        : formatProviderCount(count)}
                    </p>
                  </div>
                </div>

                {!category.archived && count > 0 && (
                  <p className="text-[11px] text-text-secondary dark:text-white/40 mt-2.5 leading-snug">
                    Archiver ce métier ne retire pas ses prestataires : ils gardent leur fiche.
                  </p>
                )}

                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => setDialog({ mode: 'edit', category })}
                    aria-label={`Modifier ${category.title}`}
                    className={adminButton.neutral}
                  >
                    Modifier
                  </button>
                  {category.archived ? (
                    <button
                      type="button"
                      onClick={() => onRestore(category.id)}
                      aria-label={`Restaurer ${category.title}`}
                      className={adminButton.primary}
                    >
                      Restaurer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onArchive(category.id)}
                      aria-label={`Archiver ${category.title}`}
                      className={adminButton.warning}
                    >
                      Archiver
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {dialog && (
        <CategoryDialog
          mode={dialog.mode}
          initialTitle={dialog.mode === 'edit' ? dialog.category.title : undefined}
          initialIcon={dialog.mode === 'edit' ? dialog.category.iconName : undefined}
          isTitleTaken={(title) => isTitleTaken(title, dialog.mode === 'edit' ? dialog.category.id : undefined)}
          onConfirm={(title, iconName) => {
            if (dialog.mode === 'edit') onUpdate(dialog.category.id, title, iconName);
            else onAdd(title, iconName);
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
};