import { useId, useState, type FormEvent } from 'react';
import { calculateDueDate } from '../../../lib/dates';
import type { PriceMode } from '../../../lib/gst';
import type { Client } from '../../../types';
import { ClientPicker } from '../../clients/components/ClientPicker';
import { LineItemsEditor } from '../../invoices/components/LineItemsEditor';
import { TotalsSummary } from '../../invoices/components/TotalsSummary';
import type { QuoteDraftInput, QuoteErrors } from '../quote.schema';

interface QuoteFormProps {
  clients: readonly Client[];
  initialValue: QuoteDraftInput;
  gstRegistered: boolean;
  errors: QuoteErrors;
  saving: boolean;
  submitLabel: string;
  onSubmit: (value: QuoteDraftInput) => void;
  onCancel: () => void;
}

export function QuoteForm({
  clients,
  initialValue,
  gstRegistered,
  errors,
  saving,
  submitLabel,
  onSubmit,
  onCancel,
}: QuoteFormProps) {
  const baseId = useId();
  const [form, setForm] = useState<QuoteDraftInput>(initialValue);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="form-grid">
        <ClientPicker
          clients={clients}
          value={form.clientId}
          error={errors.clientId}
          onChange={(clientId) => setForm({ ...form, clientId })}
        />

        <div className="field">
          <label htmlFor={`${baseId}-issueDate`}>Issue date *</label>
          <input
            id={`${baseId}-issueDate`}
            type="date"
            value={form.issueDate}
            aria-invalid={Boolean(errors.issueDate)}
            aria-describedby={errors.issueDate ? `${baseId}-issueDate-err` : undefined}
            onChange={(e) => {
              const issueDate = e.target.value;
              let validUntil = form.validUntil;
              try {
                validUntil = calculateDueDate(issueDate, 30);
              } catch {
                // ignore partial input
              }
              setForm({ ...form, issueDate, validUntil });
            }}
          />
          {errors.issueDate && (
            <span id={`${baseId}-issueDate-err`} className="field-error">
              {errors.issueDate}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-validUntil`}>Valid until *</label>
          <input
            id={`${baseId}-validUntil`}
            type="date"
            value={form.validUntil}
            aria-invalid={Boolean(errors.validUntil)}
            aria-describedby={errors.validUntil ? `${baseId}-validUntil-err` : undefined}
            onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
          />
          {errors.validUntil && (
            <span id={`${baseId}-validUntil-err`} className="field-error">
              {errors.validUntil}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-priceMode`}>Price mode</label>
          <select
            id={`${baseId}-priceMode`}
            value={form.priceMode}
            onChange={(e) => setForm({ ...form, priceMode: e.target.value as PriceMode })}
          >
            <option value="exclusive">GST Exclusive (+10%)</option>
            <option value="inclusive">GST Inclusive (1/11)</option>
          </select>
        </div>
      </div>

      <LineItemsEditor
        items={form.items}
        error={errors.items}
        onChange={(items) => setForm({ ...form, items })}
      />

      <TotalsSummary
        items={form.items}
        gstRegistered={gstRegistered}
        priceMode={form.priceMode}
      />

      <div className="field">
        <label htmlFor={`${baseId}-notes`}>Notes (optional)</label>
        <textarea
          id={`${baseId}-notes`}
          rows={2}
          value={form.notes ?? ''}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
