import type { CreateInput } from '../../db/repositories';
import { validateAbn, type ValidationErrorCode } from '../../lib/validators';
import type { Address, AustralianState, Client } from '../../types';
import { AUSTRALIAN_STATES } from '../business-profile/business-profile.schema';

export type ClientField =
  | 'name'
  | 'email'
  | 'abn'
  | 'addressLine1'
  | 'suburb'
  | 'state'
  | 'postcode';

export type ClientErrors = Partial<Record<ClientField, string>>;

export type ValidateClientResult =
  | { valid: true; value: CreateInput<Client> }
  | { valid: false; errors: ClientErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTCODE_RE = /^\d{4}$/;

function mapAbnError(code: ValidationErrorCode): string {
  switch (code) {
    case 'empty':
      return 'ABN is required.';
    case 'invalid_characters':
      return 'ABN must contain digits, spaces, or hyphens only.';
    case 'wrong_length':
      return 'ABN must be 11 digits.';
    case 'bad_checksum':
      return 'ABN checksum is invalid.';
  }
}

function hasAnyAddressField(address: Partial<Address> | undefined): boolean {
  if (!address) return false;
  return Boolean(
    address.line1?.trim() ||
      address.line2?.trim() ||
      address.suburb?.trim() ||
      address.postcode?.trim(),
  );
}

export function validateClientInput(input: CreateInput<Client>): ValidateClientResult {
  const errors: ClientErrors = {};

  const name = input.name.trim();
  if (!name) {
    errors.name = 'Client name is required.';
  }

  const email = input.email?.trim();
  if (email && !EMAIL_RE.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  let normalizedAbn: string | undefined;
  const rawAbn = input.abn?.trim();
  if (rawAbn) {
    const abnRes = validateAbn(rawAbn);
    if (!abnRes.valid) {
      errors.abn = mapAbnError(abnRes.error);
    } else {
      normalizedAbn = abnRes.value;
    }
  }

  let cleanedAddress: Address | undefined;
  if (hasAnyAddressField(input.address)) {
    const line1 = input.address?.line1.trim() ?? '';
    const line2 = input.address?.line2?.trim() ?? '';
    const suburb = input.address?.suburb.trim() ?? '';
    const state = (input.address?.state ?? 'NSW') as AustralianState;
    const postcode = input.address?.postcode.trim() ?? '';

    if (!line1) errors.addressLine1 = 'Street address is required.';
    if (!suburb) errors.suburb = 'Suburb is required.';
    if (!AUSTRALIAN_STATES.includes(state)) errors.state = 'Select a valid state.';
    if (!POSTCODE_RE.test(postcode)) errors.postcode = 'Postcode must be 4 digits.';

    if (!errors.addressLine1 && !errors.suburb && !errors.state && !errors.postcode) {
      cleanedAddress = {
        line1,
        line2: line2 || undefined,
        suburb,
        state,
        postcode,
      };
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const phone = input.phone?.trim();
  const notes = input.notes?.trim();

  return {
    valid: true,
    value: {
      name,
      email: email || undefined,
      phone: phone || undefined,
      address: cleanedAddress,
      abn: normalizedAbn,
      notes: notes || undefined,
    },
  };
}
