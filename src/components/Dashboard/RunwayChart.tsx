// ============================================================
// src/components/Dashboard/RunwayChart.tsx
// Native SVG stockout runway chart with .sr-only twin description
// ============================================================

import { memo } from 'react';
import { RiskLevel, type Facility, type Medicine, type StockoutPrediction } from '@/types';

interface RunwayChartProps {
  predictions: StockoutPrediction[];
  facilities: Facility[];
  medicines: Medicine[];
}

const RISK_COLORS: Record<RiskLevel, string> = {
  [RiskLevel.Critical]: '#ef4444',
  [RiskLevel.Warning]: '#f59e0b',
  [RiskLevel.Watch]: '#0ea5e9',
  [RiskLevel.Healthy]: '#10b981',
};

export const RunwayChart = memo(function RunwayChart({
  predictions,
  facilities,
  medicines,
}: RunwayChartProps) {
  const facMap = new Map(facilities.map((f) => [f.id, f.shortCode]));
  const medMap = new Map(medicines.map((m) => [m.id, m.name]));
  const visible = predictions.slice(0, 9);
  const rowHeight = 28;
  const chartHeight = Math.max(80, visible.length * rowHeight + 16);

  return (
    <div className="bg-[var(--stadium-surface-elevated)] rounded-2xl border border-[var(--stadium-border)] p-5 flex flex-col gap-3">
      <h3 className="text-base font-bold text-[var(--stadium-text-primary)] flex items-center gap-2">
        <span aria-hidden="true">📉</span> Days-Until-Stockout Runway Forecast
      </h3>

      <ul className="sr-only" aria-label="Stockout runway forecast description">
        {visible.map((p) => (
          <li key={`${p.facilityId}-${p.medicineId}`}>
            {facMap.get(p.facilityId) ?? p.facilityId} — {medMap.get(p.medicineId) ?? p.medicineId}: {p.daysUntilStockout} days remaining, risk level {p.riskLevel}.
          </li>
        ))}
      </ul>

      <svg viewBox={`0 0 520 ${chartHeight}`} aria-hidden="true" role="presentation" className="w-full rounded-xl bg-[var(--stadium-surface)] p-2">
        {visible.map((p, idx) => {
          const y = idx * rowHeight + 10;
          const barWidth = Math.min(250, Math.max(8, (Math.min(p.daysUntilStockout, 30) / 30) * 250));
          const rawLabel = `${facMap.get(p.facilityId) ?? p.facilityId} · ${medMap.get(p.medicineId) ?? p.medicineId}`;
          const label = rawLabel.length > 26 ? `${rawLabel.slice(0, 25)}…` : rawLabel;
          return (
            <g key={`${p.facilityId}-${p.medicineId}`}>
              <text x={8} y={y + 14} fill="var(--stadium-text-secondary)" fontSize="11" fontWeight="600">{label}</text>
              <rect x={204} y={y + 3} width={250} height={14} rx={4} fill="var(--stadium-border)" />
              <rect x={204} y={y + 3} width={barWidth} height={14} rx={4} fill={RISK_COLORS[p.riskLevel]} />
              <text x={464} y={y + 14} fill="var(--stadium-text-primary)" fontSize="11" fontWeight="700">{p.daysUntilStockout}d</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
