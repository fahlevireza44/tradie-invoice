import { formatAuDate } from '../dates';
import { calculateLineAmount, formatAUD, type InvoiceTotals, type LineItem, type PriceMode } from '../gst';
import { formatAbn, formatBsb } from '../validators';
import type { BusinessProfile, Client, Invoice } from '../../types';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatDiscountLabel(item: LineItem): string {
  if (!item.discount) return '—';
  return item.discount.type === 'percent'
    ? `${item.discount.value}%`
    : formatAUD(item.discount.value);
}

export function renderDocumentRowsHtml(
  items: readonly LineItem[],
  totals: InvoiceTotals,
  priceMode: PriceMode,
): string {
  return items
    .map((item, idx) => {
      const lineResult = totals.lines[idx];
      const lineAmount = lineResult ? lineResult.amountCents : calculateLineAmount(item);
      const gstLabel = item.gstFree ? 'GST-free' : priceMode === 'inclusive' ? 'Incl. GST' : '+ GST';
      return `
        <tr>
          <td>${escapeHtml(item.description)}</td>
          <td class="num">${item.quantity}</td>
          <td class="num">${formatAUD(item.unitPriceCents)}</td>
          <td class="num">${escapeHtml(formatDiscountLabel(item))}</td>
          <td>${gstLabel}</td>
          <td class="num strong">${formatAUD(lineAmount)}</td>
        </tr>`;
    })
    .join('');
}

export function renderBusinessHeaderHtml(profile: BusinessProfile | undefined): string {
  if (!profile) {
    return '<div><strong>Business Profile Not Configured</strong></div>';
  }
  const addr = profile.address;
  const addressLine = [addr.line1, addr.line2, `${addr.suburb} ${addr.state} ${addr.postcode}`]
    .filter(Boolean)
    .map((part) => escapeHtml(String(part)))
    .join('<br/>');

  return `
    <div class="biz-header">
      ${profile.logoDataUrl ? `<img src="${escapeHtml(profile.logoDataUrl)}" alt="Business logo" class="biz-logo" />` : ''}
      <div>
        <div class="biz-name">${escapeHtml(profile.businessName)}</div>
        ${profile.tradingName ? `<div class="muted">Trading as ${escapeHtml(profile.tradingName)}</div>` : ''}
        <div class="muted">ABN ${escapeHtml(formatAbn(profile.abn))}</div>
        <div class="muted">${addressLine}</div>
        <div class="muted">${escapeHtml(profile.email)} · ${escapeHtml(profile.phone)}</div>
      </div>
    </div>`;
}

export function renderClientBlockHtml(client: Client | undefined): string {
  if (!client) {
    return '<div>—</div>';
  }
  const addr = client.address
    ? [
        client.address.line1,
        client.address.line2,
        `${client.address.suburb} ${client.address.state} ${client.address.postcode}`,
      ]
        .filter(Boolean)
        .map((p) => escapeHtml(String(p)))
        .join('<br/>')
    : '';

  return `
    <div>
      <div class="strong">${escapeHtml(client.name)}</div>
      ${client.abn ? `<div class="muted">ABN ${escapeHtml(formatAbn(client.abn))}</div>` : ''}
      ${addr ? `<div class="muted">${addr}</div>` : ''}
      ${client.email ? `<div class="muted">${escapeHtml(client.email)}</div>` : ''}
      ${client.phone ? `<div class="muted">${escapeHtml(client.phone)}</div>` : ''}
    </div>`;
}

export const PRINT_STYLES = `
  @page { size: A4; margin: 16mm; }
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 0; font-size: 12px; line-height: 1.5; }
  .doc { max-width: 760px; margin: 0 auto; }
  .top-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 20px; }
  .biz-header { display: flex; gap: 14px; align-items: flex-start; }
  .biz-logo { width: 64px; height: 64px; object-fit: contain; }
  .biz-name { font-size: 16px; font-weight: 700; }
  .doc-title { font-size: 24px; font-weight: 800; text-align: right; letter-spacing: 0.5px; }
  .doc-meta { text-align: right; margin-top: 6px; }
  .muted { color: #475569; }
  .strong { font-weight: 700; }
  .two-col { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 20px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
  th { text-align: left; border-bottom: 2px solid #cbd5e1; padding: 8px 6px; font-size: 11px; text-transform: uppercase; color: #475569; }
  td { border-bottom: 1px solid #e2e8f0; padding: 8px 6px; }
  .num { text-align: right; white-space: nowrap; }
  .totals { width: 280px; margin-left: auto; border-top: 2px solid #0f172a; padding-top: 8px; }
  .totals-row { display: flex; justify-content: space-between; padding: 3px 0; }
  .totals-grand { font-size: 15px; font-weight: 800; border-top: 1px solid #cbd5e1; margin-top: 4px; padding-top: 6px; }
  .footer-box { margin-top: 24px; padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; }
`;

export function openPrintHtml(html: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  iframe.contentWindow.focus();
  iframe.contentWindow.print();
  window.setTimeout(() => {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }, 1000);
}

export function buildInvoicePrintHtml(
  invoice: Invoice,
  profile: BusinessProfile | undefined,
  client: Client | undefined,
): string {
  const title = invoice.gstRegistered ? 'TAX INVOICE' : 'INVOICE';
  const rows = renderDocumentRowsHtml(invoice.items, invoice.totals, invoice.priceMode);

  const bankHtml = profile
    ? `
      <div class="footer-box">
        <div class="strong" style="margin-bottom:4px;">Payment Details (EFT)</div>
        <div>Account Name: ${escapeHtml(profile.bankAccount.accountName)}</div>
        <div>BSB: ${escapeHtml(formatBsb(profile.bankAccount.bsb))} · Account: ${escapeHtml(profile.bankAccount.accountNumber)}</div>
        <div>Reference: ${escapeHtml(invoice.number)}</div>
      </div>`
    : '';

  return `<!doctype html>
<html lang="en-AU">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(invoice.number)} - ${title}</title>
  <style>${PRINT_STYLES}</style>
</head>
<body>
  <div class="doc">
    <div class="top-row">
      ${renderBusinessHeaderHtml(profile)}
      <div>
        <div class="doc-title">${title}</div>
        <div class="doc-meta">
          <div><span class="muted">Invoice #:</span> <span class="strong">${escapeHtml(invoice.number)}</span></div>
          <div><span class="muted">Issue Date:</span> ${formatAuDate(invoice.issueDate)}</div>
          <div><span class="muted">Due Date:</span> ${formatAuDate(invoice.dueDate)}</div>
          ${invoice.paidDate ? `<div><span class="muted">Paid Date:</span> ${formatAuDate(invoice.paidDate)}</div>` : ''}
        </div>
      </div>
    </div>

    <div class="two-col">
      <div>
        <div class="muted" style="font-size:11px;text-transform:uppercase;margin-bottom:4px;">Bill To</div>
        ${renderClientBlockHtml(client)}
      </div>
      <div class="muted" style="text-align:right;">
        <div>Prices: ${invoice.priceMode === 'inclusive' ? 'GST Inclusive' : 'GST Exclusive'}</div>
        <div>Status: ${escapeHtml(invoice.status.toUpperCase())}</div>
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
      <div class="totals-row"><span>Subtotal</span><span>${formatAUD(invoice.totals.subtotalCents)}</span></div>
      <div class="totals-row"><span>GST (10%)</span><span>${formatAUD(invoice.totals.gstCents)}</span></div>
      <div class="totals-row totals-grand"><span>Total AUD</span><span>${formatAUD(invoice.totals.totalCents)}</span></div>
    </div>

    ${bankHtml}
    ${invoice.notes ? `<p class="muted" style="margin-top:16px;"><strong>Notes:</strong> ${escapeHtml(invoice.notes)}</p>` : ''}
  </div>
</body>
</html>`;
}

export function printInvoicePdf(
  invoice: Invoice,
  profile: BusinessProfile | undefined,
  client: Client | undefined,
): void {
  openPrintHtml(buildInvoicePrintHtml(invoice, profile, client));
}
