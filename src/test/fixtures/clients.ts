import type { CreateInput } from '../../db/repositories';
import type { Client } from '../../types';

/**
 * Data contoh 3 klien untuk pengembangan, seed, dan pengujian.
 */
export const DEMO_CLIENTS: CreateInput<Client>[] = [
  {
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com.au',
    phone: '0423 111 222',
    address: {
      line1: '18 Banksia Avenue',
      suburb: 'Newtown',
      state: 'NSW',
      postcode: '2042',
    },
    notes: 'Side gate code: 4412',
  },
  {
    name: 'Cornerstone Espresso Bar',
    email: 'accounts@cornerstone.example.com.au',
    phone: '02 9555 0148',
    address: {
      line1: 'Shop 2, 105 King Street',
      suburb: 'Newtown',
      state: 'NSW',
      postcode: '2042',
    },
    abn: '51824753556',
    notes: 'Prefer morning call-outs before 8am',
  },
  {
    name: 'Harbourview Strata Management',
    email: 'maintenance@harbourview.example.com.au',
    phone: '02 9555 0199',
    address: {
      line1: 'Level 3, 88 George Street',
      line2: 'Suite 304',
      suburb: 'Sydney',
      state: 'NSW',
      postcode: '2000',
    },
  },
];
