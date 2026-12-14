import {
  businessProfileRepository,
  type BusinessProfileInput,
} from '../../db/repositories';
import type { BusinessProfile } from '../../types';
import {
  validateBusinessProfileInput,
  type BusinessProfileErrors,
} from './business-profile.schema';

export type SaveBusinessProfileResult =
  | { ok: true; profile: BusinessProfile }
  | { ok: false; errors: BusinessProfileErrors };

export async function getBusinessProfile(): Promise<BusinessProfile | undefined> {
  return businessProfileRepository.get();
}

export async function saveBusinessProfile(
  input: BusinessProfileInput,
): Promise<SaveBusinessProfileResult> {
  const validation = validateBusinessProfileInput(input);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const existing = await businessProfileRepository.get();
  const profile = existing
    ? await businessProfileRepository.update(validation.value)
    : await businessProfileRepository.create(validation.value);

  if (!profile) {
    throw new Error('Failed to save business profile');
  }

  return { ok: true, profile };
}
