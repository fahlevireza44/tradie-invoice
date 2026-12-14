import { useId, useState, type ChangeEvent } from 'react';

interface LogoUploadProps {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
}

const MAX_LOGO_BYTES = 512 * 1024; // 512 KB

export function LogoUpload({ value, onChange }: LogoUploadProps) {
  const inputId = useId();
  const errorId = useId();
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_LOGO_BYTES) {
      setError('Logo image must be 512 KB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError(null);
        onChange(reader.result);
      }
    };
    reader.onerror = () => {
      setError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="field">
      <label htmlFor={inputId}>Business logo (optional)</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        {value && (
          <img
            src={value}
            alt="Business logo preview"
            style={{ width: 64, height: 64, objectFit: 'contain', border: '1px solid var(--border-subtle)', borderRadius: 6 }}
          />
        )}
        <input
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml,image/webp"
          aria-describedby={error ? errorId : undefined}
          onChange={handleFileChange}
          style={{ width: 'auto' }}
        />
        {value && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setError(null);
              onChange(undefined);
            }}
          >
            Remove logo
          </button>
        )}
      </div>
      <span className="field-hint">PNG, JPG, SVG, or WebP up to 512 KB.</span>
      {error && (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
