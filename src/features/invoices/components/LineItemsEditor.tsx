import { useId } from 'react';
import { formatAUD, type LineItem } from '../../../lib/gst';
import { parseDollarsToCents } from '../invoice.schema';

interface LineItemsEditorProps {
  items: LineItem[];
  error?: string;
  onChange: (items: LineItem[]) => void;
}

function centsToDollarInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function LineItemsEditor({ items, error, onChange }: LineItemsEditorProps) {
  const baseId = useId();

  function updateItem(index: number, patch: Partial<LineItem>) {
    onChange(items.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  }

  function addItem() {
    onChange([...items, { description: '', quantity: 1, unitPriceCents: 0, gstFree: false }]);
  }

  function removeItem(index: number) {
    if (items.length <= 1) return;
    onChange(items.filter((_, idx) => idx !== index));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontSize: 15 }}>Line Items</h3>
        <button type="button" className="btn btn-secondary" onClick={addItem}>
          + Add Item
        </button>
      </div>

      {error && (
        <div className="field-error" role="alert">
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((item, index) => (
          <div
            key={index}
            style={{
              border: '1px solid var(--border-subtle)',
              borderRadius: 8,
              padding: 12,
              background: 'var(--bg-page)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 10,
              alignItems: 'end',
            }}
          >
            <div className="field" style={{ gridColumn: 'span 2' }}>
              <label htmlFor={`${baseId}-desc-${index}`}>Description *</label>
              <input
                id={`${baseId}-desc-${index}`}
                type="text"
                placeholder="e.g. Plumbing labour"
                value={item.description}
                onChange={(e) => updateItem(index, { description: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor={`${baseId}-qty-${index}`}>Qty</label>
              <input
                id={`${baseId}-qty-${index}`}
                type="number"
                step="0.01"
                value={item.quantity}
                onChange={(e) => {
                  const qty = Number(e.target.value);
                  updateItem(index, { quantity: Number.isFinite(qty) ? qty : 0 });
                }}
              />
            </div>

            <div className="field">
              <label htmlFor={`${baseId}-price-${index}`}>Unit price ($)</label>
              <input
                id={`${baseId}-price-${index}`}
                type="text"
                inputMode="decimal"
                defaultValue={centsToDollarInput(item.unitPriceCents)}
                onBlur={(e) => {
                  const parsed = parseDollarsToCents(e.target.value);
                  if (parsed !== null) {
                    updateItem(index, { unitPriceCents: parsed });
                    e.target.value = centsToDollarInput(parsed);
                  }
                }}
              />
            </div>

            <div className="field">
              <label htmlFor={`${baseId}-disc-${index}`}>Discount (%)</label>
              <input
                id={`${baseId}-disc-${index}`}
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={item.discount?.type === 'percent' ? item.discount.value : 0}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateItem(index, {
                    discount: val > 0 ? { type: 'percent', value: val } : undefined,
                  });
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <label
                htmlFor={`${baseId}-gstfree-${index}`}
                style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500 }}
              >
                <input
                  id={`${baseId}-gstfree-${index}`}
                  type="checkbox"
                  checked={Boolean(item.gstFree)}
                  onChange={(e) => updateItem(index, { gstFree: e.target.checked })}
                />
                GST-free
              </label>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={items.length <= 1}
                aria-label={`Remove line item ${index + 1}`}
                onClick={() => removeItem(index)}
                style={{ padding: '6px 10px', fontSize: 12 }}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <span className="field-hint">
        Enter prices in AUD (e.g. 95.00). Stored internally in integer cents ({formatAUD(100)} = 100 cents).
      </span>
    </div>
  );
}
