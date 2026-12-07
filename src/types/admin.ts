export type ProviderStatus = 'pending' | 'active' | 'suspended' | 'rejected';

export interface AdminProvider {
  id: string;
  name: string;
  trade: string;
  commune: string;
  phone: string;
  // Date d'inscription au format AAAA-MM-JJ
  registeredAt: string;
  status: ProviderStatus;
  isVerified: boolean;
  hasIdentityDocument: boolean;
  hasAddressProof: boolean;
  // Motif du rejet ou de la suspension
  statusReason?: string;
}

export type ReviewStatus = 'pending' | 'published' | 'rejected';

export interface AdminReview {
  id: string;
  providerName: string;
  author: string;
  rating: number;
  comment: string;
  // Date d'envoi au format AAAA-MM-JJ
  submittedAt: string;
  status: ReviewStatus;
}

export type ReportReason = 'fake' | 'scam' | 'inappropriate' | 'inactive' | 'other';
export type ReportStatus = 'open' | 'ignored' | 'warned' | 'suspended';

export interface AdminReport {
  id: string;
  providerId: string;
  providerName: string;
  reason: ReportReason;
  details?: string;
  reporter: string;
  // Date du signalement au format AAAA-MM-JJ
  reportedAt: string;
  status: ReportStatus;
}

export interface AdminCategory {
  id: string;
  title: string;
  iconName: string;
  // Une catégorie archivée n'est plus proposée aux clients ni à l'inscription,
  // mais les prestataires qui l'ont déjà la gardent
  archived: boolean;
}

export interface AdminActivity {
  id: string;
  text: string;
  time: string;
}

// Trace d'une suspension, conservée même après la réactivation du profil
export interface AdminSuspensionRecord {
  id: string;
  providerId: string;
  providerName: string;
  reason: string;
  // Instant de la suspension, au format ISO
  suspendedAt: string;
}

export interface AdminStats {
  activeProviders: number;
  pendingProviders: number;
  suspendedProviders: number;
  pendingReviews: number;
  openReports: number;
}

export interface WeeklyRegistrations {
  week: string;
  inscriptions: number;
}