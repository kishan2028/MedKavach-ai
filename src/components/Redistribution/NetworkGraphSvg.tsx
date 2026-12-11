// ============================================================
// src/components/Redistribution/NetworkGraphSvg.tsx
// Native SVG facility transfer topology map with .sr-only twin
// ============================================================

import { memo } from 'react';
import { ProposalStatus, type Facility, type TransferProposal } from '@/types';

interface NetworkGraphSvgProps {
  facilities: Facility[];
  proposals: TransferProposal[];
}

export const NetworkGraphSvg = memo(function NetworkGraphSvg({
  facilities,
  proposals,
}: NetworkGraphSvgProps) {
  const facMap = new Map(facilities.map((f) => [f.id, f]));

  const pairGroups = new Map<string, TransferProposal[]>();
  for (const p of proposals) {
    const key = [p.sourceFacilityId, p.targetFacilityId].sort().join('--');
    const group = pairGroups.get(key) ?? [];
    group.push(p);
    pairGroups.set(key, group);
  }

  return (
    <div className="bg-[var(--stadium-surface-elevated)] rounded-2xl border border-[var(--stadium-border)] p-5 flex flex-col gap-3">
      <h3 className="text-base font-bold text-[var(--stadium-text-primary)] flex items-center gap-2">
        <span aria-hidden="true">🗺️</span> Regional Redistribution Topology
      </h3>

      <ul className="sr-only" aria-label="Facility redistribution network description">
        {proposals.map((p) => (
          <li key={p.proposalId}>
            Transfer {p.transferUnits} units of {p.medicineId} from {p.sourceFacilityId} to {p.targetFacilityId} ({p.distanceKm} km, {p.transitHours} hours), status {p.status}.
          </li>
        ))}
      </ul>

      <svg viewBox="0 0 480 230" aria-hidden="true" role="presentation" className="w-full rounded-xl bg-[var(--stadium-surface)] border border-[var(--stadium-border)]">
        {proposals.map((p) => {
          const src = facMap.get(p.sourceFacilityId);
          const dst = facMap.get(p.targetFacilityId);
          if (!src || !dst) return null;

          const key = [p.sourceFacilityId, p.targetFacilityId].sort().join('--');
          const group = pairGroups.get(key) ?? [p];
          const slot = group.indexOf(p);
          const offsetIndex = slot - (group.length - 1) / 2;

          const [canonA, canonB] = src.id <= dst.id ? [src, dst] : [dst, src];
          const dx = canonB.x - canonA.x;
          const dy = canonB.y - canonA.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;

          const curveOffset = offsetIndex * 34;
          const midX = (src.x + dst.x) / 2;
          const midY = (src.y + dst.y) / 2;
          const ctrlX = midX + nx * curveOffset * 1.6;
          const ctrlY = midY + ny * curveOffset * 1.6;

          const labelX = Math.min(430, Math.max(50, 0.25 * src.x + 0.5 * ctrlX + 0.25 * dst.x));
          const labelY = Math.min(214, Math.max(16, 0.25 * src.y + 0.5 * ctrlY + 0.25 * dst.y));

          const color = p.status === ProposalStatus.Declined ? 'var(--stadium-text-muted)' : 'var(--stadium-green)';
          const labelText = `${p.transferUnits}u (${p.medicineId}) · ${p.distanceKm} km`;
          const pillW = Math.max(96, labelText.length * 5.8 + 14);

          return (
            <g key={p.proposalId}>
              <path
                d={`M ${src.x} ${src.y} Q ${ctrlX} ${ctrlY} ${dst.x} ${dst.y}`}
                fill="none"
                stroke={color}
                strokeWidth={2.5}
                strokeDasharray={p.status === ProposalStatus.Pending ? '5,4' : undefined}
              />
              <rect
                x={labelX - pillW / 2}
                y={labelY - 9}
                width={pillW}
                height={18}
                rx={6}
                fill="var(--stadium-surface)"
                stroke={color}
                strokeWidth={1}
              />
              <text x={labelX} y={labelY + 3.5} fill="var(--stadium-blue)" fontSize="9.5" fontWeight="700" textAnchor="middle">
                {labelText}
              </text>
            </g>
          );
        })}
        {facilities.map((f) => (
          <g key={f.id}>
            <circle cx={f.x} cy={f.y} r={22} fill="var(--stadium-surface)" stroke="var(--stadium-blue)" strokeWidth={2.5} />
            <text x={f.x} y={f.y + 4} fill="var(--stadium-text-primary)" fontSize="10" fontWeight="800" textAnchor="middle">{f.shortCode}</text>
          </g>
        ))}
      </svg>
    </div>
  );
});
