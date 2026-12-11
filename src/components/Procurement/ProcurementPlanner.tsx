// ============================================================
// src/components/Procurement/ProcurementPlanner.tsx
// Lead-time-aware purchase recommendations & reorder point ledger
// ============================================================

import { memo } from 'react';
import type { Facility, Medicine, ProcurementRecommendation } from '@/types';
import { formatInr } from '@/lib/formatCurrency';
import { StatusBadge } from '@/components/shared/StatusBadge';

interface ProcurementPlannerProps {
  recommendations: ProcurementRecommendation[];
  facilities: Facility[];
  medicines: Medicine[];
}

export const ProcurementPlanner = memo(function ProcurementPlanner({
  recommendations,
  facilities,
  medicines,
}: ProcurementPlannerProps) {
  const facMap = new Map(facilities.map((f) => [f.id, f.name]));
  const medMap = new Map(medicines.map((m) => [m.id, m.name]));
  const totalBudget = recommendations.reduce((s, r) => s + r.estimatedOrderCostUsd, 0);

  return (
    <section aria-label="Intelligent Procurement Planning" className="flex flex-col gap-5 fade-in">
      <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--stadium-text-primary)] flex items-center gap-2">
            <span aria-hidden="true">📦</span> Intelligent Procurement Planning
          </h2>
          <p className="text-xs text-[var(--stadium-text-muted)] mt-1">
            Accounts for active inter-facility transfers, consumption trends, safety stock, and supplier replenishment lead times.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-[var(--stadium-text-muted)] block">Projected Order Budget</span>
          <span className="text-2xl font-black text-sky-600 dark:text-sky-400">{formatInr(totalBudget)}</span>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <div className="text-center py-8 px-4 text-[var(--stadium-text-muted)] bg-[var(--stadium-surface-elevated)] rounded-2xl border border-[var(--stadium-border)] flex flex-col gap-2">
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            ✅ No external purchase orders required right now
          </p>
          <p className="text-xs max-w-xl mx-auto">
            Active inter-facility transfers in <strong>Smart Redistribution</strong> keep every facility above its safety reorder point. To test external buying, decline a transfer proposal, switch to <strong>Regional Network</strong>, or lower stock in <strong>Stockout Radar</strong>.
          </p>
        </div>
      ) : (
        <div className="bg-[var(--stadium-surface-elevated)] rounded-2xl border border-[var(--stadium-border)] p-5 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--stadium-border)] text-[var(--stadium-text-muted)]">
                <th className="py-2 pr-3">Facility</th>
                <th className="py-2 pr-3">Medicine</th>
                <th className="py-2 pr-3">Post-Transfer Stock</th>
                <th className="py-2 pr-3">Reorder Point</th>
                <th className="py-2 pr-3">Order Qty</th>
                <th className="py-2 pr-3">Order Within</th>
                <th className="py-2 pr-3">Est. Cost</th>
                <th className="py-2">Urgency</th>
              </tr>
            </thead>
            <tbody>
              {recommendations.map((rec) => (
                <tr key={`${rec.facilityId}-${rec.medicineId}`} className="border-b border-[var(--stadium-border)] text-[var(--stadium-text-primary)]">
                  <td className="py-2 pr-3 font-semibold">{facMap.get(rec.facilityId) ?? rec.facilityId}</td>
                  <td className="py-2 pr-3">{medMap.get(rec.medicineId) ?? rec.medicineId}</td>
                  <td className="py-2 pr-3">{rec.projectedPostTransferStock}</td>
                  <td className="py-2 pr-3">{rec.reorderPointUnits}</td>
                  <td className="py-2 pr-3 font-bold text-emerald-700 dark:text-emerald-400">{rec.recommendedOrderUnits} units</td>
                  <td className="py-2 pr-3">{rec.orderByDays}d (LT {rec.leadTimeDays}d)</td>
                  <td className="py-2 pr-3">{formatInr(rec.estimatedOrderCostUsd)}</td>
                  <td className="py-2"><StatusBadge level={rec.urgency} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
});
