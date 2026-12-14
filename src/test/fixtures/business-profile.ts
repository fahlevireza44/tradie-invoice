import type { BusinessProfileInput } from '../../db/repositories';

/**
 * Data contoh profil bisnis tradie untuk pengembangan, seed, dan pengujian.
 * ABN 51824753556 lolos checksum validateAbn (contoh dari docs/VALIDATORS.md).
 */
export const DEMO_BUSINESS_PROFILE: BusinessProfileInput = {
  businessName: "Dave's Plumbing & Gas Pty Ltd",
  tradingName: "Dave's Plumbing",
  abn: '51824753556',
  gstRegistered: true,
  address: {
    line1: '42 Wattle Street',
    suburb: 'Marrickville',
    state: 'NSW',
    postcode: '2204',
  },
  email: 'dave@davesplumbing.example.com.au',
  phone: '0412 345 678',
  bankAccount: {
    accountName: "Dave's Plumbing & Gas Pty Ltd",
    bsb: '062000',
    accountNumber: '01234567',
  },
  defaultPaymentTermsDays: 14,
  defaultNotes: 'Thank you for your business. Please include the invoice number as payment reference.',
};
