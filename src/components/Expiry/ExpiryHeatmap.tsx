// ============================================================
// src/components/Expiry/ExpiryHeatmap.tsx
// Native SVG batch expiry risk heatmap with .sr-only twin list
// ============================================================

import { memo } from 'react';
import { RiskLevel, type ExpiryRiskAssessment } from '@/types';

const CELL_FILL: Record<RiskLevel, string> = {
  [RiskLevel.Critical]: '#991b1b',
  [RiskLevel.Warning]: '#92400e',
  [RiskLevel.Watch]: '#075985',
  [RiskLevel.Healthy]: '#065f46',
};

export const ExpiryHeatmap = memo(function ExpiryHeatmap({ risks }: { risks: ExpiryRiskAssessment[] }) {
  const visible = risks.slice(0, 9);
  const cols = 3;
  const cellW = 156;
  const cellH = 70;
  const rows = Math.max(1, Math.ceil(visible.length / cols));

  return (
    <div className="bg-[var(--stadium-surface-elevated)] rounded-2xl border border-[var(--stadium-border)] p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[var(--stadium-text-primary)] flex items-center gap-2">
          <span aria-hidden="true">🔥</span> Batch Expiry Wastage Heatmap
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--stadium-text-secondary)]">
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#991b1b] inline-block" /> Critical (≤7d)</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#92400e] inline-block" /> Warning (Will Waste)</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#075985] inline-block" /> Watch (≤30d)</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#065f46] inline-block" /> Safe (&gt;30d)</span>
        </div>
      </div>

      <ul className="sr-only" aria-label="Batch expiry risk heatmap description">
        {visible.map((r) => (
          <li key={`${r.facilityId}-${r.batchId}`}>
            Batch {r.batchId} at {r.facilityId} ({r.medicineId}): {r.batchQuantity} units, {r.daysUntilExpiry} days to expiry, {r.atRiskWastageUnits} at-risk units, action {r.recommendedAction}.
          </li>
        ))}
      </ul>

      <svg viewBox={`0 0 ${cols * (cellW + 8)} ${rows * (cellH + 8)}`} aria-hidden="true" role="presentation" className="w-full rounded-xl">
        {visible.map((r, idx) => {
          const x = (idx % cols) * (cellW + 8);
          const y = Math.floor(idx / cols) * (cellH + 8);
          const statusLabel = r.atRiskWastageUnits > 0 ? `⚠️ ${r.atRiskWastageUnits} units will waste` : '✓ Will be used in time';
          return (
            <g key={`${r.facilityId}-${r.batchId}`}>
              <rect x={x} y={y} width={cellW} height={cellH} rx={10} fill={CELL_FILL[r.riskLevel]} stroke="var(--stadium-border)" />
              <text x={x + 10} y={y + 20} fill="#ffffff" fontSize="11" fontWeight="700">{r.batchId} · {r.facilityId}</text>
              <text x={x + 10} y={y + 38} fill="#e2e8f0" fontSize="10">{r.daysUntilExpiry}d left · {r.batchQuantity} total units</text>
              <text x={x + 10} y={y + 55} fill={r.atRiskWastageUnits > 0 ? '#fde68a' : '#a7f3d0'} fontSize="10" fontWeight="700">{statusLabel}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
