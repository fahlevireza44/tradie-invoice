import type { Quote } from '../../../types';

interface ConvertToInvoiceButtonProps {
  quote: Quote;
  onConvert: (quote: Quote) => void;
  onViewInvoices: () => void;
}

export function ConvertToInvoiceButton({
  quote,
  onConvert,
  onViewInvoices,
}: ConvertToInvoiceButtonProps) {
  if (quote.convertedInvoiceId) {
    return (
      <button type="button" className="btn btn-secondary" onClick={onViewInvoices}>
        View Invoice
      </button>
    );
  }

  return (
    <button type="button" className="btn btn-primary" onClick={() => onConvert(quote)}>
      Convert to Invoice
    </button>
  );
}
