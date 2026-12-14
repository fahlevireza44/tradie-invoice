import { printInvoicePdf } from '../../../lib/pdf';
import type { BusinessProfile, Client, Invoice } from '../../../types';

interface InvoicePdfButtonProps {
  invoice: Invoice;
  profile: BusinessProfile | undefined;
  client: Client | undefined;
}

export function InvoicePdfButton({ invoice, profile, client }: InvoicePdfButtonProps) {
  return (
    <button
      type="button"
      className="btn btn-secondary"
      onClick={() => printInvoicePdf(invoice, profile, client)}
    >
      PDF
    </button>
  );
}
