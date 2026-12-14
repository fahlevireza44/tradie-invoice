interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  tone?: 'default' | 'danger' | 'success';
}

export function StatCard({ title, value, subtitle, tone = 'default' }: StatCardProps) {
  const valueColor =
    tone === 'danger'
      ? 'var(--danger)'
      : tone === 'success'
        ? 'var(--success)'
        : 'var(--text-primary)';

  return (
    <div className="card">
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>{title}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: valueColor, margin: '6px 0 4px' }}>
        {value}
      </div>
      {subtitle && (
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{subtitle}</div>
      )}
    </div>
  );
}
