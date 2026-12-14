import { useId, useState, type FormEvent } from 'react';
import type { CreateInput } from '../../../db/repositories';
import { formatAbn } from '../../../lib/validators';
import type { AustralianState, Client } from '../../../types';
import { AUSTRALIAN_STATES } from '../../business-profile/business-profile.schema';
import type { ClientErrors } from '../client.schema';

interface ClientFormProps {
  initialValue: CreateInput<Client>;
  errors: ClientErrors;
  saving: boolean;
  submitLabel: string;
  onSubmit: (value: CreateInput<Client>) => void;
  onCancel: () => void;
}

export function ClientForm({
  initialValue,
  errors,
  saving,
  submitLabel,
  onSubmit,
  onCancel,
}: ClientFormProps) {
  const baseId = useId();
  const [form, setForm] = useState<CreateInput<Client>>(() => ({
    ...initialValue,
    abn: initialValue.abn ? formatAbn(initialValue.abn) : '',
    address: initialValue.address ?? {
      line1: '',
      line2: '',
      suburb: '',
      state: 'NSW',
      postcode: '',
    },
  }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit(form);
  }

  const address = form.address ?? {
    line1: '',
    line2: '',
    suburb: '',
    state: 'NSW' as AustralianState,
    postcode: '',
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor={`${baseId}-name`}>Client name *</label>
          <input
            id={`${baseId}-name`}
            type="text"
            value={form.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${baseId}-name-err` : undefined}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          {errors.name && (
            <span id={`${baseId}-name-err`} className="field-error">
              {errors.name}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-email`}>Email (optional)</label>
          <input
            id={`${baseId}-email`}
            type="email"
            value={form.email ?? ''}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${baseId}-email-err` : undefined}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {errors.email && (
            <span id={`${baseId}-email-err`} className="field-error">
              {errors.email}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-phone`}>Phone (optional)</label>
          <input
            id={`${baseId}-phone`}
            type="tel"
            value={form.phone ?? ''}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-abn`}>ABN (optional)</label>
          <input
            id={`${baseId}-abn`}
            type="text"
            inputMode="numeric"
            value={form.abn ?? ''}
            aria-invalid={Boolean(errors.abn)}
            aria-describedby={errors.abn ? `${baseId}-abn-err` : undefined}
            onChange={(e) => setForm({ ...form, abn: e.target.value })}
          />
          {errors.abn && (
            <span id={`${baseId}-abn-err`} className="field-error">
              {errors.abn}
            </span>
          )}
        </div>
      </div>

      <fieldset style={{ border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 14 }}>
        <legend style={{ fontWeight: 700, padding: '0 6px', fontSize: 14 }}>
          Address (optional)
        </legend>
        <div className="form-grid">
          <div className="field">
            <label htmlFor={`${baseId}-line1`}>Address line 1</label>
            <input
              id={`${baseId}-line1`}
              type="text"
              value={address.line1}
              aria-invalid={Boolean(errors.addressLine1)}
              aria-describedby={errors.addressLine1 ? `${baseId}-line1-err` : undefined}
              onChange={(e) => setForm({ ...form, address: { ...address, line1: e.target.value } })}
            />
            {errors.addressLine1 && (
              <span id={`${baseId}-line1-err`} className="field-error">
                {errors.addressLine1}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor={`${baseId}-suburb`}>Suburb</label>
            <input
              id={`${baseId}-suburb`}
              type="text"
              value={address.suburb}
              aria-invalid={Boolean(errors.suburb)}
              aria-describedby={errors.suburb ? `${baseId}-suburb-err` : undefined}
              onChange={(e) => setForm({ ...form, address: { ...address, suburb: e.target.value } })}
            />
            {errors.suburb && (
              <span id={`${baseId}-suburb-err`} className="field-error">
                {errors.suburb}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor={`${baseId}-state`}>State</label>
            <select
              id={`${baseId}-state`}
              value={address.state}
              onChange={(e) =>
                setForm({
                  ...form,
                  address: { ...address, state: e.target.value as AustralianState },
                })
              }
            >
              {AUSTRALIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor={`${baseId}-postcode`}>Postcode</label>
            <input
              id={`${baseId}-postcode`}
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={address.postcode}
              aria-invalid={Boolean(errors.postcode)}
              aria-describedby={errors.postcode ? `${baseId}-postcode-err` : undefined}
              onChange={(e) =>
                setForm({ ...form, address: { ...address, postcode: e.target.value } })
              }
            />
            {errors.postcode && (
              <span id={`${baseId}-postcode-err`} className="field-error">
                {errors.postcode}
              </span>
            )}
          </div>
        </div>
      </fieldset>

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
