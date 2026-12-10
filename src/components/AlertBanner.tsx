// ============================================================
// src/components/AlertBanner.tsx
// Global assertive ARIA live alert dispatcher for critical risks
// ============================================================

import { memo } from 'react';
import type { SupplyAlert } from '@/types';

export const AlertBanner = memo(function AlertBanner({ alerts }: { alerts: SupplyAlert[] }) {
  if (alerts.length === 0) return null;
  const top = alerts[0];
  const isCritical = top.severity === 'critical';

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className="max-w-7xl mx-auto px-4 pt-3"
    >
      <div
        className={`rounded-xl border px-4 py-2.5 flex items-center justify-between gap-3 text-xs ${
          isCritical
            ? 'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/70 dark:border-red-500/50 dark:text-red-200'
            : 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-500/40 dark:text-amber-200'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className={isCritical ? 'animate-pulse' : ''} aria-hidden="true">
            {isCritical ? '🚨' : '⚠️'}
          </span>
          <strong className="font-bold">{top.title}:</strong>
          <span>{top.detail}</span>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--stadium-surface-elevated)] border border-[var(--stadium-border)]">
          {alerts.length} Active Alert{alerts.length > 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
});
