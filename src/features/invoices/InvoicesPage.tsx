import { useCallback, useEffect, useState } from 'react';
import { useAppContext } from '../../app/providers';
import { calculateDueDate, formatAuDate, isOverdue, todayISODate } from '../../lib/dates';
import { formatAUD } from '../../lib/gst';
import type { BusinessProfile, Client, EntityId, Invoice } from '../../types';
import { getBusinessProfile } from '../business-profile/business-profile.service';
import { listClients } from '../clients/client.service';
import { InvoiceForm } from './components/InvoiceForm';
import { InvoicePdfButton } from './components/InvoicePdfButton';
import { InvoiceStatusBadge } from './components/InvoiceStatusBadge';
import type { InvoiceDraftInput, InvoiceErrors } from './invoice.schema';
import {
  createInvoice,
  deleteInvoice,
  listInvoices,
  markInvoicePaid,
  markInvoiceSent,
  updateInvoice,
} from './invoice.service';

type StatusFilter = 'all' | 'draft' | 'sent' | 'overdue' | 'paid';

export function InvoicesPage() {
  const { ready, showToast } = useAppContext();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [profile, setProfile] = useState<BusinessProfile | undefined>(undefined);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [editing, setEditing] = useState<Invoice | 'new' | null>(null);
  const [errors, setErrors] = useState<InvoiceErrors>({});
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const [invList, clientList, biz] = await Promise.all([
      listInvoices(),
      listClients(),
      getBusinessProfile(),
    ]);
    setInvoices(invList);
    setClients(clientList);
    setProfile(biz);
  }, []);

  useEffect(() => {
    if (!ready) return;
    void loadData();
  }, [ready, loadData]);

  const today = todayISODate();
  const defaultTerms = profile?.defaultPaymentTermsDays ?? 14;

  const emptyDraft: InvoiceDraftInput = {
    clientId: clients[0]?.id ?? '',
    issueDate: today,
    dueDate: calculateDueDate(today, defaultTerms),
    priceMode: 'exclusive',
    items: [{ description: '', quantity: 1, unitPriceCents: 0, gstFree: false }],
    notes: profile?.defaultNotes ?? '',
  };

  async function handleSave(input: InvoiceDraftInput) {
    setSaving(true);
    try {
      const result =
        editing && editing !== 'new'
          ? await updateInvoice(editing.id, input)
          : await createInvoice(input);

      if (!result.ok) {
        setErrors(result.errors);
        showToast('Please fix the highlighted fields.', 'error');
        return;
      }

      setErrors({});
      setEditing(null);
      await loadData();
      showToast(editing === 'new' ? `Invoice ${result.invoice.number} created.` : `Invoice ${result.invoice.number} updated.`);
    } finally {
      setSaving(false);
    }
  }

  async function handleMarkSent(inv: Invoice) {
    await markInvoiceSent(inv.id);
    await loadData();
    showToast(`${inv.number} marked as sent.`);
  }

  async function handleMarkPaid(inv: Invoice) {
    await markInvoicePaid(inv.id, today);
    await loadData();
    showToast(`${inv.number} marked as paid.`);
  }

  async function handleDelete(id: EntityId, number: string) {
    if (!window.confirm(`Delete invoice ${number}?`)) return;
    await deleteInvoice(id);
    await loadData();
    showToast(`${number} deleted.`);
  }

  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const filteredInvoices = invoices.filter((inv) => {
    if (filter === 'all') return true;
    if (filter === 'overdue') return isOverdue(inv, today);
    return inv.status === filter;
  });

  return (
    <section aria-labelledby="invoices-heading">
      <div className="page-header-row">
        <div>
          <h1 id="invoices-heading" style={{ margin: 0 }}>
            Invoices
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Create tax invoices, track payments, and export PDFs.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setErrors({});
              setEditing('new');
            }}
          >
            + New Invoice
          </button>
        )}
      </div>

      {editing && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>
            {editing === 'new' ? 'New Invoice' : `Edit ${editing.number}`}
          </h2>
          <InvoiceForm
            key={editing === 'new' ? 'new' : editing.id}
            clients={clients}
            initialValue={
              editing === 'new'
                ? emptyDraft
                : {
                    clientId: editing.clientId,
                    quoteId: editing.quoteId,
                    issueDate: editing.issueDate,
                    dueDate: editing.dueDate,
                    status: editing.status,
                    paidDate: editing.paidDate,
                    items: editing.items,
                    priceMode: editing.priceMode,
                    notes: editing.notes,
                  }
            }
            gstRegistered={editing === 'new' ? (profile?.gstRegistered ?? true) : editing.gstRegistered}
            defaultTermsDays={defaultTerms}
            errors={errors}
            saving={saving}
            submitLabel={editing === 'new' ? 'Create Invoice' : 'Save Changes'}
            onSubmit={handleSave}
            onCancel={() => {
              setErrors({});
              setEditing(null);
            }}
          />
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }} role="group" aria-label="Filter invoices by status">
          {(['all', 'draft', 'sent', 'overdue', 'paid'] as const).map((status) => (
            <button
              key={status}
              type="button"
              className={`btn ${filter === status ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(status)}
              style={{ textTransform: 'capitalize', padding: '6px 12px' }}
            >
              {status}
            </button>
          ))}
        </div>

        {filteredInvoices.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>No invoices in this view.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Number</th>
                  <th>Client</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th className="num">Total</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv) => {
                  const client = clientMap.get(inv.clientId);
                  return (
                    <tr key={inv.id}>
                      <td style={{ fontWeight: 600 }}>{inv.number}</td>
                      <td>{client?.name ?? inv.clientId}</td>
                      <td>{formatAuDate(inv.issueDate)}</td>
                      <td>{formatAuDate(inv.dueDate)}</td>
                      <td>
                        <InvoiceStatusBadge invoice={inv} today={today} />
                      </td>
                      <td className="num" style={{ fontWeight: 600 }}>
                        {formatAUD(inv.totals.totalCents)}
                      </td>
                      <td className="num">
                        <div className="action-group">
                          {inv.status === 'draft' && (
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={() => handleMarkSent(inv)}
                            >
                              Send
                            </button>
                          )}
                          {inv.status !== 'paid' && (
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={() => handleMarkPaid(inv)}
                            >
                              Mark Paid
                            </button>
                          )}
                          <InvoicePdfButton invoice={inv} profile={profile} client={client} />
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => {
                              setErrors({});
                              setEditing(inv);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => handleDelete(inv.id, inv.number)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
