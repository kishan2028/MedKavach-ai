// ============================================================
// src/components/Redistribution/ProposalCard.tsx
// Transfer proposal card with authorization and dispatch actions
// ============================================================

import { memo } from 'react';
import { ProposalStatus, type TransferProposal } from '@/types';

interface ProposalCardProps {
  proposal: TransferProposal;
  approveLabel: string;
  declineLabel: string;
  onStatusChange: (proposalId: string, status: ProposalStatus) => void;
}

export const ProposalCard = memo(function ProposalCard({
  proposal,
  approveLabel,
  declineLabel,
  onStatusChange,
}: ProposalCardProps) {
  const isPending = proposal.status === ProposalStatus.Pending;
  const isApproved = proposal.status === ProposalStatus.Approved;

  return (
    <article
      aria-label={`Transfer proposal ${proposal.proposalId}`}
      className="bg-[var(--stadium-surface-elevated)] rounded-2xl border border-[var(--stadium-border)] p-4 flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-[var(--stadium-text-primary)]">
          {proposal.sourceFacilityId} → {proposal.targetFacilityId} · {proposal.medicineId} ({proposal.transferUnits} units)
        </h4>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-300 dark:bg-sky-900/50 dark:text-sky-300 dark:border-sky-500/40">
          Score {proposal.feasibilityScore}/100 · {proposal.status}
        </span>
      </div>

      <p className="text-xs text-[var(--stadium-text-secondary)]">{proposal.rationale}</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[var(--stadium-text-muted)]">
        <span>Target Runway: <strong className="text-emerald-700 dark:text-emerald-400">{proposal.targetDaysRemainingBefore}d → {proposal.targetDaysRemainingAfter}d</strong></span>
        <span>Batch Expiry: <strong className="text-amber-700 dark:text-amber-300">{proposal.batchId} ({proposal.batchDaysUntilExpiry}d)</strong></span>
        <span>Transit: <strong className="text-[var(--stadium-text-primary)]">{proposal.distanceKm} km / {proposal.transitHours}h</strong></span>
        <span>Wastage Saved: <strong className="text-emerald-700 dark:text-emerald-300">{proposal.wastagePreventedUnits} units</strong></span>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        {isPending && (
          <>
            <button
              type="button"
              onClick={() => onStatusChange(proposal.proposalId, ProposalStatus.Approved)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {approveLabel}
            </button>
            <button
              type="button"
              onClick={() => onStatusChange(proposal.proposalId, ProposalStatus.Declined)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--stadium-border)] text-[var(--stadium-text-primary)] hover:bg-[var(--stadium-border-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--stadium-border)]"
            >
              {declineLabel}
            </button>
          </>
        )}
        {isApproved && (
          <button
            type="button"
            onClick={() => onStatusChange(proposal.proposalId, ProposalStatus.Dispatched)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            Confirm Dispatch &amp; Update Inventory
          </button>
        )}
      </div>
    </article>
  );
});
