// ============================================================
// src/components/Redistribution/FacilityLeafletMap.tsx
// Interactive Leaflet geographic map with light/dark tiles & .sr-only twin
// ============================================================

import { memo, useEffect, useRef, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { ProposalStatus, type Facility, type TransferProposal } from '@/types';
import { NetworkGraphSvg } from './NetworkGraphSvg';

interface LeafletMapInstance {
  fitBounds: (bounds: [number, number][], options?: { padding?: [number, number] }) => void;
  remove: () => void;
}

interface LeafletLayer {
  addTo: (target: LeafletMapInstance | LeafletLayerGroup) => LeafletLayer;
  bindPopup: (html: string) => LeafletLayer;
  bindTooltip: (text: string, options?: { sticky?: boolean; direction?: string }) => LeafletLayer;
  setUrl?: (url: string) => void;
}

interface LeafletLayerGroup {
  addTo: (map: LeafletMapInstance) => LeafletLayerGroup;
  clearLayers: () => void;
}

interface LeafletGlobal {
  map: (el: HTMLElement, options?: { zoomControl?: boolean; attributionControl?: boolean }) => LeafletMapInstance;
  tileLayer: (url: string, options?: { attribution?: string; maxZoom?: number }) => LeafletLayer;
  layerGroup: () => LeafletLayerGroup;
  circleMarker: (latlng: [number, number], options?: Record<string, unknown>) => LeafletLayer;
  polyline: (latlngs: [number, number][], options?: Record<string, unknown>) => LeafletLayer;
}

declare global {
  interface Window {
    L?: LeafletGlobal;
  }
}

interface FacilityLeafletMapProps {
  facilities: Facility[];
  proposals: TransferProposal[];
}

function getFacilityCoords(f: Facility): [number, number] {
  if (typeof f.lat === 'number' && typeof f.lng === 'number') {
    return [f.lat, f.lng];
  }
  return [28.6 + (120 - f.y) * 0.0015, 77.2 + (f.x - 240) * 0.0015];
}

export const FacilityLeafletMap = memo(function FacilityLeafletMap({
  facilities,
  proposals,
}: FacilityLeafletMapProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const tileRef = useRef<LeafletLayer | null>(null);
  const layerGroupRef = useRef<LeafletLayerGroup | null>(null);
  const [leafletReady, setLeafletReady] = useState<boolean>(() => typeof window !== 'undefined' && Boolean(window.L));

  useEffect(() => {
    if (leafletReady) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (window.L) {
        setLeafletReady(true);
        window.clearInterval(timer);
      } else if (attempts >= 20) {
        window.clearInterval(timer);
      }
    }, 150);
    return () => window.clearInterval(timer);
  }, [leafletReady]);

  useEffect(() => {
    const L = window.L;
    const container = containerRef.current;
    if (!leafletReady || !L || !container) return;

    const map = L.map(container, { zoomControl: true, attributionControl: true });
    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
      layerGroupRef.current = null;
    };
  }, [leafletReady]);

  useEffect(() => {
    const L = window.L;
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!leafletReady || !L || !map || !group) return;

    const tileUrl =
      theme === 'dark'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

    if (!tileRef.current) {
      tileRef.current = L.tileLayer(tileUrl, {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 18,
      }).addTo(map);
    } else {
      tileRef.current.setUrl?.(tileUrl);
    }

    group.clearLayers();
    const facMap = new Map(facilities.map((f) => [f.id, f]));
    const pairGroups = new Map<string, TransferProposal[]>();
    for (const p of proposals) {
      const key = [p.sourceFacilityId, p.targetFacilityId].sort().join('--');
      const arr = pairGroups.get(key) ?? [];
      arr.push(p);
      pairGroups.set(key, arr);
    }

    for (const p of proposals) {
      const src = facMap.get(p.sourceFacilityId);
      const dst = facMap.get(p.targetFacilityId);
      if (!src || !dst) continue;

      const [lat1, lng1] = getFacilityCoords(src);
      const [lat2, lng2] = getFacilityCoords(dst);
      const key = [p.sourceFacilityId, p.targetFacilityId].sort().join('--');
      const siblings = pairGroups.get(key) ?? [p];
      const slot = siblings.indexOf(p) - (siblings.length - 1) / 2;
      const midLat = (lat1 + lat2) / 2 + slot * 0.018;
      const midLng = (lng1 + lng2) / 2 - slot * 0.018;

      const color =
        p.status === ProposalStatus.Declined
          ? '#64748b'
          : p.status === ProposalStatus.Dispatched
            ? '#0ea5e9'
            : '#10b981';

      L.polyline(
        [
          [lat1, lng1],
          [midLat, midLng],
          [lat2, lng2],
        ],
        {
          color,
          weight: 3.5,
          opacity: 0.9,
          dashArray: p.status === ProposalStatus.Pending ? '7, 6' : undefined,
        },
      )
        .bindTooltip(`${p.sourceFacilityId} → ${p.targetFacilityId}: ${p.transferUnits}u (${p.medicineId}) · ${p.status}`, {
          sticky: true,
        })
        .bindPopup(
          `<strong>${p.sourceFacilityId} → ${p.targetFacilityId}</strong><br/>${p.transferUnits} units (${p.medicineId})<br/>${p.distanceKm} km · ${p.transitHours}h<br/>Status: <b>${p.status}</b>`,
        )
        .addTo(group);
    }

    const bounds: [number, number][] = [];
    for (const f of facilities) {
      const coords = getFacilityCoords(f);
      bounds.push(coords);
      L.circleMarker(coords, {
        radius: 10,
        color: f.hasColdChain ? '#0284c7' : '#d97706',
        weight: 3,
        fillColor: theme === 'dark' ? '#0f172a' : '#ffffff',
        fillOpacity: 1,
      })
        .bindTooltip(`${f.shortCode} (${f.region})`, { direction: 'top' })
        .bindPopup(
          `<strong>${f.name}</strong><br/>Code: ${f.shortCode}<br/>Region: ${f.region}<br/>${f.hasColdChain ? '❄️ Cold-Chain Ready' : '📦 Ambient Storage Only'}`,
        )
        .addTo(group);
    }

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [leafletReady, facilities, proposals, theme]);

  if (!leafletReady) {
    return <NetworkGraphSvg facilities={facilities} proposals={proposals} />;
  }

  return (
    <div className="bg-[var(--stadium-surface-elevated)] rounded-2xl border border-[var(--stadium-border)] p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[var(--stadium-text-primary)] flex items-center gap-2">
          <span aria-hidden="true">🗺️</span> Regional Redistribution Map (Leaflet)
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--stadium-text-secondary)]">
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" /> Cold-Chain Facility</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Ambient Only</span>
          <span className="inline-flex items-center gap-1"><span className="w-4 h-0.5 bg-emerald-500 inline-block" /> Active Route</span>
        </div>
      </div>

      <ul className="sr-only" aria-label="Facility geographic redistribution map description">
        {proposals.map((p) => (
          <li key={p.proposalId}>
            Transfer {p.transferUnits} units of {p.medicineId} from {p.sourceFacilityId} to {p.targetFacilityId} ({p.distanceKm} km, {p.transitHours} hours), status {p.status}.
          </li>
        ))}
      </ul>

      <div
        ref={containerRef}
        className="w-full h-[300px] rounded-xl overflow-hidden border border-[var(--stadium-border)] z-0"
        aria-label="Interactive regional hospital redistribution map"
      />
    </div>
  );
});
