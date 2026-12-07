import React, { useMemo, useState } from 'react';
import { Check, ShieldCheck, X } from 'lucide-react';
import { AdminProvider, ProviderStatus } from '../../types/admin';
import { formatDate } from '../../utils/format';
import { FilterChips } from './AdminControls';
import { ReasonDialog } from './ReasonDialog';
import { adminButton } from './styles';

interface ProvidersPanelProps {
  providers: AdminProvider[];
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
  onSuspend: (id: string, reason: string) => void;
  onReactivate: (id: string) => void;
}

type DialogState = { kind: 'reject' | 'suspend'; provider: AdminProvider } | null;

const STATUS_STYLES: Record<ProviderStatus, { label: string; className: string }> = {
  pending: {
    label: 'En attente',
    className: 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-[#2A1D08] dark:text-amber-300 dark:border-amber-500/30',
  },
  active: {
    label: 'Actif',
    className: 'bg-primary-50 text-primary-700 border-primary-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  suspended: {
    label: 'Suspendu',
    className: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-500/30',
  },
  rejected: {
    label: 'Rejeté',
    className: 'bg-background text-text-secondary border-border dark:bg-white/5 dark:text-white/60 dark:border-white/10',
  },
};

const FILTERS: { value: ProviderStatus; label: string }[] = [
  { value: 'pending', label: 'En attente' },
  { value: 'active', label: 'Actifs' },
  { value: 'suspended', label: 'Suspendus' },
  { value: 'rejected', label: 'Rejetés' },
];

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

const DocumentItem: React.FC<{ label: string; provided: boolean }> = ({ label, provided }) => (
  <li className="flex items-center gap-2 text-xs">
    {provided ? (
      <Check className="w-3.5 h-3.5 text-primary-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
    ) : (
      <X className="w-3.5 h-3.5 text-red-500 shrink-0" aria-hidden="true" />
    )}
    <span className="text-text dark:text-white/80">{label}</span>
    <span className={provided ? 'text-text-secondary dark:text-white/40' : 'text-red-500'}>
      {provided ? 'fourni' : 'manquant'}
    </span>
  </li>
);

export const ProvidersPanel: React.FC<ProvidersPanelProps> = ({
  providers,
  onApprove,
  onReject,
  onSuspend,
  onReactivate,
}) => {
  const [filter, setFilter] = useState<ProviderStatus>('pending');
  const [dialog, setDialog] = useState<DialogState>(null);

  const counts = useMemo(() => {
    const result: Record<ProviderStatus, number> = { pending: 0, active: 0, suspended: 0, rejected: 0 };
    providers.forEach((p) => {
      result[p.status] += 1;
    });
    return result;
  }, [providers]);

  // Les inscriptions en attente se traitent dans l'ordre d'arrivée ; les autres listes, du plus récent au plus ancien
  const visible = providers
    .filter((p) => p.status === filter)
    .sort((a, b) =>
      filter === 'pending' ? a.registeredAt.localeCompare(b.registeredAt) : b.registeredAt.localeCompare(a.registeredAt)
    );

  return (
    <div className="space-y-3">
      <FilterChips
        label="Filtrer les prestataires par statut"
        options={FILTERS.map((f) => ({ ...f, count: counts[f.value] }))}
        value={filter}
        onChange={setFilter}
      />

      {visible.length === 0 ? (
        <p className="text-center text-xs text-text-secondary dark:text-white/50 py-10">Aucun prestataire dans cette liste.</p>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((provider) => {
            const status = STATUS_STYLES[provider.status];
            const documentsComplete = provider.hasIdentityDocument && provider.hasAddressProof;
            return (
              <li
                key={provider.id}
                className="bg-surface dark:bg-[#121215] border border-border dark:border-white/10 rounded-2xl p-4 shadow-sm dark:shadow-xl"
              >
                <div className="flex items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="w-10 h-10 rounded-full bg-primary-50 dark:bg-emerald-950 border border-primary-200 dark:border-emerald-500/30 flex items-center justify-center text-xs font-bold text-primary-700 dark:text-emerald-300 shrink-0"
                  >
                    {getInitials(provider.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-sm font-bold text-text dark:text-white">{provider.name}</h3>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${status.className}`}>
                        {status.label}
                      </span>
                      {provider.isVerified && (
                        <span className="bg-primary-50 dark:bg-emerald-950 border border-primary-200 dark:border-emerald-500/30 text-primary-700 dark:text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                          Vérifié
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-primary-700 dark:text-emerald-400 font-medium mt-0.5">
                      {provider.trade} • {provider.commune}
                    </p>
                    <p className="text-[11px] text-text-secondary dark:text-white/50 mt-0.5">
                      Inscrit le {formatDate(provider.registeredAt)} • {provider.phone}
                    </p>
                  </div>
                </div>

                {provider.status === 'pending' && (
                  <>
                    <ul className="mt-3 space-y-1.5" aria-label={`Documents de ${provider.name}`}>
                      <DocumentItem label="Pièce d'identité (CNI/Passeport)" provided={provider.hasIdentityDocument} />
                      <DocumentItem label="Justificatif de domicile" provided={provider.hasAddressProof} />
                    </ul>
                    <p className="text-[11px] text-text-secondary dark:text-white/50 mt-2 leading-snug">
                      {documentsComplete
                        ? 'Documents complets : le badge « Vérifié » sera attribué à la validation.'
                        : 'Documents incomplets : le compte sera validé sans le badge « Vérifié ».'}
                    </p>
                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => onApprove(provider.id)}
                        aria-label={`Valider l'inscription de ${provider.name}`}
                        className={adminButton.primary}
                      >
                        Valider
                      </button>
                      <button
                        type="button"
                        onClick={() => setDialog({ kind: 'reject', provider })}
                        aria-label={`Rejeter l'inscription de ${provider.name}`}
                        className={adminButton.danger}
                      >
                        Rejeter
                      </button>
                    </div>
                  </>
                )}

                {provider.status === 'active' && (
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => setDialog({ kind: 'suspend', provider })}
                      aria-label={`Suspendre ${provider.name}`}
                      className={adminButton.danger}
                    >
                      Suspendre
                    </button>
                  </div>
                )}

                {provider.status === 'suspended' && (
                  <>
                    {provider.statusReason && (
                      <p className="text-[11px] text-text-secondary dark:text-white/50 mt-3 leading-snug">
                        <span className="font-semibold">Motif :</span> {provider.statusReason}
                      </p>
                    )}
                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => onReactivate(provider.id)}
                        aria-label={`Réactiver ${provider.name}`}
                        className={adminButton.primary}
                      >
                        Réactiver
                      </button>
                    </div>
                  </>
                )}

                {provider.status === 'rejected' && provider.statusReason && (
                  <p className="text-[11px] text-text-secondary dark:text-white/50 mt-3 leading-snug">
                    <span className="font-semibold">Motif :</span> {provider.statusReason}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {dialog && (
        <ReasonDialog
          title={dialog.kind === 'reject' ? `Rejeter l'inscription de ${dialog.provider.name}` : `Suspendre ${dialog.provider.name}`}
          description={
            dialog.kind === 'reject'
              ? "Indiquez le motif du rejet : il sera conservé dans l'historique."
              : "Le profil ne sera plus proposé aux clients. Indiquez le motif : il sera conservé dans l'historique."
          }
          label="Motif"
          confirmLabel={dialog.kind === 'reject' ? "Rejeter l'inscription" : 'Suspendre le profil'}
          onConfirm={(reason) => {
            if (dialog.kind === 'reject') onReject(dialog.provider.id, reason);
            else onSuspend(dialog.provider.id, reason);
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
};