import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_ITEM_TEMPLATES } from '../../test/fixtures';
import { db } from '../database';
import { itemTemplateRepository } from './item-template.repository';

describe('item-template.repository', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it('melakukan CRUD template item', async () => {
    const tpl = DEMO_ITEM_TEMPLATES[0];
    if (!tpl) throw new Error('Fixture template tidak tersedia');

    const created = await itemTemplateRepository.create(tpl);
    expect(created.unitPriceCents).toBe(9_500);

    const fetched = await itemTemplateRepository.get(created.id);
    expect(fetched).toEqual(created);

    const updated = await itemTemplateRepository.update(created.id, { unitPriceCents: 10_000 });
    expect(updated?.unitPriceCents).toBe(10_000);

    expect(await itemTemplateRepository.list()).toHaveLength(1);

    await itemTemplateRepository.delete(created.id);
    expect(await itemTemplateRepository.list()).toHaveLength(0);
  });
});
