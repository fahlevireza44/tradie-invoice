import { useEffect, useState } from 'react';
import { useAppContext } from '../../app/providers';
import { formatAuDate, todayISODate } from '../../lib/dates';
import { formatAUD } from '../../lib/gst';
import { OverdueList } from './components/OverdueList';
import { StatCard } from './components/StatCard';
import { getDashboardSummary, type DashboardSummary } from './dashboard.service';

export function DashboardPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { ready } = useAppContext();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const today = todayISODate();

  useEffect(() => {
    if (!ready) return;
    let active = true;
    getDashboardSummary(today).then((res) => {
      if (active) setSummary(res);
    });
    return () => {
      active = false;
    };
  }, [ready, today]);

  if (!ready || !summary) {
    return <p>Loading dashboard…</p>;
  }

  return (
    <section aria-labelledby="dashboard-heading" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header-row">
        <div>
          <h1 id="dashboard-heading" style={{ margin: 0 }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Today: {formatAuDate(today)} · {summary.totalClients} clients · {summary.totalQuotes} quotes · {summary.totalInvoices} invoices
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('/quotes')}>
            + Quotes
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('/invoices')}>
            + Invoices
          </button>
        </div>
      </div>

      <div className="form-grid">
        <StatCard
          title="Unpaid Invoices"
          value={formatAUD(summary.unpaidTotalCents)}
          subtitle={`${summary.unpaidCount} sent invoice(s) awaiting payment`}
        />
        <StatCard
          title="Overdue"
          value={formatAUD(summary.overdueTotalCents)}
          subtitle={`${summary.overdueInvoices.length} invoice(s) past due date`}
          tone={summary.overdueInvoices.length > 0 ? 'danger' : 'default'}
        />
        <StatCard
          title="Paid This Month"
          value={formatAUD(summary.monthlyRevenueCents)}
          subtitle="Total received (incl. GST)"
          tone="success"
        />
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Overdue Invoices</h2>
        <OverdueList
          invoices={summary.overdueInvoices}
          clientsById={summary.clientsById}
          onOpenInvoices={() => onNavigate('/invoices')}
        />
      </div>
    </section>
  );
}
