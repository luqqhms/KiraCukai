import { useState } from 'react';
import type { TranslationDict } from '../data/i18n';
import type {
  FilingStatus,
  FilingStep,
  Language,
  TaxComputationResult,
} from '../types/tax';
import { buildGroundedExplanation, fmtRM } from '../utils/taxEngine';

interface LiveEstimatePanelProps {
  comp: TaxComputationResult;
  lang: Language;
  t: TranslationDict;
  step: FilingStep;
  status: FilingStatus;
  onPrimaryAction: () => void;
}

export function LiveEstimatePanel({
  comp,
  lang,
  t,
  step,
  status,
  onPrimaryAction,
}: LiveEstimatePanelProps) {
  const [bandsOpen, setBandsOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const isRefund = comp.balanceSen < 0;
  const isZero = comp.balanceSen === 0;

  const balanceLabel = isRefund
    ? t.estRefund
    : isZero
      ? t.estBalanced
      : t.estPayable;
  const balanceSub = isRefund
    ? t.estRefundSub
    : isZero
      ? t.estBalancedSub
      : t.estPayableSub;

  const ctaLabel = (() => {
    if (step === 1) return lang === 'ms' ? 'Teruskan ke Pendapatan' : 'Continue to Income';
    if (step === 2) return lang === 'ms' ? 'Teruskan ke Pelepasan' : 'Continue to Reliefs';
    if (step === 3) return t.continueBtn;
    if (step === 4) return lang === 'ms' ? 'Teruskan ke Hantar' : 'Proceed to Submit';
    return status === 'SUBMITTED (SANDBOX)'
      ? lang === 'ms'
        ? 'Cetak Resit Kotak Pasir'
        : 'Print Sandbox Receipt'
      : lang === 'ms'
        ? 'Kembali ke Semakan'
        : 'Back to Review';
  })();

  const groundedSummary = buildGroundedExplanation(comp, lang);

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-gutter-lg flex flex-col gap-gutter-md">
      <article className="rounded-lg bg-light-surface-container-lowest/90 backdrop-blur-xl border border-light-outline-variant/70 shadow-lg p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-start justify-between gap-gutter-sm">
          <div>
            <p className="font-label text-label-md text-light-on-surface-variant">
              {t.estHeader}
            </p>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {t.estTitle}
            </h2>
          </div>
          <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant">
            {status === 'SUBMITTED (SANDBOX)' ? 'FINALIZED' : t.estBadge}
          </span>
        </header>

        {/* Hero Balance */}
        <div
          className={`rounded p-gutter-md flex flex-col gap-gutter-xs border ${
            isRefund || isZero
              ? 'bg-light-secondary-container/45 border-light-secondary/20'
              : 'bg-light-tertiary-container/15 border-warning/30'
          }`}
        >
          <span
            className={`font-label text-label-md ${
              isRefund || isZero ? 'text-light-on-secondary-container' : 'text-warning'
            }`}
          >
            {balanceLabel}
          </span>
          <p
            className={`font-mono text-display-lg-mobile lg:text-display-lg tabular-nums ${
              isRefund || isZero ? 'text-light-secondary' : 'text-warning'
            }`}
          >
            {fmtRM(comp.balanceSen)}
          </p>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {balanceSub}
          </span>
        </div>

        {/* Deterministic Trace */}
        <dl className="flex flex-col gap-gutter-sm text-body-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <dt className="text-light-on-surface-variant">{t.aggIncome}</dt>
            <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {fmtRM(comp.incomeSen)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-gutter-sm">
            <dt className="text-light-on-surface-variant">{t.totReliefs}</dt>
            <dd className="font-mono text-mono-md text-light-secondary tabular-nums">
              −{fmtRM(comp.totalReliefsSen)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/40">
            <dt className="font-label text-label-lg text-light-on-surface">
              {t.chargeableInc}
            </dt>
            <dd className="font-mono text-mono-md text-light-primary tabular-nums">
              {fmtRM(comp.chargeableIncomeSen)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-gutter-sm">
            <dt className="text-light-on-surface-variant">{t.scaleTax}</dt>
            <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {fmtRM(comp.scaleTaxSen)}
            </dd>
          </div>
          {comp.rebateSen > 0 && (
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="text-light-on-surface-variant">{t.rebateLabel}</dt>
              <dd className="font-mono text-mono-md text-light-secondary tabular-nums">
                −{fmtRM(comp.rebateSen)}
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-gutter-sm">
            <dt className="text-light-on-surface-variant">{t.pcbPaid}</dt>
            <dd className="font-mono text-mono-md text-light-secondary tabular-nums">
              −{fmtRM(comp.pcbSen)}
            </dd>
          </div>
        </dl>

        {/* "Why this number?" Band Drill-down */}
        <div className="pt-gutter-sm border-t border-light-outline-variant/40">
          <button
            type="button"
            onClick={() => setBandsOpen((v) => !v)}
            aria-expanded={bandsOpen}
            className="w-full flex items-center justify-between py-gutter-xs text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <span className="font-label text-label-lg flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                help_outline
              </span>
              {t.whyNumber}
            </span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {bandsOpen ? 'expand_less' : 'expand_more'}
            </span>
          </button>
          {bandsOpen && (
            <div className="pt-gutter-sm flex flex-col gap-gutter-xs">
              <table className="w-full text-left font-mono text-mono-sm tabular-nums">
                <thead className="text-light-on-surface-variant border-b border-light-outline-variant/40">
                  <tr>
                    <th className="py-1">Band (RM)</th>
                    <th className="py-1 text-right">Rate</th>
                    <th className="py-1 text-right">Tax (RM)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/20 text-light-on-surface">
                  {comp.bands.map((b) => (
                    <tr key={b.label}>
                      <td className="py-1">{b.label}</td>
                      <td className="py-1 text-right">{b.rateBp / 100}%</td>
                      <td className="py-1 text-right">{(b.taxSen / 100).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* AI Explainer Trigger & Grounded Output */}
        <div className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={() => setAiOpen((v) => !v)}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-secondary text-light-on-secondary shadow-sm hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2 transition duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-label text-label-lg">{t.explainBtn}</span>
          </button>

          {aiOpen && (
            <div className="rounded bg-light-surface-container-low p-gutter-md border border-light-outline-variant/60 flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-secondary">
                  {t.aiSummaryTitle}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.aiGrounded}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface text-pretty">
                {groundedSummary}
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant italic">
                {t.aiDisclaimer}
              </p>
            </div>
          )}
        </div>

        {/* Primary Next Step */}
        <button
          type="button"
          onClick={onPrimaryAction}
          className="no-print w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.99] transition duration-state-change"
        >
          <span className="font-label text-label-lg">{ctaLabel}</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {step === 5 && status === 'SUBMITTED (SANDBOX)' ? 'print' : 'arrow_forward'}
          </span>
        </button>
      </article>
    </aside>
  );
}
