import type { Address, Timestamps } from './common';

/** ID tetap untuk profil bisnis singleton. */
export const BUSINESS_PROFILE_ID = 'business-profile' as const;

/** Detail rekening bank untuk pembayaran invoice. */
export interface BankAccount {
  accountName: string;
  /** 6 digit ternormalisasi sebagai string (angka nol di depan terjaga). */
  bsb: string;
  /** 6-9 digit ternormalisasi sebagai string (angka nol di depan terjaga). */
  accountNumber: string;
}

/** Profil bisnis tradie (singleton). */
export interface BusinessProfile extends Timestamps {
  id: typeof BUSINESS_PROFILE_ID;
  businessName: string;
  tradingName?: string;
  /** 11 digit ABN ternormalisasi sebagai string. */
  abn: string;
  gstRegistered: boolean;
  address: Address;
  email: string;
  phone: string;
  bankAccount: BankAccount;
  logoDataUrl?: string;
  defaultPaymentTermsDays: number;
  defaultNotes?: string;
}
