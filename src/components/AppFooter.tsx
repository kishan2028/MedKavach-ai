// ============================================================
// src/components/AppFooter.tsx
// Semantic footer with compliance and telemetry metadata
// ============================================================

import { memo } from 'react';

export const AppFooter = memo(function AppFooter() {
  return (
    <footer aria-label="Application footer" className="border-t border-[var(--stadium-border)] mt-8 py-5 px-4 text-xs text-[var(--stadium-text-muted)]">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <p>
          <strong className="text-[var(--stadium-text-primary)]">MedKavach AI</strong> — Proactive Medicine Supply Intelligence &amp; Redistribution Platform
        </p>
        <nav aria-label="Platform information" className="flex items-center gap-3">
          <a href="#how-it-works" className="text-[var(--stadium-text-secondary)] hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">How it works</a>
          <a href="#faq" className="text-[var(--stadium-text-secondary)] hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">FAQ</a>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <span>WCAG 2.2 AA Accessible</span>
          <span aria-hidden="true">•</span>
          <span>Server-Side Zero-Trust AI</span>
          <span aria-hidden="true">•</span>
          <span>Simulated Supply Telemetry</span>
        </div>
      </div>
    </footer>
  );
});
