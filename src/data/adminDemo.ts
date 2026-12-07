import {
  AdminActivity,
  AdminCategory,
  AdminProvider,
  AdminReport,
  AdminReview,
  WeeklyRegistrations,
} from '../types/admin';
import { categories } from './categories';

// TODO Supabase : remplacer ces données de démonstration par les vraies tables
export const initialProviders: AdminProvider[] = [
  { id: 'p1', name: 'Moussa Traoré', trade: 'Maçon', commune: 'Abobo', phone: '07 08 11 22 33', registeredAt: '2026-11-18', status: 'pending', isVerified: false, hasIdentityDocument: true, hasAddressProof: true },
  { id: 'p2', name: 'Adjoua Koffi', trade: 'Électricien', commune: 'Cocody', phone: '05 44 22 11 00', registeredAt: '2026-11-17', status: 'pending', isVerified: false, hasIdentityDocument: true, hasAddressProof: false },
  { id: 'p3', name: 'Serge Ouattara', trade: 'Mécanicien', commune: 'Yopougon', phone: '01 23 45 67 89', registeredAt: '2026-11-15', status: 'pending', isVerified: false, hasIdentityDocument: true, hasAddressProof: true },
  { id: 'p4', name: 'Bamba Ali', trade: 'Plombier', commune: 'Cocody', phone: '07 00 00 00 01', registeredAt: '2026-10-12', status: 'active', isVerified: true, hasIdentityDocument: true, hasAddressProof: true },
  { id: 'p5', name: 'Olivier Konan', trade: 'Menuisier', commune: 'Cocody', phone: '07 00 00 00 00', registeredAt: '2026-10-08', status: 'active', isVerified: true, hasIdentityDocument: true, hasAddressProof: true },
  { id: 'p6', name: 'Alex Brou', trade: 'Électricien', commune: 'Yopougon', phone: '07 00 00 00 03', registeredAt: '2026-09-05', status: 'active', isVerified: true, hasIdentityDocument: true, hasAddressProof: true },
  { id: 'p7', name: 'Fatou Bamba', trade: 'Peintre', commune: 'Marcory', phone: '07 00 00 00 05', registeredAt: '2026-08-18', status: 'active', isVerified: false, hasIdentityDocument: true, hasAddressProof: false },
  { id: 'p8', name: 'Yves Kouamé', trade: 'Froid', commune: 'Cocody', phone: '05 12 34 56 78', registeredAt: '2026-09-22', status: 'suspended', isVerified: false, hasIdentityDocument: true, hasAddressProof: true, statusReason: 'Arnaque confirmée après vérification des signalements' },
  { id: 'p9', name: "Hervé N'Guessan", trade: 'Informaticien', commune: 'Koumassi', phone: '01 98 76 54 32', registeredAt: '2026-11-10', status: 'rejected', isVerified: false, hasIdentityDocument: false, hasAddressProof: false, statusReason: "Pièce d'identité illisible" },
];

export const initialReviews: AdminReview[] = [
  { id: 'v1', providerName: 'Bamba Ali', author: 'Awa D.', rating: 5, comment: 'Intervention très rapide et travail propre, je recommande.', submittedAt: '2026-11-19', status: 'pending' },
  { id: 'v2', providerName: 'Fatou Bamba', author: 'Marc K.', rating: 2, comment: "Le chantier n'a pas été terminé à la date prévue.", submittedAt: '2026-11-18', status: 'pending' },
  { id: 'v3', providerName: 'Alex Brou', author: 'Chantal N.', rating: 4, comment: "Bon travail, un peu de retard à l'arrivée.", submittedAt: '2026-11-18', status: 'pending' },
  { id: 'v4', providerName: 'Olivier Konan', author: 'Inconnu', rating: 1, comment: 'Contactez-moi directement au 07 11 22 33 44 pour un meilleur prix.', submittedAt: '2026-11-17', status: 'pending' },
  { id: 'v5', providerName: 'Bamba Ali', author: 'Jean-Marc T.', rating: 5, comment: 'Ponctuel et très professionnel.', submittedAt: '2026-11-12', status: 'published' },
  { id: 'v6', providerName: 'Alex Brou', author: 'Salimata C.', rating: 1, comment: 'Avis hors sujet.', submittedAt: '2026-11-09', status: 'rejected' },
];

export const initialReports: AdminReport[] = [
  { id: 'r1', providerId: 'p7', providerName: 'Fatou Bamba', reason: 'fake', reporter: 'Awa D.', reportedAt: '2026-11-19', status: 'open' },
  { id: 'r2', providerId: 'p7', providerName: 'Fatou Bamba', reason: 'scam', details: "On m'a demandé un acompte, puis plus aucune réponse.", reporter: 'Marc K.', reportedAt: '2026-11-18', status: 'open' },
  { id: 'r3', providerId: 'p7', providerName: 'Fatou Bamba', reason: 'inactive', reporter: 'Salimata C.', reportedAt: '2026-11-16', status: 'open' },
  { id: 'r4', providerId: 'p6', providerName: 'Alex Brou', reason: 'inappropriate', details: 'Une photo de réalisation ne semble pas être la sienne.', reporter: 'Jean-Marc T.', reportedAt: '2026-11-17', status: 'open' },
  { id: 'r5', providerId: 'p8', providerName: 'Yves Kouamé', reason: 'scam', reporter: 'Chantal N.', reportedAt: '2026-10-30', status: 'suspended' },
  { id: 'r6', providerId: 'p5', providerName: 'Olivier Konan', reason: 'other', reporter: 'Diallo M.', reportedAt: '2026-10-25', status: 'ignored' },
];

// Les métiers du site public, plus un métier archivé de démonstration
export const initialCategories: AdminCategory[] = [
  ...categories.map((category) => ({
    id: category.id,
    title: category.title,
    iconName: category.iconName,
    archived: false,
  })),
  { id: 'couturier', title: 'Couturier', iconName: 'Building2', archived: true },
];

export const initialActivity: AdminActivity[] = [
  { id: 'a1', text: 'Moussa Traoré a envoyé son inscription', time: 'Il y a 2 h' },
  { id: 'a2', text: 'Nouvel avis en attente sur Bamba Ali', time: 'Il y a 5 h' },
  { id: 'a3', text: 'Fatou Bamba a reçu un 3ᵉ signalement', time: 'Hier' },
  { id: 'a4', text: "Inscription de Hervé N'Guessan rejetée", time: 'Il y a 2 jours' },
];

export const weeklyRegistrations: WeeklyRegistrations[] = [
  { week: 'S1', inscriptions: 4 },
  { week: 'S2', inscriptions: 6 },
  { week: 'S3', inscriptions: 5 },
  { week: 'S4', inscriptions: 9 },
  { week: 'S5', inscriptions: 7 },
  { week: 'S6', inscriptions: 11 },
  { week: 'S7', inscriptions: 8 },
  { week: 'S8', inscriptions: 12 },
];