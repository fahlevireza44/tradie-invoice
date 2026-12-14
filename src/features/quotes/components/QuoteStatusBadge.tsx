import type { QuoteStatus } from '../../../types';

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  const badgeClass =
    status === 'accepted'
      ? 'badge badge-success'
      : status === 'sent'
        ? 'badge badge-info'
        : status === 'rejected'
          ? 'badge badge-danger'
          : 'badge badge-neutral';

  return <span className={badgeClass}>{status}</span>;
}
