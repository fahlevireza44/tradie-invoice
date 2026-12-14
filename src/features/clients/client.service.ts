import { clientRepository, type CreateInput } from '../../db/repositories';
import type { Client, EntityId } from '../../types';
import { validateClientInput, type ClientErrors } from './client.schema';

export type SaveClientResult =
  | { ok: true; client: Client }
  | { ok: false; errors: ClientErrors };

export async function listClients(): Promise<Client[]> {
  const clients = await clientRepository.list();
  return clients.sort((a, b) => a.name.localeCompare(b.name, 'en-AU'));
}

export async function searchClients(query: string): Promise<Client[]> {
  const normalized = query.trim().toLowerCase();
  const clients = await listClients();
  if (!normalized) {
    return clients;
  }
  return clients.filter(
    (c) =>
      c.name.toLowerCase().includes(normalized) ||
      (c.email?.toLowerCase().includes(normalized) ?? false) ||
      (c.abn?.includes(normalized) ?? false),
  );
}

export async function getClient(id: EntityId): Promise<Client | undefined> {
  return clientRepository.get(id);
}

export async function createClient(input: CreateInput<Client>): Promise<SaveClientResult> {
  const validation = validateClientInput(input);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }
  const client = await clientRepository.create(validation.value);
  return { ok: true, client };
}

export async function updateClient(
  id: EntityId,
  input: CreateInput<Client>,
): Promise<SaveClientResult> {
  const validation = validateClientInput(input);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }
  const updated = await clientRepository.update(id, validation.value);
  if (!updated) {
    throw new Error(`Client not found: ${id}`);
  }
  return { ok: true, client: updated };
}

export async function deleteClient(id: EntityId): Promise<void> {
  await clientRepository.delete(id);
}
