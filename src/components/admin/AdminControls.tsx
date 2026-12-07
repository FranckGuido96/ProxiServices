import React, { useRef } from 'react';

export type AdminTabId = 'overview' | 'providers' | 'reviews' | 'reports' | 'categories';

export interface AdminTabItem {
  id: AdminTabId;
  label: string;
  count?: number;
  // Précise ce que compte le nombre, pour les lecteurs d'écran (ex. « en attente »)
  countLabel?: string;
}

interface AdminTabsProps {
  tabs: AdminTabItem[];
  active: AdminTabId;
  onChange: (id: AdminTabId) => void;
}

// Les identifiants "admin-tab-…" et "admin-tabpanel-…" sont repris dans AdminDashboard.tsx
export const AdminTabs: React.FC<AdminTabsProps> = ({ tabs, active, onChange }) => {
  const tabRefs = useRef<Partial<Record<AdminTabId, HTMLButtonElement | null>>>({});

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex === null) return;

    e.preventDefault();
    const nextTab = tabs[nextIndex].id;
    onChange(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Sections du back-office"
      className="bg-surface dark:bg-[#121215] p-1 rounded-2xl border border-border dark:border-white/10 flex items-center gap-1 shadow-sm dark:shadow-lg overflow-x-auto"
    >
      {tabs.map(({ id, label, count, countLabel }, index) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`admin-tab-${id}`}
            aria-selected={isActive}
            aria-controls={`admin-tabpanel-${id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:focus-visible:ring-emerald-400 ${
              isActive
                ? 'bg-primary-700 dark:bg-emerald-500 text-white dark:text-slate-950 shadow-md'
                : 'text-text-secondary dark:text-white/60 hover:text-text dark:hover:text-white'
            }`}
          >
            <span>{label}</span>
            {count !== undefined && count > 0 && (
              <span
                className={`min-w-[1.25rem] px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  isActive
                    ? 'bg-white/25 text-white dark:bg-black/15 dark:text-slate-950'
                    : 'bg-amber-100 text-amber-700 dark:bg-[#2A1D08] dark:text-amber-400'
                }`}
              >
                {count}
                {countLabel && <span className="sr-only"> {countLabel}</span>}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

interface FilterOption<T extends string> {
  value: T;
  label: string;
  count: number;
}

interface FilterChipsProps<T extends string> {
  label: string;
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function FilterChips<T extends string>({ label, options, value, onChange }: FilterChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto pb-1">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:focus-visible:ring-emerald-400 ${
              isActive
                ? 'bg-primary-700 dark:bg-emerald-500 border-primary-700 dark:border-emerald-500 text-white dark:text-slate-950'
                : 'bg-surface dark:bg-[#121215] border-border dark:border-white/10 text-text-secondary dark:text-white/60 hover:text-text dark:hover:text-white'
            }`}
          >
            {option.label} ({option.count})
          </button>
        );
      })}
    </div>
  );
}