import type { BusinessProfileInput } from '../../db/repositories';
import {
  validateAbn,
  validateAccountNumber,
  validateBsb,
  type ValidationErrorCode,
} from '../../lib/validators';
import type { AustralianState } from '../../types';

export const AUSTRALIAN_STATES: readonly AustralianState[] = [
  'NSW',
  'VIC',
  'QLD',
  'WA',
  'SA',
  'TAS',
  'ACT',
  'NT',
];

export type BusinessProfileField =
  | 'businessName'
  | 'abn'
  | 'email'
  | 'phone'
  | 'addressLine1'
  | 'suburb'
  | 'state'
  | 'postcode'
  | 'accountName'
  | 'bsb'
  | 'accountNumber'
  | 'defaultPaymentTermsDays';

export type BusinessProfileErrors = Partial<Record<BusinessProfileField, string>>;

export type ValidateBusinessProfileResult =
  | { valid: true; value: BusinessProfileInput }
  | { valid: false; errors: BusinessProfileErrors };

function mapAbnError(code: ValidationErrorCode): string {
  switch (code) {
    case 'empty':
      return 'ABN is required.';
    case 'invalid_characters':
      return 'ABN must contain digits, spaces, or hyphens only.';
    case 'wrong_length':
      return 'ABN must be 11 digits.';
    case 'bad_checksum':
      return 'ABN checksum is invalid. Check the 11 digits entered.';
  }
}

function mapBsbError(code: ValidationErrorCode): string {
  switch (code) {
    case 'empty':
      return 'BSB is required.';
    case 'invalid_characters':
      return 'BSB must contain digits, spaces, or hyphens only.';
    case 'wrong_length':
    case 'bad_checksum':
      return 'BSB must be 6 digits (e.g. 062-000).';
  }
}

function mapAccountNumberError(code: ValidationErrorCode): string {
  switch (code) {
    case 'empty':
      return 'Account number is required.';
    case 'invalid_characters':
      return 'Account number must contain digits, spaces, or hyphens only.';
    case 'wrong_length':
    case 'bad_checksum':
      return 'Account number must be between 6 and 9 digits.';
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTCODE_RE = /^\d{4}$/;

export function validateBusinessProfileInput(
  input: BusinessProfileInput,
): ValidateBusinessProfileResult {
  const errors: BusinessProfileErrors = {};

  const businessName = input.businessName.trim();
  if (!businessName) {
    errors.businessName = 'Business name is required.';
  }

  const abnResult = validateAbn(input.abn);
  if (!abnResult.valid) {
    errors.abn = mapAbnError(abnResult.error);
  }

  const email = input.email.trim();
  if (!email) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  const phone = input.phone.trim();
  if (!phone) {
    errors.phone = 'Phone number is required.';
  }

  const line1 = input.address.line1.trim();
  if (!line1) {
    errors.addressLine1 = 'Street address is required.';
  }

  const suburb = input.address.suburb.trim();
  if (!suburb) {
    errors.suburb = 'Suburb is required.';
  }

  if (!AUSTRALIAN_STATES.includes(input.address.state)) {
    errors.state = 'Select a valid Australian state or territory.';
  }

  const postcode = input.address.postcode.trim();
  if (!POSTCODE_RE.test(postcode)) {
    errors.postcode = 'Postcode must be 4 digits.';
  }

  const accountName = input.bankAccount.accountName.trim();
  if (!accountName) {
    errors.accountName = 'Bank account name is required.';
  }

  const bsbResult = validateBsb(input.bankAccount.bsb);
  if (!bsbResult.valid) {
    errors.bsb = mapBsbError(bsbResult.error);
  }

  const accountResult = validateAccountNumber(input.bankAccount.accountNumber);
  if (!accountResult.valid) {
    errors.accountNumber = mapAccountNumberError(accountResult.error);
  }

  if (
    !Number.isSafeInteger(input.defaultPaymentTermsDays) ||
    input.defaultPaymentTermsDays < 0 ||
    input.defaultPaymentTermsDays > 365
  ) {
    errors.defaultPaymentTermsDays = 'Payment terms must be a whole number between 0 and 365 days.';
  }

  if (Object.keys(errors).length > 0 || !abnResult.valid || !bsbResult.valid || !accountResult.valid) {
    return { valid: false, errors };
  }

  const tradingName = input.tradingName?.trim();
  const line2 = input.address.line2?.trim();
  const defaultNotes = input.defaultNotes?.trim();

  return {
    valid: true,
    value: {
      businessName,
      tradingName: tradingName || undefined,
      abn: abnResult.value,
      gstRegistered: input.gstRegistered,
      address: {
        line1,
        line2: line2 || undefined,
        suburb,
        state: input.address.state,
        postcode,
      },
      email,
      phone,
      bankAccount: {
        accountName,
        bsb: bsbResult.value,
        accountNumber: accountResult.value,
      },
      logoDataUrl: input.logoDataUrl || undefined,
      defaultPaymentTermsDays: input.defaultPaymentTermsDays,
      defaultNotes: defaultNotes || undefined,
    },
  };
}
