import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AdminReport, ReportReason, ReportStatus } from '../../types/admin';
import { formatDate } from '../../utils/format';
import { FilterChips } from './AdminControls';
import { ReasonDialog } from './ReasonDialog';
import { adminButton } from './styles';

interface ReportsPanelProps {
  reports: AdminReport[];
  onIgnore: (reportId: string) => void;
  onWarn: (reportId: string) => void;
  onSuspend: (providerId: string, reason: string) => void;
}

type ReportFilter = 'open' | 'treated';

// Seuil du cahier des charges : un profil cumulant 3 signalements non résolus est mis en révision
const REVIEW_THRESHOLD = 3;

const REASON_LABELS: Record<ReportReason, string> = {
  fake: 'Faux profil',
  scam: 'Arnaque',
  inappropriate: 'Contenu inapproprié',
  inactive: 'Prestataire inactif',
  other: 'Autre',
};

const OUTCOME_LABELS: Record<Exclude<ReportStatus, 'open'>, string> = {
  ignored: 'Ignoré',
  warned: 'Prestataire averti',
  suspended: 'Profil suspendu',
};

export const ReportsPanel: React.FC<ReportsPanelProps> = ({ reports, onIgnore, onWarn, onSuspend }) => {
  const [filter, setFilter] = useState<ReportFilter>('open');
  const [suspendTarget, setSuspendTarget] = useState<AdminReport | null>(null);
  // Cible de repli du focus : après une suspension, le bouton « Suspendre » quitte la liste des ouverts
  const panelRef = useRef<HTMLDivElement>(null);

  const openCounts = useMemo(
    () =>
      reports.reduce<Record<string, number>>((acc, report) => {
        if (report.status === 'open') acc[report.providerId] = (acc[report.providerId] ?? 0) + 1;
        return acc;
      }, {}),
    [reports]
  );

  const openTotal = reports.filter((r) => r.status === 'open').length;
  const treatedTotal = reports.length - openTotal;

  const visible = reports
    .filter((r) => (filter === 'open' ? r.status === 'open' : r.status !== 'open'))
    .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));

  return (
    <div ref={panelRef} tabIndex={-1} className="space-y-3 outline-none">
      <FilterChips<ReportFilter>
        label="Filtrer les signalements par statut"
        options={[
          { value: 'open', label: 'Ouverts', count: openTotal },
          { value: 'treated', label: 'Traités', count: treatedTotal },
        ]}
        value={filter}
        onChange={setFilter}
      />

      {visible.length === 0 ? (
        <p className="text-center text-xs text-text-secondary dark:text-white/50 py-10">Aucun signalement dans cette liste.</p>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((report) => {
            const openOnProvider = openCounts[report.providerId] ?? 0;
            return (
              <li
                key={report.id}
                className="bg-surface dark:bg-[#121215] border border-border dark:border-white/10 rounded-2xl p-4 shadow-sm dark:shadow-xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-text dark:text-white">{report.providerName}</h3>
                    <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                      {REASON_LABELS[report.reason]}
                    </p>
                  </div>
                  <span className="text-[10px] text-text-secondary dark:text-white/40 shrink-0">{formatDate(report.reportedAt)}</span>
                </div>

                {report.details && (
                  <p className="text-xs text-text-secondary dark:text-white/70 leading-snug mt-2">"{report.details}"</p>
                )}
                <p className="text-[11px] text-text-secondary dark:text-white/40 mt-1.5">Signalé par {report.reporter}</p>

                {report.status === 'open' && openOnProvider >= REVIEW_THRESHOLD && (
                  <p className="flex items-start gap-1.5 mt-2.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-[#2A1D08] border border-amber-300 dark:border-amber-500/30 rounded-xl p-2.5 leading-snug">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" aria-hidden="true" />
                    {openOnProvider} signalements ouverts : seuil de révision atteint
                  </p>
                )}

                {report.status === 'open' ? (
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => onIgnore(report.id)}
                      aria-label={`Ignorer le signalement sur ${report.providerName}`}
                      className={adminButton.neutral}
                    >
                      Ignorer
                    </button>
                    <button
                      type="button"
                      onClick={() => onWarn(report.id)}
                      aria-label={`Avertir ${report.providerName}`}
                      className={adminButton.warning}
                    >
                      Avertir
                    </button>
                    <button
                      type="button"
                      onClick={() => setSuspendTarget(report)}
                      aria-label={`Suspendre ${report.providerName}`}
                      className={adminButton.danger}
                    >
                      Suspendre
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] font-semibold text-text-secondary dark:text-white/50 mt-3">
                    {OUTCOME_LABELS[report.status]}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {suspendTarget && (
        <ReasonDialog
          title={`Suspendre ${suspendTarget.providerName}`}
          description="Le profil ne sera plus proposé aux clients et ses signalements ouverts seront clos. Indiquez le motif : il sera conservé dans l'historique."
          label="Motif"
          confirmLabel="Suspendre le profil"
          returnFocusRef={panelRef}
          onConfirm={(reason) => {
            onSuspend(suspendTarget.providerId, reason);
            setSuspendTarget(null);
          }}
          onClose={() => setSuspendTarget(null)}
        />
      )}
    </div>
  );
};