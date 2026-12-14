import { useId } from 'react';
import type { Client, EntityId } from '../../../types';

interface ClientPickerProps {
  clients: readonly Client[];
  value: EntityId;
  error?: string;
  onChange: (clientId: EntityId) => void;
}

export function ClientPicker({ clients, value, error, onChange }: ClientPickerProps) {
  const selectId = useId();
  const errorId = useId();

  return (
    <div className="field">
      <label htmlFor={selectId}>Client *</label>
      <select
        id={selectId}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Select a client…</option>
        {clients.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      {error && (
        <span id={errorId} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
