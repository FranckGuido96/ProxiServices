import React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Clock, Flag, MessageSquare, UserCheck } from 'lucide-react';
import { AdminActivity, AdminStats, WeeklyRegistrations } from '../../types/admin';
import { AdminTabId } from './AdminControls';

interface OverviewPanelProps {
  stats: AdminStats;
  activity: AdminActivity[];
  registrations: WeeklyRegistrations[];
  onOpenTab: (tab: AdminTabId) => void;
}

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  // Mis en avant en ambre quand il reste quelque chose à traiter
  highlight?: boolean;
  onClick?: () => void;
}

const cardClass =
  'bg-surface dark:bg-[#121215] p-3.5 rounded-2xl border border-border dark:border-white/10 shadow-sm dark:shadow-xl';

const KpiCard: React.FC<KpiCardProps> = ({ icon, label, value, highlight = false, onClick }) => {
  const iconClass =
    highlight && value > 0
      ? 'bg-amber-50 dark:bg-[#2A1D08] border-amber-300 dark:border-amber-500/30 text-amber-600 dark:text-amber-400'
      : 'bg-primary-50 dark:bg-emerald-950/60 border-primary-200 dark:border-emerald-500/30 text-primary-700 dark:text-emerald-400';

  const content = (
    <>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] uppercase tracking-wider font-semibold text-text-secondary dark:text-white/40">{label}</span>
        <div aria-hidden="true" className={`p-1.5 rounded-lg border ${iconClass}`}>
          {icon}
        </div>
      </div>
      <span className="text-2xl font-bold text-text dark:text-white tracking-tight">{value}</span>
    </>
  );

  if (!onClick) return <div className={cardClass}>{content}</div>;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left ${cardClass} hover:border-primary-300 dark:hover:border-emerald-500/40 active:scale-[0.98] transition outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:focus-visible:ring-emerald-400`}
    >
      {content}
    </button>
  );
};

interface ChartTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: unknown }>;
  label?: unknown;
}

// Infobulle en classes Tailwind : elle suit le thème clair ou sombre
const ChartTooltip: React.FC<ChartTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-border dark:border-white/10 bg-surface dark:bg-[#121215] px-3 py-2 text-xs shadow-lg">
      <p className="font-bold text-text dark:text-white">{String(label)}</p>
      <p className="text-text-secondary dark:text-white/60">{String(payload[0].value)} inscriptions</p>
    </div>
  );
};

export const OverviewPanel: React.FC<OverviewPanelProps> = ({ stats, activity, registrations, onOpenTab }) => {
  const totalRegistrations = registrations.reduce((sum, week) => sum + week.inscriptions, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <KpiCard icon={<UserCheck className="w-3.5 h-3.5" />} label="Prestataires actifs" value={stats.activeProviders} />
        <KpiCard
          icon={<Clock className="w-3.5 h-3.5" />}
          label="À valider"
          value={stats.pendingProviders}
          highlight
          onClick={() => onOpenTab('providers')}
        />
        <KpiCard
          icon={<MessageSquare className="w-3.5 h-3.5" />}
          label="Avis à modérer"
          value={stats.pendingReviews}
          highlight
          onClick={() => onOpenTab('reviews')}
        />
        <KpiCard
          icon={<Flag className="w-3.5 h-3.5" />}
          label="Signalements ouverts"
          value={stats.openReports}
          highlight
          onClick={() => onOpenTab('reports')}
        />
      </div>

      <section className={`${cardClass} p-4`} aria-labelledby="admin-chart-title">
        <div className="flex items-center justify-between mb-3">
          <h3 id="admin-chart-title" className="text-xs font-bold text-text dark:text-white uppercase tracking-wider">
            Inscriptions par semaine
          </h3>
          <span className="text-[11px] text-text-secondary dark:text-white/40">{totalRegistrations} sur 8 semaines</span>
        </div>
        {/* currentColor des axes = couleur de ce conteneur, différente selon le thème */}
        <div className="h-44 -ml-2 text-text-secondary dark:text-white/40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={registrations}>
              <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'currentColor' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'currentColor' }} axisLine={false} tickLine={false} width={28} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(52, 211, 153, 0.08)' }} />
              <Bar dataKey="inscriptions" fill="#2FA866" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className={`${cardClass} p-4`} aria-labelledby="admin-activity-title">
        <h3 id="admin-activity-title" className="text-xs font-bold text-text dark:text-white uppercase tracking-wider mb-3">
          Activité récente
        </h3>
        <ul className="space-y-2.5">
          {activity.slice(0, 6).map((event) => (
            <li key={event.id} className="flex items-start justify-between gap-3">
              <span className="text-xs text-text dark:text-white/80 leading-snug">{event.text}</span>
              <span className="text-[10px] text-text-secondary dark:text-white/40 shrink-0">{event.time}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};