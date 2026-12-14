import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_CLIENTS } from '../../test/fixtures';
import { db } from '../database';
import { clientRepository } from './client.repository';

describe('client.repository', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('melakukan CRUD klien dengan ID dan stempel waktu otomatis', async () => {
    const firstClientInput = DEMO_CLIENTS[0];
    if (!firstClientInput) throw new Error('Fixture client tidak tersedia');

    const created = await clientRepository.create(firstClientInput);
    expect(created.id).toBeTruthy();
    expect(created.name).toBe(firstClientInput.name);

    const fetched = await clientRepository.get(created.id);
    expect(fetched).toEqual(created);

    const updated = await clientRepository.update(created.id, { phone: '0400 000 000' });
    expect(updated?.phone).toBe('0400 000 000');
    expect(updated?.createdAt).toBe(created.createdAt);

    expect(await clientRepository.list()).toHaveLength(1);

    await clientRepository.delete(created.id);
    expect(await clientRepository.get(created.id)).toBeUndefined();
  });
});
