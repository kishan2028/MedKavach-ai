// ============================================================
// src/hooks/useAiInsights.ts
// Hook managing server-side AI decision intelligence queries
// ============================================================

import { useCallback, useState } from 'react';
import { buildTelemetrySummary, fetchAiDecisionBrief, type SupplyTelemetryItem } from '@/services/apiService';
import type {
  AiDecisionExplanation,
  ExpiryRiskAssessment,
  LanguageCode,
  StockoutPrediction,
} from '@/types';

function buildLocalFallbackBrief(items: SupplyTelemetryItem[]): AiDecisionExplanation {
  const critical = items.filter((i) => i.daysUntilStockout <= 7).sort((a, b) => a.daysUntilStockout - b.daysUntilStockout);
  const expiring = items.filter((i) => i.atRiskWastageUnits > 0).sort((a, b) => b.atRiskWastageUnits - a.atRiskWastageUnits);
  const topCritical = critical[0];
  const topExpiring = expiring[0];

  const summary = topCritical
    ? `Critical shortage on ${topCritical.medicineId} at ${topCritical.facilityId} (${topCritical.daysUntilStockout}d left, ${topCritical.currentStock} units).`
    : 'Network inventory is currently stable across monitored facilities.';

  const whyShortageOccurs = [
    ...critical.slice(0, 2).map((c) => `${c.facilityId} ${c.medicineId} has ${c.daysUntilStockout} days of stockout runway remaining.`),
    ...(topExpiring ? [`${topExpiring.facilityId} holds ${topExpiring.atRiskWastageUnits} at-risk expiring units of ${topExpiring.medicineId}.`] : []),
  ];

  const affectedFacilities = Array.from(new Set([...critical, ...expiring].map((i) => i.facilityId)));

  const recommendedActions = [
    ...(topCritical && topExpiring && topCritical.medicineId === topExpiring.medicineId
      ? [`Authorize FEFO transfer of ${topCritical.medicineId} from ${topExpiring.facilityId} to ${topCritical.facilityId}.`]
      : ['Review Smart Redistribution proposals and authorize FEFO transfers for critical items.']),
    'Confirm Procurement Plan order quantities after accounting for inbound transfers.',
  ];

  return {
    summary,
    whyShortageOccurs: whyShortageOccurs.length > 0 ? whyShortageOccurs : ['No acute stockout or expiry imbalances detected.'],
    affectedFacilities,
    recommendedActions,
    generatedBy: 'heuristic',
    cached: false,
    latencyMs: 1,
  };
}

export function useAiInsights(
  language: LanguageCode,
  predictions: StockoutPrediction[],
  expiryRisks: ExpiryRiskAssessment[],
) {
  const [insight, setInsight] = useState<AiDecisionExplanation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateInsight = useCallback(
    async (question: string) => {
      setIsLoading(true);
      setError(null);
      const items = buildTelemetrySummary(predictions, expiryRisks);
      try {
        const result = await fetchAiDecisionBrief(language, question, items);
        setInsight(result);
      } catch {
        setInsight(buildLocalFallbackBrief(items));
      } finally {
        setIsLoading(false);
      }
    },
    [language, predictions, expiryRisks],
  );

  return { insight, isLoading, error, generateInsight };
}
