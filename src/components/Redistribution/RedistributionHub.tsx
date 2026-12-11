// ============================================================
// src/components/Redistribution/RedistributionHub.tsx
// Smart redistribution map/topology view and transfer proposals
// ============================================================

import { memo, useState } from 'react';
import { UI_TRANSLATIONS } from '@/lib/constants';
import { LanguageCode, ProposalStatus, type Facility, type TransferProposal } from '@/types';
import { FacilityLeafletMap } from './FacilityLeafletMap';
import { NetworkGraphSvg } from './NetworkGraphSvg';
import { ProposalCard } from './ProposalCard';

interface RedistributionHubProps {
  facilities: Facility[];
  proposals: TransferProposal[];
  language: LanguageCode;
  onUpdateStatus: (proposalId: string, status: ProposalStatus) => void;
}

export const RedistributionHub = memo(function RedistributionHub({
  facilities,
  proposals,
  language,
  onUpdateStatus,
}: RedistributionHubProps) {
  const copy = UI_TRANSLATIONS[language];
  const [viewMode, setViewMode] = useState<'map' | 'topology'>('map');

  return (
    <section aria-label="Smart Resource Redistribution" className="flex flex-col gap-5 fade-in">
      <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--stadium-text-primary)] flex items-center gap-2">
            <span aria-hidden="true">🚚</span> Smart Resource Redistribution &amp; Transfer Proposals
          </h2>
          <p className="text-xs text-[var(--stadium-text-muted)] mt-1">
            Matches surplus &amp; expiring inventory to acute deficits while checking cold-chain compatibility, transit hours, and route capacity.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[var(--stadium-border)] bg-[var(--stadium-surface)] p-1 text-xs font-semibold" role="group" aria-label="Map view mode">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            aria-pressed={viewMode === 'map'}
            className={`px-3 py-1 rounded-md transition-colors ${viewMode === 'map' ? 'bg-emerald-600 text-white' : 'text-[var(--stadium-text-secondary)] hover:text-[var(--stadium-text-primary)]'}`}
          >
            🗺️ Interactive Map
          </button>
          <button
            type="button"
            onClick={() => setViewMode('topology')}
            aria-pressed={viewMode === 'topology'}
            className={`px-3 py-1 rounded-md transition-colors ${viewMode === 'topology' ? 'bg-emerald-600 text-white' : 'text-[var(--stadium-text-secondary)] hover:text-[var(--stadium-text-primary)]'}`}
          >
            🕸️ Topology SVG
          </button>
        </div>
      </div>

      {viewMode === 'map' ? (
        <FacilityLeafletMap facilities={facilities} proposals={proposals} />
      ) : (
        <NetworkGraphSvg facilities={facilities} proposals={proposals} />
      )}

      <div className="flex flex-col gap-3">
        {proposals.length === 0 ? (
          <div className="text-center py-8 text-[var(--stadium-text-muted)] bg-[var(--stadium-surface-elevated)] rounded-2xl border border-[var(--stadium-border)]">
            <p>All monitored facilities currently maintain sufficient safety buffer stock.</p>
          </div>
        ) : (
          proposals.map((prop) => (
            <ProposalCard
              key={prop.proposalId}
              proposal={prop}
              approveLabel={copy.approveTransfer}
              declineLabel={copy.declineTransfer}
              onStatusChange={onUpdateStatus}
            />
          ))
        )}
      </div>
    </section>
  );
});
