import { useEffect, useState } from 'react';
import { useAppContext } from '../../app/providers';
import type { BusinessProfileInput } from '../../db/repositories';
import { type BusinessProfileErrors } from './business-profile.schema';
import { getBusinessProfile, saveBusinessProfile } from './business-profile.service';
import { BusinessProfileForm } from './components/BusinessProfileForm';

const EMPTY_PROFILE: BusinessProfileInput = {
  businessName: '',
  tradingName: '',
  abn: '',
  gstRegistered: true,
  address: {
    line1: '',
    line2: '',
    suburb: '',
    state: 'NSW',
    postcode: '',
  },
  email: '',
  phone: '',
  bankAccount: {
    accountName: '',
    bsb: '',
    accountNumber: '',
  },
  defaultPaymentTermsDays: 14,
  defaultNotes: '',
};

export function BusinessProfilePage() {
  const { ready, showToast } = useAppContext();
  const [initialValue, setInitialValue] = useState<BusinessProfileInput | null>(null);
  const [errors, setErrors] = useState<BusinessProfileErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    getBusinessProfile().then((profile) => {
      if (!active) return;
      setInitialValue(profile ?? EMPTY_PROFILE);
    });
    return () => {
      active = false;
    };
  }, [ready]);

  async function handleSubmit(input: BusinessProfileInput) {
    setSaving(true);
    try {
      const result = await saveBusinessProfile(input);
      if (!result.ok) {
        setErrors(result.errors);
        showToast('Please fix the highlighted fields.', 'error');
        return;
      }
      setErrors({});
      setInitialValue(result.profile);
      showToast('Business profile saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="business-profile-heading">
      <h1 id="business-profile-heading" style={{ marginTop: 0 }}>
        Business Profile
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
        Your business details, ABN, GST status, and bank account appear on quotes and tax invoices.
      </p>
      <div className="card">
        {!initialValue ? (
          <p>Loading business profile…</p>
        ) : (
          <BusinessProfileForm
            initialValue={initialValue}
            errors={errors}
            saving={saving}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </section>
  );
}
