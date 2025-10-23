interface MetricItem {
  label: string;
  value: string;
  hint?: string;
}

interface MetricsGridProps {
  items: MetricItem[];
}

export function MetricsGrid({ items }: MetricsGridProps) {
  return (
    <div className="metrics" role="group" aria-label="Indicadores gerais">
      {items.map((item) => (
        <div className="metric-card" key={item.label}>
          <h3>{item.label}</h3>
          <strong>{item.value}</strong>
          {item.hint && <span className="metric-hint">{item.hint}</span>}
        </div>
      ))}
    </div>
  );
}
