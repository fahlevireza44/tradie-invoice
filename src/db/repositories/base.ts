import type { InsertType, Table } from 'dexie';
import { generateId } from '../../lib/ids';
import type { EntityId, Timestamps } from '../../types';
import { db } from '../database';

export type CreateInput<T extends { id: EntityId } & Timestamps> = Omit<
  T,
  'id' | 'createdAt' | 'updatedAt'
>;

export type UpdatePatch<T extends { id: EntityId } & Timestamps> = Partial<CreateInput<T>>;

export interface CrudRepository<T extends { id: EntityId } & Timestamps> {
  get(id: EntityId): Promise<T | undefined>;
  list(): Promise<T[]>;
  create(input: CreateInput<T>): Promise<T>;
  update(id: EntityId, patch: UpdatePatch<T>): Promise<T | undefined>;
  delete(id: EntityId): Promise<void>;
}

/**
 * Membuat operasi CRUD standar untuk tabel Dexie dengan ID UUID dan stempel waktu otomatis.
 */
export function createCrudRepository<T extends { id: EntityId } & Timestamps>(
  table: Table<T, EntityId, InsertType<T, 'id'>>,
): CrudRepository<T> {
  return {
    async get(id: EntityId): Promise<T | undefined> {
      return table.get(id);
    },

    async list(): Promise<T[]> {
      return table.toArray();
    },

    async create(input: CreateInput<T>): Promise<T> {
      const now = new Date().toISOString();
      const entity = {
        ...input,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      } as T;
      await table.add(entity);
      return entity;
    },

    async update(id: EntityId, patch: UpdatePatch<T>): Promise<T | undefined> {
      return db.transaction('rw', table, async () => {
        const existing = await table.get(id);
        if (!existing) {
          return undefined;
        }
        const updated = {
          ...existing,
          ...patch,
          id: existing.id,
          createdAt: existing.createdAt,
          updatedAt: new Date().toISOString(),
        } as T;
        await table.put(updated);
        return updated;
      });
    },

    async delete(id: EntityId): Promise<void> {
      await table.delete(id);
    },
  };
}
