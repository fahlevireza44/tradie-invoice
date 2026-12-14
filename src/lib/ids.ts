import type { EntityId } from '../types';

/**
 * Menghasilkan ID unik (UUID v4) untuk entitas lokal.
 */
export function generateId(): EntityId {
  return crypto.randomUUID();
}
