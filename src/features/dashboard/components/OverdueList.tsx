import { formatAuDate } from '../../../lib/dates';
import { formatAUD } from '../../../lib/gst';
import type { Client, Invoice } from '../../../types';

interface OverdueListProps {
  invoices: readonly Invoice[];
  clientsById: Map<string, Client>;
  onOpenInvoices: () => void;
}

export function OverdueList({ invoices, clientsById, onOpenInvoices }: OverdueListProps) {
  if (invoices.length === 0) {
    return (
      <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
        No overdue invoices. You&apos;re all caught up!
      </p>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Number</th>
            <th>Client</th>
            <th>Due Date</th>
            <th className="num">Amount Due</th>
            <th className="num">Action</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((inv) => (
            <tr key={inv.id}>
              <td style={{ fontWeight: 600 }}>{inv.number}</td>
              <td>{clientsById.get(inv.clientId)?.name ?? inv.clientId}</td>
              <td>{formatAuDate(inv.dueDate)}</td>
              <td className="num" style={{ fontWeight: 600, color: 'var(--danger)' }}>
                {formatAUD(inv.totals.totalCents)}
              </td>
              <td className="num">
                <button type="button" className="btn btn-secondary" onClick={onOpenInvoices}>
                  Manage
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
