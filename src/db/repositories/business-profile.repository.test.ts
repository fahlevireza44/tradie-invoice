import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_BUSINESS_PROFILE } from '../../test/fixtures';
import { BUSINESS_PROFILE_ID } from '../../types';
import { db } from '../database';
import { businessProfileRepository } from './business-profile.repository';

describe('business-profile.repository', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('membuat, membaca, memperbarui, dan menghapus profil bisnis singleton', async () => {
    expect(await businessProfileRepository.get()).toBeUndefined();

    const created = await businessProfileRepository.create(DEMO_BUSINESS_PROFILE);
    expect(created.id).toBe(BUSINESS_PROFILE_ID);
    expect(created.bankAccount.bsb).toBe('062000');
    expect(created.bankAccount.accountNumber).toBe('01234567');

    const fetched = await businessProfileRepository.get();
    expect(fetched).toEqual(created);

    const list = await businessProfileRepository.list();
    expect(list).toHaveLength(1);

    const updated = await businessProfileRepository.update({ gstRegistered: false });
    expect(updated?.gstRegistered).toBe(false);
    expect(updated?.id).toBe(BUSINESS_PROFILE_ID);

    await businessProfileRepository.delete();
    expect(await businessProfileRepository.get()).toBeUndefined();
  });

  it('mengembalikan undefined saat memperbarui profil yang belum dibuat', async () => {
    expect(await businessProfileRepository.update({ gstRegistered: false })).toBeUndefined();
  });
});
