import {
  BUSINESS_PROFILE_ID,
  type BusinessProfile,
} from '../../types';
import { db } from '../database';

export type BusinessProfileInput = Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt'>;
export type BusinessProfilePatch = Partial<BusinessProfileInput>;

export const businessProfileRepository = {
  async get(): Promise<BusinessProfile | undefined> {
    return db.businessProfile.get(BUSINESS_PROFILE_ID);
  },

  async list(): Promise<BusinessProfile[]> {
    return db.businessProfile.toArray();
  },

  async create(input: BusinessProfileInput): Promise<BusinessProfile> {
    const now = new Date().toISOString();
    const profile: BusinessProfile = {
      ...input,
      id: BUSINESS_PROFILE_ID,
      createdAt: now,
      updatedAt: now,
    };
    await db.businessProfile.add(profile);
    return profile;
  },

  async update(patch: BusinessProfilePatch): Promise<BusinessProfile | undefined> {
    return db.transaction('rw', db.businessProfile, async () => {
      const existing = await db.businessProfile.get(BUSINESS_PROFILE_ID);
      if (!existing) {
        return undefined;
      }
      const updated: BusinessProfile = {
        ...existing,
        ...patch,
        id: BUSINESS_PROFILE_ID,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      };
      await db.businessProfile.put(updated);
      return updated;
    });
  },

  async delete(): Promise<void> {
    await db.businessProfile.delete(BUSINESS_PROFILE_ID);
  },
};
