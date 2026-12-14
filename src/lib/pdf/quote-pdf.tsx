import { formatAuDate } from '../dates';
import { formatAUD } from '../gst';
import type { BusinessProfile, Client, Quote } from '../../types';
import {
  PRINT_STYLES,
  escapeHtml,
  openPrintHtml,
  renderBusinessHeaderHtml,
  renderClientBlockHtml,
  renderDocumentRowsHtml,
} from './invoice-pdf';

export function buildQuotePrintHtml(
  quote: Quote,
  profile: BusinessProfile | undefined,
  client: Client | undefined,
): string {
  const rows = renderDocumentRowsHtml(quote.items, quote.totals, quote.priceMode);

  return `<!doctype html>
<html lang="en-AU">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(quote.number)} - QUOTE</title>
  <style>${PRINT_STYLES}</style>
</head>
<body>
  <div class="doc">
    <div class="top-row">
      ${renderBusinessHeaderHtml(profile)}
      <div>
        <div class="doc-title">QUOTE</div>
        <div class="doc-meta">
          <div><span class="muted">Quote #:</span> <span class="strong">${escapeHtml(quote.number)}</span></div>
          <div><span class="muted">Issue Date:</span> ${formatAuDate(quote.issueDate)}</div>
          <div><span class="muted">Valid Until:</span> ${formatAuDate(quote.validUntil)}</div>
        </div>
      </div>
    </div>

    <div class="two-col">
      <div>
        <div class="muted" style="font-size:11px;text-transform:uppercase;margin-bottom:4px;">Prepared For</div>
        ${renderClientBlockHtml(client)}
      </div>
      <div class="muted" style="text-align:right;">
        <div>Prices: ${quote.priceMode === 'inclusive' ? 'GST Inclusive' : 'GST Exclusive'}</div>
        <div>Status: ${escapeHtml(quote.status.toUpperCase())}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th class="num">Qty</th>
          <th class="num">Unit Price</th>
          <th class="num">Discount</th>
          <th>Tax</th>
          <th class="num">Amount</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="totals">
      <div class="totals-row"><span>Subtotal</span><span>${formatAUD(quote.totals.subtotalCents)}</span></div>
      <div class="totals-row"><span>GST (10%)</span><span>${formatAUD(quote.totals.gstCents)}</span></div>
      <div class="totals-row totals-grand"><span>Total AUD</span><span>${formatAUD(quote.totals.totalCents)}</span></div>
    </div>

    ${quote.notes ? `<p class="muted" style="margin-top:16px;"><strong>Notes:</strong> ${escapeHtml(quote.notes)}</p>` : ''}
  </div>
</body>
</html>`;
}

export function printQuotePdf(
  quote: Quote,
  profile: BusinessProfile | undefined,
  client: Client | undefined,
): void {
  openPrintHtml(buildQuotePrintHtml(quote, profile, client));
}
