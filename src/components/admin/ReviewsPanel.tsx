import React, { useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import { AdminReview, ReviewStatus } from '../../types/admin';
import { formatDate } from '../../utils/format';
import { FilterChips } from './AdminControls';
import { adminButton } from './styles';

interface ReviewsPanelProps {
  reviews: AdminReview[];
  onPublish: (id: string) => void;
  onReject: (id: string) => void;
}

const FILTERS: { value: ReviewStatus; label: string }[] = [
  { value: 'pending', label: 'À modérer' },
  { value: 'published', label: 'Publiés' },
  { value: 'rejected', label: 'Rejetés' },
];

const Stars: React.FC<{ value: number }> = ({ value }) => (
  <div role="img" aria-label={`Note : ${value} sur 5`} className="flex items-center gap-0.5">
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        aria-hidden="true"
        className={`w-3 h-3 ${
          i < value ? 'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400' : 'text-border dark:text-white/15'
        }`}
      />
    ))}
  </div>
);

export const ReviewsPanel: React.FC<ReviewsPanelProps> = ({ reviews, onPublish, onReject }) => {
  const [filter, setFilter] = useState<ReviewStatus>('pending');

  const counts = useMemo(() => {
    const result: Record<ReviewStatus, number> = { pending: 0, published: 0, rejected: 0 };
    reviews.forEach((r) => {
      result[r.status] += 1;
    });
    return result;
  }, [reviews]);

  const visible = reviews
    .filter((r) => r.status === filter)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  return (
    <div className="space-y-3">
      <FilterChips
        label="Filtrer les avis par statut"
        options={FILTERS.map((f) => ({ ...f, count: counts[f.value] }))}
        value={filter}
        onChange={setFilter}
      />

      {visible.length === 0 ? (
        <p className="text-center text-xs text-text-secondary dark:text-white/50 py-10">Aucun avis dans cette liste.</p>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((review) => (
            <li
              key={review.id}
              className="bg-surface dark:bg-[#121215] border border-border dark:border-white/10 rounded-2xl p-4 shadow-sm dark:shadow-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-text dark:text-white">
                    {review.author} <span className="font-normal text-text-secondary dark:text-white/50">sur</span> {review.providerName}
                  </p>
                  <p className="text-[10px] text-text-secondary dark:text-white/40 mt-0.5">
                    Envoyé le {formatDate(review.submittedAt)}
                  </p>
                </div>
                <Stars value={review.rating} />
              </div>
              <p className="text-xs text-text-secondary dark:text-white/70 leading-snug mt-2">"{review.comment}"</p>

              {review.status === 'pending' && (
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => onPublish(review.id)}
                    aria-label={`Publier l'avis de ${review.author} sur ${review.providerName}`}
                    className={adminButton.primary}
                  >
                    Publier
                  </button>
                  <button
                    type="button"
                    onClick={() => onReject(review.id)}
                    aria-label={`Rejeter l'avis de ${review.author} sur ${review.providerName}`}
                    className={adminButton.danger}
                  >
                    Rejeter
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};