import { useId, useState, type FormEvent } from 'react';
import type { BusinessProfileInput } from '../../../db/repositories';
import { formatAbn, formatBsb } from '../../../lib/validators';
import type { AustralianState } from '../../../types';
import {
  AUSTRALIAN_STATES,
  type BusinessProfileErrors,
} from '../business-profile.schema';
import { LogoUpload } from './LogoUpload';

interface BusinessProfileFormProps {
  initialValue: BusinessProfileInput;
  errors: BusinessProfileErrors;
  saving: boolean;
  onSubmit: (value: BusinessProfileInput) => void;
}

export function BusinessProfileForm({
  initialValue,
  errors,
  saving,
  onSubmit,
}: BusinessProfileFormProps) {
  const baseId = useId();
  const [form, setForm] = useState<BusinessProfileInput>(() => ({
    ...initialValue,
    abn: formatAbn(initialValue.abn),
    bankAccount: {
      ...initialValue.bankAccount,
      bsb: formatBsb(initialValue.bankAccount.bsb),
    },
  }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor={`${baseId}-businessName`}>Business name *</label>
          <input
            id={`${baseId}-businessName`}
            type="text"
            value={form.businessName}
            aria-invalid={Boolean(errors.businessName)}
            aria-describedby={errors.businessName ? `${baseId}-businessName-err` : undefined}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
          />
          {errors.businessName && (
            <span id={`${baseId}-businessName-err`} className="field-error">
              {errors.businessName}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-tradingName`}>Trading name (optional)</label>
          <input
            id={`${baseId}-tradingName`}
            type="text"
            value={form.tradingName ?? ''}
            onChange={(e) => setForm({ ...form, tradingName: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-abn`}>ABN *</label>
          <input
            id={`${baseId}-abn`}
            type="text"
            inputMode="numeric"
            value={form.abn}
            aria-invalid={Boolean(errors.abn)}
            aria-describedby={`${baseId}-abn-hint${errors.abn ? ` ${baseId}-abn-err` : ''}`}
            onChange={(e) => setForm({ ...form, abn: e.target.value })}
          />
          <span id={`${baseId}-abn-hint`} className="field-hint">
            11 digits. Validation checks format and checksum only; verify registration at abr.business.gov.au.
          </span>
          {errors.abn && (
            <span id={`${baseId}-abn-err`} className="field-error">
              {errors.abn}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-gst`}>GST registration</label>
          <label
            htmlFor={`${baseId}-gst`}
            style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, paddingTop: 8 }}
          >
            <input
              id={`${baseId}-gst`}
              type="checkbox"
              checked={form.gstRegistered}
              onChange={(e) => setForm({ ...form, gstRegistered: e.target.checked })}
              style={{ width: 'auto' }}
            />
            Registered for GST (10%)
          </label>
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-email`}>Email *</label>
          <input
            id={`${baseId}-email`}
            type="email"
            value={form.email}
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
          <label htmlFor={`${baseId}-phone`}>Phone *</label>
          <input
            id={`${baseId}-phone`}
            type="tel"
            value={form.phone}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${baseId}-phone-err` : undefined}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          {errors.phone && (
            <span id={`${baseId}-phone-err`} className="field-error">
              {errors.phone}
            </span>
          )}
        </div>
      </div>

      <fieldset style={{ border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 16 }}>
        <legend style={{ fontWeight: 700, padding: '0 6px', fontSize: 14 }}>Business Address</legend>
        <div className="form-grid">
          <div className="field">
            <label htmlFor={`${baseId}-line1`}>Address line 1 *</label>
            <input
              id={`${baseId}-line1`}
              type="text"
              value={form.address.line1}
              aria-invalid={Boolean(errors.addressLine1)}
              aria-describedby={errors.addressLine1 ? `${baseId}-line1-err` : undefined}
              onChange={(e) =>
                setForm({ ...form, address: { ...form.address, line1: e.target.value } })
              }
            />
            {errors.addressLine1 && (
              <span id={`${baseId}-line1-err`} className="field-error">
                {errors.addressLine1}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor={`${baseId}-line2`}>Address line 2 (optional)</label>
            <input
              id={`${baseId}-line2`}
              type="text"
              value={form.address.line2 ?? ''}
              onChange={(e) =>
                setForm({ ...form, address: { ...form.address, line2: e.target.value } })
              }
            />
          </div>

          <div className="field">
            <label htmlFor={`${baseId}-suburb`}>Suburb *</label>
            <input
              id={`${baseId}-suburb`}
              type="text"
              value={form.address.suburb}
              aria-invalid={Boolean(errors.suburb)}
              aria-describedby={errors.suburb ? `${baseId}-suburb-err` : undefined}
              onChange={(e) =>
                setForm({ ...form, address: { ...form.address, suburb: e.target.value } })
              }
            />
            {errors.suburb && (
              <span id={`${baseId}-suburb-err`} className="field-error">
                {errors.suburb}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor={`${baseId}-state`}>State *</label>
            <select
              id={`${baseId}-state`}
              value={form.address.state}
              aria-invalid={Boolean(errors.state)}
              onChange={(e) =>
                setForm({
                  ...form,
                  address: { ...form.address, state: e.target.value as AustralianState },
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
            <label htmlFor={`${baseId}-postcode`}>Postcode *</label>
            <input
              id={`${baseId}-postcode`}
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={form.address.postcode}
              aria-invalid={Boolean(errors.postcode)}
              aria-describedby={errors.postcode ? `${baseId}-postcode-err` : undefined}
              onChange={(e) =>
                setForm({ ...form, address: { ...form.address, postcode: e.target.value } })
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

      <fieldset style={{ border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 16 }}>
        <legend style={{ fontWeight: 700, padding: '0 6px', fontSize: 14 }}>Bank Account Details</legend>
        <div className="form-grid">
          <div className="field">
            <label htmlFor={`${baseId}-accountName`}>Account name *</label>
            <input
              id={`${baseId}-accountName`}
              type="text"
              value={form.bankAccount.accountName}
              aria-invalid={Boolean(errors.accountName)}
              aria-describedby={errors.accountName ? `${baseId}-accountName-err` : undefined}
              onChange={(e) =>
                setForm({
                  ...form,
                  bankAccount: { ...form.bankAccount, accountName: e.target.value },
                })
              }
            />
            {errors.accountName && (
              <span id={`${baseId}-accountName-err`} className="field-error">
                {errors.accountName}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor={`${baseId}-bsb`}>BSB *</label>
            <input
              id={`${baseId}-bsb`}
              type="text"
              inputMode="numeric"
              value={form.bankAccount.bsb}
              aria-invalid={Boolean(errors.bsb)}
              aria-describedby={errors.bsb ? `${baseId}-bsb-err` : undefined}
              onChange={(e) =>
                setForm({
                  ...form,
                  bankAccount: { ...form.bankAccount, bsb: e.target.value },
                })
              }
            />
            {errors.bsb && (
              <span id={`${baseId}-bsb-err`} className="field-error">
                {errors.bsb}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor={`${baseId}-accountNumber`}>Account number *</label>
            <input
              id={`${baseId}-accountNumber`}
              type="text"
              inputMode="numeric"
              value={form.bankAccount.accountNumber}
              aria-invalid={Boolean(errors.accountNumber)}
              aria-describedby={errors.accountNumber ? `${baseId}-accountNumber-err` : undefined}
              onChange={(e) =>
                setForm({
                  ...form,
                  bankAccount: { ...form.bankAccount, accountNumber: e.target.value },
                })
              }
            />
            {errors.accountNumber && (
              <span id={`${baseId}-accountNumber-err`} className="field-error">
                {errors.accountNumber}
              </span>
            )}
          </div>
        </div>
      </fieldset>

      <div className="form-grid">
        <div className="field">
          <label htmlFor={`${baseId}-terms`}>Default payment terms (days) *</label>
          <input
            id={`${baseId}-terms`}
            type="number"
            min={0}
            max={365}
            value={form.defaultPaymentTermsDays}
            aria-invalid={Boolean(errors.defaultPaymentTermsDays)}
            aria-describedby={errors.defaultPaymentTermsDays ? `${baseId}-terms-err` : undefined}
            onChange={(e) =>
              setForm({ ...form, defaultPaymentTermsDays: Number(e.target.value) })
            }
          />
          {errors.defaultPaymentTermsDays && (
            <span id={`${baseId}-terms-err`} className="field-error">
              {errors.defaultPaymentTermsDays}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-notes`}>Default invoice notes (optional)</label>
          <textarea
            id={`${baseId}-notes`}
            rows={3}
            value={form.defaultNotes ?? ''}
            onChange={(e) => setForm({ ...form, defaultNotes: e.target.value })}
          />
        </div>
      </div>

      <LogoUpload
        value={form.logoDataUrl}
        onChange={(logoDataUrl) => setForm({ ...form, logoDataUrl })}
      />

      <div>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Business Profile'}
        </button>
      </div>
    </form>
  );
}
