// ============================================================
// src/components/Expiry/ExpiryIntelligence.tsx
// Medicine expiry analysis, plain-English alerts, and FEFO actions
// ============================================================

import { memo, useState } from 'react';
import type { ExpiryRiskAssessment, Facility, Medicine } from '@/types';
import { formatInr } from '@/lib/formatCurrency';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ExpiryHeatmap } from './ExpiryHeatmap';

interface ExpiryIntelligenceProps {
  expiryRisks: ExpiryRiskAssessment[];
  facilities: Facility[];
  medicines: Medicine[];
}

export const ExpiryIntelligence = memo(function ExpiryIntelligence({
  expiryRisks,
  facilities,
  medicines,
}: ExpiryIntelligenceProps) {
  const [showAtRiskOnly, setShowAtRiskOnly] = useState(false);

  const facMap = new Map(facilities.map((f) => [f.id, f.shortCode]));
  const facNameMap = new Map(facilities.map((f) => [f.id, f.name]));
  const medMap = new Map(medicines.map((m) => [m.id, m.name]));

  const atRiskBatches = expiryRisks.filter((r) => r.atRiskWastageUnits > 0);
  const totalAtRiskUnits = atRiskBatches.reduce((s, r) => s + r.atRiskWastageUnits, 0);
  const totalLoss = expiryRisks.reduce((s, r) => s + r.estimatedLossUsd, 0);
  const visibleRows = showAtRiskOnly ? atRiskBatches : expiryRisks;

  return (
    <section aria-label="Medicine Expiry Intelligence" className="flex flex-col gap-5 fade-in">
      <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--stadium-text-primary)] flex items-center gap-2">
            <span aria-hidden="true">⏳</span> Expiry &amp; Wastage Prevention
          </h2>
          <p className="text-xs text-[var(--stadium-text-muted)] mt-0.5">
            Spots medicines that will expire before local patients can use them—so you can share or prioritize them in time.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-[var(--stadium-text-muted)] block">Money at Risk of Waste</span>
          <span className="text-2xl font-black text-amber-600 dark:text-amber-400">{formatInr(totalLoss)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4">
          <span className="text-xs text-[var(--stadium-text-muted)] font-medium">Units About to Expire Unused</span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{totalAtRiskUnits} units</div>
          <span className="text-[11px] text-[var(--stadium-text-secondary)]">Can be saved by sharing with nearby clinics</span>
        </div>
        <div className="glass-card p-4">
          <span className="text-xs text-[var(--stadium-text-muted)] font-medium">Batches Needing Attention</span>
          <div className="text-2xl font-black text-red-600 dark:text-red-400 mt-1">{atRiskBatches.length} / {expiryRisks.length}</div>
          <span className="text-[11px] text-[var(--stadium-text-secondary)]">Batches with surplus expiring before local use</span>
        </div>
        <div className="glass-card p-4">
          <span className="text-xs text-[var(--stadium-text-muted)] font-medium">Use-First Rule (FEFO)</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">Earliest First</div>
          <span className="text-[11px] text-[var(--stadium-text-secondary)]">Oldest expiry batches are always prioritized first</span>
        </div>
      </div>

      {atRiskBatches.length > 0 && (
        <div className="rounded-2xl border border-amber-400/50 bg-amber-50 dark:bg-amber-950/40 p-4 flex flex-col gap-2" role="region" aria-label="Urgent expiry wastage alerts">
          <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <span aria-hidden="true">🚨</span> Immediate Expiry Alerts ({atRiskBatches.length})
          </h3>
          <ul className="flex flex-col gap-1.5 text-xs text-amber-950 dark:text-amber-100">
            {atRiskBatches.map((b) => (
              <li key={`alert-${b.facilityId}-${b.batchId}`} className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold">{facNameMap.get(b.facilityId) ?? b.facilityId}</span>
                <span>({b.batchId}):</span>
                <span className="font-semibold">{b.atRiskWastageUnits} of {b.batchQuantity} units</span>
                <span>of {medMap.get(b.medicineId) ?? b.medicineId} will expire in</span>
                <span className="font-bold text-red-700 dark:text-red-300">{b.daysUntilExpiry} days</span>
                <span>({formatInr(b.estimatedLossUsd)} loss) →</span>
                <span className="font-bold underline">{b.recommendedAction}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ExpiryHeatmap risks={expiryRisks} />

      <div className="bg-[var(--stadium-surface-elevated)] rounded-2xl border border-[var(--stadium-border)] p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="text-base font-bold text-[var(--stadium-text-primary)]">Batch-Level FEFO Action Ledger</h3>
            <p className="text-[11px] text-[var(--stadium-text-muted)]">Sorted by highest wastage risk first so urgent batches appear at the top.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowAtRiskOnly((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              showAtRiskOnly
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-[var(--stadium-surface)] text-[var(--stadium-text-secondary)] border-[var(--stadium-border)] hover:text-[var(--stadium-text-primary)]'
            }`}
          >
            {showAtRiskOnly ? `Showing At-Risk Only (${atRiskBatches.length})` : `Show At-Risk Only (${atRiskBatches.length})`}
          </button>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[var(--stadium-border)] text-[var(--stadium-text-muted)]">
              <th className="py-2 pr-3">Batch</th>
              <th className="py-2 pr-3">Hospital</th>
              <th className="py-2 pr-3">Medicine</th>
              <th className="py-2 pr-3">Expires In</th>
              <th className="py-2 pr-3">Total / Used in Time</th>
              <th className="py-2 pr-3">Will Waste</th>
              <th className="py-2 pr-3">What To Do</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((r) => (
              <tr
                key={`${r.facilityId}-${r.batchId}`}
                className={`border-b border-[var(--stadium-border)] text-[var(--stadium-text-primary)] ${
                  r.atRiskWastageUnits > 0 ? 'bg-amber-500/5' : ''
                }`}
              >
                <td className="py-2 pr-3 font-mono font-semibold">{r.batchId}</td>
                <td className="py-2 pr-3">{facMap.get(r.facilityId) ?? r.facilityId}</td>
                <td className="py-2 pr-3">{medMap.get(r.medicineId) ?? r.medicineId}</td>
                <td className="py-2 pr-3 font-semibold">{r.daysUntilExpiry} days</td>
                <td className="py-2 pr-3 text-[var(--stadium-text-secondary)]">
                  {r.batchQuantity}u / {Math.min(r.batchQuantity, Math.round(r.projectedConsumptionBeforeExpiry))}u used
                </td>
                <td className="py-2 pr-3 font-bold">
                  {r.atRiskWastageUnits > 0 ? (
                    <span className="text-amber-700 dark:text-amber-300">
                      {r.atRiskWastageUnits}u ({formatInr(r.estimatedLossUsd)})
                    </span>
                  ) : (
                    <span className="text-emerald-700 dark:text-emerald-400">0u (Safe)</span>
                  )}
                </td>
                <td className="py-2 pr-3">{r.recommendedAction}</td>
                <td className="py-2"><StatusBadge level={r.riskLevel} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
});
