// ============================================================
// src/components/shared/StatusBadge.tsx
// Color-independent risk indicator badge (icon + text + semantic hue)
// ============================================================

import { memo } from 'react';
import { RiskLevel } from '@/types';

const BADGE_CONFIG: Record<RiskLevel, { classes: string; icon: string }> = {
  [RiskLevel.Critical]: { classes: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/60 dark:text-red-300 dark:border-red-500/50', icon: '🚨' },
  [RiskLevel.Warning]: { classes: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/50 dark:text-amber-300 dark:border-amber-500/40', icon: '⚠️' },
  [RiskLevel.Watch]: { classes: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-900/50 dark:text-sky-300 dark:border-sky-500/40', icon: '👁️' },
  [RiskLevel.Healthy]: { classes: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-500/40', icon: '🟢' },
};

export const StatusBadge = memo(function StatusBadge({ level }: { level: RiskLevel }) {
  const cfg = BADGE_CONFIG[level];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full border ${cfg.classes}`}>
      <span aria-hidden="true">{cfg.icon}</span>
      <span>{level}</span>
    </span>
  );
});
