import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AdminTabs, AdminTabId, AdminTabItem } from '../components/admin/AdminControls';
import { OverviewPanel } from '../components/admin/OverviewPanel';
import { ProvidersPanel } from '../components/admin/ProvidersPanel';
import { ReviewsPanel } from '../components/admin/ReviewsPanel';
import { ReportsPanel } from '../components/admin/ReportsPanel';
import { CategoriesPanel } from '../components/admin/CategoriesPanel';
import { useAdminData } from '../hooks/useAdminData';
import { weeklyRegistrations } from '../data/adminDemo';

// TODO Supabase : réserver cette page aux administrateurs (rôle vérifié côté serveur, double authentification obligatoire)
export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const admin = useAdminData();

  const tabs: AdminTabItem[] = [
    { id: 'overview', label: 'Aperçu' },
    { id: 'providers', label: 'Prestataires', count: admin.stats.pendingProviders, countLabel: 'en attente' },
    { id: 'reviews', label: 'Avis', count: admin.stats.pendingReviews, countLabel: 'à modérer' },
    { id: 'reports', label: 'Signalements', count: admin.stats.openReports, countLabel: 'ouverts' },
    { id: 'categories', label: 'Catégories' },
  ];

  // Attributs communs des panneaux : reliés à leur onglet par les identifiants de AdminTabs
  const panelProps = (tab: AdminTabId) => ({
    role: 'tabpanel',
    id: `admin-tabpanel-${tab}`,
    'aria-labelledby': `admin-tab-${tab}`,
    hidden: activeTab !== tab,
    tabIndex: 0,
    className:
      'outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:focus-visible:ring-emerald-400 rounded-2xl',
  });

  return (
    <div className="min-h-screen bg-background dark:bg-[#08080A] text-text dark:text-[#F5F5F5] pb-10">
      <header className="bg-gradient-to-b from-primary-500 to-primary-700 dark:from-[#0B1E16] dark:via-[#0F281E] dark:to-[#0A1A14] px-4 pt-5 pb-6 rounded-b-3xl border-b border-primary-600/30 dark:border-emerald-500/20 shadow-xl">
        <div className="mx-auto w-full max-w-3xl flex items-center gap-3">
          <Link
            to="/"
            aria-label="Quitter le back-office"
            className="p-1.5 rounded-xl bg-white/15 dark:bg-white/5 border border-white/25 dark:border-white/10 text-white/90 hover:text-white transition outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <span className="text-[9px] uppercase tracking-[0.25em] font-semibold text-white/80 dark:text-emerald-400">
              PROXISERVICES • ADMIN
            </span>
            <h1 className="text-lg font-serif italic font-bold text-white leading-tight">Back-office</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pt-4 space-y-4">
        <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-[#2A1D08] border border-amber-300 dark:border-amber-500/30 rounded-xl p-3">
          Démonstration : données fictives. Les actions modifient l'écran mais ne sont pas enregistrées.
        </p>

        <AdminTabs tabs={tabs} active={activeTab} onChange={setActiveTab} />

        <div {...panelProps('overview')}>
          {activeTab === 'overview' && (
            <OverviewPanel
              stats={admin.stats}
              activity={admin.activity}
              registrations={weeklyRegistrations}
              onOpenTab={setActiveTab}
            />
          )}
        </div>
        <div {...panelProps('providers')}>
          {activeTab === 'providers' && (
            <ProvidersPanel
              providers={admin.providers}
              onApprove={admin.approveProvider}
              onReject={admin.rejectProvider}
              onSuspend={admin.suspendProvider}
              onReactivate={admin.reactivateProvider}
            />
          )}
        </div>
        <div {...panelProps('reviews')}>
          {activeTab === 'reviews' && (
            <ReviewsPanel reviews={admin.reviews} onPublish={admin.publishReview} onReject={admin.rejectReview} />
          )}
        </div>
        <div {...panelProps('reports')}>
          {activeTab === 'reports' && (
            <ReportsPanel
              reports={admin.reports}
              onIgnore={admin.ignoreReport}
              onWarn={admin.warnProvider}
              onSuspend={admin.suspendProvider}
            />
          )}
        </div>
        <div {...panelProps('categories')}>
          {activeTab === 'categories' && (
            <CategoriesPanel
              categories={admin.categories}
              providerCounts={admin.categoryProviderCounts}
              isTitleTaken={admin.isCategoryTitleTaken}
              onAdd={admin.addCategory}
              onUpdate={admin.updateCategory}
              onArchive={admin.archiveCategory}
              onRestore={admin.restoreCategory}
            />
          )}
        </div>
      </main>
    </div>
  );
}