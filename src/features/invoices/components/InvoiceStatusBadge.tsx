import { isOverdue, todayISODate } from '../../../lib/dates';
import type { Invoice } from '../../../types';

interface InvoiceStatusBadgeProps {
  invoice: Pick<Invoice, 'status' | 'dueDate'>;
  today?: string;
}

export function InvoiceStatusBadge({ invoice, today = todayISODate() }: InvoiceStatusBadgeProps) {
  const overdue = isOverdue(invoice, today);
  const label = overdue ? 'overdue' : invoice.status;
  const badgeClass = overdue
    ? 'badge badge-danger'
    : invoice.status === 'paid'
      ? 'badge badge-success'
      : invoice.status === 'sent'
        ? 'badge badge-info'
        : 'badge badge-neutral';

  return <span className={badgeClass}>{label}</span>;
}
