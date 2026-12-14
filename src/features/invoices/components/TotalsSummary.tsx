import { calculateInvoice, formatAUD, type LineItem, type PriceMode } from '../../../lib/gst';

interface TotalsSummaryProps {
  items: LineItem[];
  gstRegistered: boolean;
  priceMode: PriceMode;
}

export function TotalsSummary({ items, gstRegistered, priceMode }: TotalsSummaryProps) {
  let totals;
  try {
    totals = calculateInvoice(items, { gstRegistered, priceMode });
  } catch {
    return (
      <div className="card" style={{ background: 'var(--bg-page)' }}>
        <p className="field-error" style={{ margin: 0 }}>
          Check line item values to preview totals.
        </p>
      </div>
    );
  }

  return (
    <div
      className="card"
      style={{
        background: 'var(--bg-page)',
        maxWidth: 340,
        marginLeft: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        fontSize: 14,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>Subtotal</span>
        <span>{formatAUD(totals.subtotalCents)}</span>
      </div>
      {totals.gstFreeCents > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: 13 }}>
          <span>GST-free portion</span>
          <span>{formatAUD(totals.gstFreeCents)}</span>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>GST {gstRegistered ? '(10%)' : '(Not registered)'}</span>
        <span>{formatAUD(totals.gstCents)}</span>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: '2px solid var(--border-color)',
          paddingTop: 8,
          marginTop: 4,
          fontSize: 16,
          fontWeight: 700,
        }}
      >
        <span>Total AUD</span>
        <span>{formatAUD(totals.totalCents)}</span>
      </div>
    </div>
  );
}
