import { memo } from 'react';
import { Activity, ArrowLeftRight, ClipboardCheck, Database, ShieldCheck } from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    icon: Database,
    title: 'Connect inventory',
    description: 'Bring together facility stock, seven-day consumption history, batch expiry dates, and supplier lead times.',
  },
  {
    icon: Activity,
    title: 'Predict risk',
    description: 'Forecast stockout runways and apply FEFO analysis to find batches likely to expire before they are used.',
  },
  {
    icon: ArrowLeftRight,
    title: 'Match and authorize',
    description: 'Match surplus to shortages while checking safety stock, cold-chain needs, transit time, and courier capacity.',
  },
  {
    icon: ClipboardCheck,
    title: 'Dispatch and replenish',
    description: 'Authorize viable transfers, update inventory after dispatch, and plan purchases net of incoming stock.',
  },
];

const FAQS = [
  {
    question: 'How are stockout predictions calculated?',
    answer: 'MedKavach AI uses an exponentially weighted consumption rate to estimate each facility’s days of stock remaining. It compares that runway with supplier lead time to classify risk as Critical, Warning, Watch, or Healthy.',
  },
  {
    question: 'Does the platform transfer medicines automatically?',
    answer: 'No. Every proposed transfer requires human authorization and a separate dispatch confirmation. Inventory is updated only after dispatch, preserving a clear review step for pharmacy and supply-chain teams.',
  },
  {
    question: 'What makes a redistribution proposal viable?',
    answer: 'The engine checks donor safety stock, cold-chain compatibility, remaining shelf life against transit time, route availability, and courier capacity before ranking a proposal.',
  },
  {
    question: 'Can I use MedKavach AI without a Gemini API key?',
    answer: 'Yes. The deterministic heuristic engine generates localized decision briefs when Gemini is not configured or unavailable, so the core analytics and workflows continue to work.',
  },
  {
    question: 'Is this connected to live hospital systems?',
    answer: 'This version uses simulated benchmark and regional-network datasets. Inventory edits are saved locally in your browser; live pharmacy ERP integration is a future roadmap item.',
  },
  {
    question: 'How is the AI connection secured?',
    answer: 'Gemini runs only on the server, so its API key is never included in the client bundle. The gateway also applies payload limits, rate limiting, CORS controls, security headers, and input validation.',
  },
];

export const PlatformGuide = memo(function PlatformGuide() {
  return (
    <div className="mt-12 flex flex-col gap-12 border-t border-[var(--stadium-border)] pt-10">
      <section id="how-it-works" aria-labelledby="how-it-works-title" className="scroll-mt-40">
        <div className="max-w-2xl mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">From inventory to action</p>
          <h2 id="how-it-works-title" className="mt-2 text-2xl font-black text-[var(--stadium-text-primary)]">How MedKavach AI works</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--stadium-text-muted)]">
            Turn fragmented pharmacy records into coordinated action before a shortage or avoidable expiry occurs.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {WORKFLOW_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.title} className="glass-card relative p-5 overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="text-xs font-mono font-bold text-[var(--stadium-text-muted)]" aria-hidden="true">0{index + 1}</span>
                </div>
                <h3 className="text-sm font-bold text-[var(--stadium-text-primary)]">{step.title}</h3>
                <p className="mt-2 text-xs leading-5 text-[var(--stadium-text-muted)]">{step.description}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="scroll-mt-40">
        <div className="grid grid-cols-1 lg:grid-cols-[0.7fr_1.3fr] gap-6 lg:gap-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-400">Answers for your team</p>
            <h2 id="faq-title" className="mt-2 text-2xl font-black text-[var(--stadium-text-primary)]">Frequently asked questions</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--stadium-text-muted)]">
              Learn how predictions, transfers, procurement, and the secure AI gateway work together.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--stadium-border)] bg-[var(--stadium-surface-elevated)] px-3 py-1.5 text-xs text-[var(--stadium-text-secondary)]">
              <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Human approval stays in control
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {FAQS.map((faq, index) => (
              <details key={faq.question} className="group glass-card overflow-hidden" open={index === 0}>
                <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-4 text-sm font-semibold text-[var(--stadium-text-primary)] hover:text-emerald-700 dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500">
                  {faq.question}
                  <span className="text-emerald-600 dark:text-emerald-400 text-xl font-normal transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="px-5 pb-5 text-xs leading-6 text-[var(--stadium-text-muted)] border-t border-[var(--stadium-border)] pt-4">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
});
