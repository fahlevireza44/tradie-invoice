import { useCallback, useEffect, useState } from 'react';
import { useAppContext } from '../../app/providers';
import { calculateDueDate, formatAuDate, todayISODate } from '../../lib/dates';
import { formatAUD } from '../../lib/gst';
import { printQuotePdf } from '../../lib/pdf';
import type { BusinessProfile, Client, EntityId, Quote, QuoteStatus } from '../../types';
import { getBusinessProfile } from '../business-profile/business-profile.service';
import { listClients } from '../clients/client.service';
import { ConvertToInvoiceButton } from './components/ConvertToInvoiceButton';
import { QuoteForm } from './components/QuoteForm';
import { QuoteStatusBadge } from './components/QuoteStatusBadge';
import type { QuoteDraftInput, QuoteErrors } from './quote.schema';
import {
  convertQuoteToInvoice,
  createQuote,
  deleteQuote,
  listQuotes,
  updateQuote,
  updateQuoteStatus,
} from './quote.service';

type StatusFilter = 'all' | QuoteStatus;

export function QuotesPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { ready, showToast } = useAppContext();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [profile, setProfile] = useState<BusinessProfile | undefined>(undefined);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [editing, setEditing] = useState<Quote | 'new' | null>(null);
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const [quoteList, clientList, biz] = await Promise.all([
      listQuotes(),
      listClients(),
      getBusinessProfile(),
    ]);
    setQuotes(quoteList);
    setClients(clientList);
    setProfile(biz);
  }, []);

  useEffect(() => {
    if (!ready) return;
    void loadData();
  }, [ready, loadData]);

  const today = todayISODate();
  const emptyDraft: QuoteDraftInput = {
    clientId: clients[0]?.id ?? '',
    issueDate: today,
    validUntil: calculateDueDate(today, 30),
    priceMode: 'exclusive',
    items: [{ description: '', quantity: 1, unitPriceCents: 0, gstFree: false }],
    notes: '',
  };

  async function handleSave(input: QuoteDraftInput) {
    setSaving(true);
    try {
      const result =
        editing && editing !== 'new'
          ? await updateQuote(editing.id, input)
          : await createQuote(input);

      if (!result.ok) {
        setErrors(result.errors);
        showToast('Please fix the highlighted fields.', 'error');
        return;
      }

      setErrors({});
      setEditing(null);
      await loadData();
      showToast(editing === 'new' ? `Quote ${result.quote.number} created.` : `Quote ${result.quote.number} updated.`);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(quote: Quote, status: QuoteStatus) {
    await updateQuoteStatus(quote.id, status);
    await loadData();
    showToast(`${quote.number} marked as ${status}.`);
  }

  async function handleConvert(quote: Quote) {
    const { invoice } = await convertQuoteToInvoice(quote.id, today);
    await loadData();
    showToast(`Converted ${quote.number} to ${invoice.number}.`);
  }

  async function handleDelete(id: EntityId, number: string) {
    if (!window.confirm(`Delete quote ${number}?`)) return;
    await deleteQuote(id);
    await loadData();
    showToast(`${number} deleted.`);
  }

  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const filteredQuotes = filter === 'all' ? quotes : quotes.filter((q) => q.status === filter);

  return (
    <section aria-labelledby="quotes-heading">
      <div className="page-header-row">
        <div>
          <h1 id="quotes-heading" style={{ margin: 0 }}>
            Quotes
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Send job quotes and convert accepted quotes into tax invoices.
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
            + New Quote
          </button>
        )}
      </div>

      {editing && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>
            {editing === 'new' ? 'New Quote' : `Edit ${editing.number}`}
          </h2>
          <QuoteForm
            key={editing === 'new' ? 'new' : editing.id}
            clients={clients}
            initialValue={
              editing === 'new'
                ? emptyDraft
                : {
                    clientId: editing.clientId,
                    issueDate: editing.issueDate,
                    validUntil: editing.validUntil,
                    status: editing.status,
                    items: editing.items,
                    priceMode: editing.priceMode,
                    notes: editing.notes,
                  }
            }
            gstRegistered={editing === 'new' ? (profile?.gstRegistered ?? true) : editing.gstRegistered}
            errors={errors}
            saving={saving}
            submitLabel={editing === 'new' ? 'Create Quote' : 'Save Changes'}
            onSubmit={handleSave}
            onCancel={() => {
              setErrors({});
              setEditing(null);
            }}
          />
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }} role="group" aria-label="Filter quotes by status">
          {(['all', 'draft', 'sent', 'accepted', 'rejected'] as const).map((status) => (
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

        {filteredQuotes.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>No quotes in this view.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Number</th>
                  <th>Client</th>
                  <th>Issue Date</th>
                  <th>Valid Until</th>
                  <th>Status</th>
                  <th className="num">Total</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuotes.map((quote) => {
                  const client = clientMap.get(quote.clientId);
                  return (
                    <tr key={quote.id}>
                      <td style={{ fontWeight: 600 }}>{quote.number}</td>
                      <td>{client?.name ?? quote.clientId}</td>
                      <td>{formatAuDate(quote.issueDate)}</td>
                      <td>{formatAuDate(quote.validUntil)}</td>
                      <td>
                        <QuoteStatusBadge status={quote.status} />
                      </td>
                      <td className="num" style={{ fontWeight: 600 }}>
                        {formatAUD(quote.totals.totalCents)}
                      </td>
                      <td className="num">
                        <div className="action-group">
                          {quote.status === 'draft' && (
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={() => handleStatusChange(quote, 'sent')}
                            >
                              Send
                            </button>
                          )}
                          <ConvertToInvoiceButton
                            quote={quote}
                            onConvert={handleConvert}
                            onViewInvoices={() => onNavigate('/invoices')}
                          />
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => printQuotePdf(quote, profile, client)}
                          >
                            PDF
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => {
                              setErrors({});
                              setEditing(quote);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => handleDelete(quote.id, quote.number)}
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
