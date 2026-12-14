import { useId, useState, type FormEvent } from 'react';
import { calculateDueDate } from '../../../lib/dates';
import type { PriceMode } from '../../../lib/gst';
import type { Client } from '../../../types';
import { ClientPicker } from '../../clients/components/ClientPicker';
import type { InvoiceDraftInput, InvoiceErrors } from '../invoice.schema';
import { LineItemsEditor } from './LineItemsEditor';
import { TotalsSummary } from './TotalsSummary';

interface InvoiceFormProps {
  clients: readonly Client[];
  initialValue: InvoiceDraftInput;
  gstRegistered: boolean;
  defaultTermsDays: number;
  errors: InvoiceErrors;
  saving: boolean;
  submitLabel: string;
  onSubmit: (value: InvoiceDraftInput) => void;
  onCancel: () => void;
}

export function InvoiceForm({
  clients,
  initialValue,
  gstRegistered,
  defaultTermsDays,
  errors,
  saving,
  submitLabel,
  onSubmit,
  onCancel,
}: InvoiceFormProps) {
  const baseId = useId();
  const [form, setForm] = useState<InvoiceDraftInput>(initialValue);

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
              let dueDate = form.dueDate;
              try {
                dueDate = calculateDueDate(issueDate, defaultTermsDays);
              } catch {
                // ignore partial input
              }
              setForm({ ...form, issueDate, dueDate });
            }}
          />
          {errors.issueDate && (
            <span id={`${baseId}-issueDate-err`} className="field-error">
              {errors.issueDate}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-dueDate`}>Due date *</label>
          <input
            id={`${baseId}-dueDate`}
            type="date"
            value={form.dueDate}
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={errors.dueDate ? `${baseId}-dueDate-err` : undefined}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          {errors.dueDate && (
            <span id={`${baseId}-dueDate-err`} className="field-error">
              {errors.dueDate}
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
