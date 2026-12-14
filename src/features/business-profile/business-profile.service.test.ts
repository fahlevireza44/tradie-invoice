import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/database';
import { DEMO_BUSINESS_PROFILE } from '../../test/fixtures';
import { getBusinessProfile, saveBusinessProfile } from './business-profile.service';

describe('business-profile.service', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('menyimpan profil bisnis yang valid', async () => {
    const result = await saveBusinessProfile({
      ...DEMO_BUSINESS_PROFILE,
      abn: '51 824 753 556',
      bankAccount: {
        ...DEMO_BUSINESS_PROFILE.bankAccount,
        bsb: '062-000',
        accountNumber: '0123-4567',
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.profile.abn).toBe('51824753556');
    expect(result.profile.bankAccount.bsb).toBe('062000');
    expect(result.profile.bankAccount.accountNumber).toBe('01234567');

    const stored = await getBusinessProfile();
    expect(stored).toEqual(result.profile);

    const updated = await saveBusinessProfile({
      ...result.profile,
      gstRegistered: false,
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.profile.gstRegistered).toBe(false);
    }
  });

  it('menolak ABN dengan checksum salah', async () => {
    const result = await saveBusinessProfile({
      ...DEMO_BUSINESS_PROFILE,
      abn: '51 824 753 557',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.errors.abn).toBeDefined();
    expect(await getBusinessProfile()).toBeUndefined();
  });
});
