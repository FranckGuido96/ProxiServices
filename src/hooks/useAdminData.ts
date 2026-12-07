import { useMemo, useRef, useState } from 'react';
import {
  AdminActivity,
  AdminCategory,
  AdminProvider,
  AdminReport,
  AdminReview,
  AdminStats,
  AdminSuspensionRecord,
} from '../types/admin';
import {
  initialActivity,
  initialCategories,
  initialProviders,
  initialReports,
  initialReviews,
} from '../data/adminDemo';
import { normalizeText } from '../utils/text';

const MAX_ACTIVITY = 20;

// Données et actions du back-office. Tout reste en mémoire : rien n'est enregistré.
// TODO Supabase : chaque action deviendra une requête, avec contrôle du rôle administrateur côté serveur
export function useAdminData() {
  const [providers, setProviders] = useState<AdminProvider[]>(initialProviders);
  const [reviews, setReviews] = useState<AdminReview[]>(initialReviews);
  const [reports, setReports] = useState<AdminReport[]>(initialReports);
  const [categories, setCategories] = useState<AdminCategory[]>(initialCategories);
  const [activity, setActivity] = useState<AdminActivity[]>(initialActivity);
  // Historique des suspensions : contrairement au journal d'activité, il n'est pas limité à 20 entrées
  const [suspensionHistory, setSuspensionHistory] = useState<AdminSuspensionRecord[]>([]);
  const activityCounter = useRef(0);
  const categoryCounter = useRef(0);
  const suspensionCounter = useRef(0);

  const logActivity = (text: string) => {
    activityCounter.current += 1;
    const entry: AdminActivity = { id: `act-${activityCounter.current}`, text, time: "À l'instant" };
    setActivity((prev) => [entry, ...prev].slice(0, MAX_ACTIVITY));
  };

  const updateProvider = (id: string, patch: Partial<AdminProvider>) =>
    setProviders((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const approveProvider = (id: string) => {
    const provider = providers.find((p) => p.id === id);
    if (!provider) return;
    // Le badge « Vérifié » exige les deux documents
    const isVerified = provider.hasIdentityDocument && provider.hasAddressProof;
    updateProvider(id, { status: 'active', isVerified, statusReason: undefined });
    logActivity(`Inscription de ${provider.name} validée${isVerified ? ' (badge Vérifié attribué)' : ''}`);
  };

  const rejectProvider = (id: string, reason: string) => {
    const provider = providers.find((p) => p.id === id);
    if (!provider) return;
    updateProvider(id, { status: 'rejected', isVerified: false, statusReason: reason });
    logActivity(`Inscription de ${provider.name} rejetée`);
  };

  const suspendProvider = (id: string, reason: string) => {
    const provider = providers.find((p) => p.id === id);
    if (!provider) return;
    updateProvider(id, { status: 'suspended', statusReason: reason });
    // Le motif est gardé dans l'historique : la réactivation efface seulement le motif courant du profil
    suspensionCounter.current += 1;
    const record: AdminSuspensionRecord = {
      id: `susp-${suspensionCounter.current}`,
      providerId: id,
      providerName: provider.name,
      reason,
      suspendedAt: new Date().toISOString(),
    };
    setSuspensionHistory((prev) => [record, ...prev]);
    // Suspendre un profil clôt ses signalements encore ouverts
    setReports((prev) => prev.map((r) => (r.providerId === id && r.status === 'open' ? { ...r, status: 'suspended' } : r)));
    logActivity(`Profil de ${provider.name} suspendu`);
  };

  const reactivateProvider = (id: string) => {
    const provider = providers.find((p) => p.id === id);
    if (!provider) return;
    updateProvider(id, { status: 'active', statusReason: undefined });
    logActivity(`Profil de ${provider.name} réactivé`);
  };

  const publishReview = (id: string) => {
    const review = reviews.find((r) => r.id === id);
    if (!review) return;
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'published' } : r)));
    logActivity(`Avis de ${review.author} sur ${review.providerName} publié`);
  };

  const rejectReview = (id: string) => {
    const review = reviews.find((r) => r.id === id);
    if (!review) return;
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'rejected' } : r)));
    logActivity(`Avis de ${review.author} sur ${review.providerName} rejeté`);
  };

  const ignoreReport = (id: string) => {
    const report = reports.find((r) => r.id === id);
    if (!report) return;
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'ignored' } : r)));
    logActivity(`Signalement sur ${report.providerName} ignoré`);
  };

  const warnProvider = (id: string) => {
    const report = reports.find((r) => r.id === id);
    if (!report) return;
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'warned' } : r)));
    logActivity(`Avertissement enregistré pour ${report.providerName}`);
  };

  // ----- Catégories et métiers -----
  const isCategoryTitleTaken = (title: string, excludeId?: string): boolean =>
    categories.some((c) => c.id !== excludeId && normalizeText(c.title) === normalizeText(title));

  const addCategory = (title: string, iconName: string) => {
    categoryCounter.current += 1;
    const category: AdminCategory = {
      id: `cat-new-${categoryCounter.current}`,
      title,
      iconName,
      archived: false,
    };
    setCategories((prev) => [...prev, category]);
    logActivity(`Catégorie « ${title} » créée`);
  };

  const updateCategory = (id: string, title: string, iconName: string) => {
    const category = categories.find((c) => c.id === id);
    if (!category) return;
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, title, iconName } : c)));

    if (category.title !== title) {
      // Les prestataires gardent leur métier sous son nouveau nom
      // (avec la base de données, ils seront reliés à la catégorie par son identifiant)
      setProviders((prev) =>
        prev.map((p) => (normalizeText(p.trade) === normalizeText(category.title) ? { ...p, trade: title } : p))
      );
      logActivity(`Catégorie « ${category.title} » renommée en « ${title} »`);
    } else {
      logActivity(`Catégorie « ${title} » modifiée`);
    }
  };

  const archiveCategory = (id: string) => {
    const category = categories.find((c) => c.id === id);
    if (!category) return;
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, archived: true } : c)));
    logActivity(`Catégorie « ${category.title} » archivée`);
  };

  const restoreCategory = (id: string) => {
    const category = categories.find((c) => c.id === id);
    if (!category) return;
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, archived: false } : c)));
    logActivity(`Catégorie « ${category.title} » restaurée`);
  };

  // Nombre de prestataires actifs par catégorie (ce que les clients peuvent trouver)
  const categoryProviderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    providers.forEach((provider) => {
      if (provider.status !== 'active') return;
      const category = categories.find((c) => normalizeText(c.title) === normalizeText(provider.trade));
      if (category) counts[category.id] = (counts[category.id] ?? 0) + 1;
    });
    return counts;
  }, [providers, categories]);

  const stats = useMemo<AdminStats>(
    () => ({
      activeProviders: providers.filter((p) => p.status === 'active').length,
      pendingProviders: providers.filter((p) => p.status === 'pending').length,
      suspendedProviders: providers.filter((p) => p.status === 'suspended').length,
      pendingReviews: reviews.filter((r) => r.status === 'pending').length,
      openReports: reports.filter((r) => r.status === 'open').length,
    }),
    [providers, reviews, reports]
  );

  return {
    providers,
    reviews,
    reports,
    categories,
    categoryProviderCounts,
    activity,
    suspensionHistory,
    stats,
    approveProvider,
    rejectProvider,
    suspendProvider,
    reactivateProvider,
    publishReview,
    rejectReview,
    ignoreReport,
    warnProvider,
    isCategoryTitleTaken,
    addCategory,
    updateCategory,
    archiveCategory,
    restoreCategory,
  };
}