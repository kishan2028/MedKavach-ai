// ============================================================
// src/context/batchSync.ts
// Pure FEFO batch synchronization helpers for transfers & edits
// ============================================================

import type { InventoryRecord, MedicineBatch } from '@/types';

export function deductBatchesFefo(
  batches: MedicineBatch[],
  units: number,
): { remaining: MedicineBatch[]; deducted: Array<{ daysUntilExpiry: number; quantity: number }> } {
  const sorted = [...batches].sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
  let toDeduct = Math.max(0, units);
  const remaining: MedicineBatch[] = [];
  const deducted: Array<{ daysUntilExpiry: number; quantity: number }> = [];

  for (const batch of sorted) {
    if (toDeduct <= 0) {
      remaining.push(batch);
      continue;
    }
    const taken = Math.min(batch.quantity, toDeduct);
    if (taken > 0) {
      deducted.push({ daysUntilExpiry: batch.daysUntilExpiry, quantity: taken });
      toDeduct -= taken;
    }
    const left = batch.quantity - taken;
    if (left > 0) {
      remaining.push({ ...batch, quantity: left });
    }
  }
  return { remaining, deducted };
}

export function syncBatchesToStock(batches: MedicineBatch[], targetStock: number): MedicineBatch[] {
  const currentTotal = batches.reduce((sum, b) => sum + b.quantity, 0);
  const delta = targetStock - currentTotal;
  if (delta === 0) return batches;
  if (delta < 0) {
    return deductBatchesFefo(batches, -delta).remaining;
  }
  if (batches.length === 0) {
    return [{ batchId: 'ADJ-01', quantity: delta, daysUntilExpiry: 45 }];
  }
  let latestIdx = 0;
  for (let i = 1; i < batches.length; i += 1) {
    if (batches[i].daysUntilExpiry > batches[latestIdx].daysUntilExpiry) {
      latestIdx = i;
    }
  }
  return batches.map((b, idx) => (idx === latestIdx ? { ...b, quantity: b.quantity + delta } : b));
}

export function applyApprovedTransfer(
  records: InventoryRecord[],
  sourceId: string,
  targetId: string,
  medicineId: string,
  units: number,
): InventoryRecord[] {
  const sourceRec = records.find((r) => r.facilityId === sourceId && r.medicineId === medicineId);
  const { remaining: sourceRemaining, deducted } = deductBatchesFefo(sourceRec?.batches ?? [], units);
  const transferredExpiry = deducted[0]?.daysUntilExpiry ?? 18;

  return records.map((rec) => {
    if (rec.medicineId !== medicineId) return rec;
    if (rec.facilityId === sourceId) {
      return {
        ...rec,
        currentStock: Math.max(0, rec.currentStock - units),
        batches: sourceRemaining,
      };
    }
    if (rec.facilityId === targetId) {
      const incomingBatches: MedicineBatch[] =
        deducted.length > 0
          ? deducted.map((d, idx) => ({
              batchId: deducted.length === 1 ? `XFER-${sourceId}` : `XFER-${sourceId}-${idx + 1}`,
              quantity: d.quantity,
              daysUntilExpiry: d.daysUntilExpiry,
            }))
          : [{ batchId: `XFER-${sourceId}`, quantity: units, daysUntilExpiry: transferredExpiry }];
      return {
        ...rec,
        currentStock: rec.currentStock + units,
        batches: [...rec.batches, ...incomingBatches],
      };
    }
    return rec;
  });
}
