import type { TranslationDict } from '../../data/i18n';
import type {
  FilingStatus,
  IncomeValues,
  Language,
  SidebarRoute,
  TaxComputationResult,
  TaxpayerProfile,
} from '../../types/tax';
import { fmtRM, toSen } from '../../utils/taxEngine';
import { LiveEstimatePanel } from '../LiveEstimatePanel';

interface IncomeViewProps {
  profile: TaxpayerProfile;
  income: IncomeValues;
  comp: TaxComputationResult;
  status: FilingStatus;
  lang: Language;
  t: TranslationDict;
  saveFeedback: string | null;
  onSaveDraft: () => void;
  onChangeIncome: (patch: Partial<IncomeValues>) => void;
  onApplyEaPrefill: () => void;
  onNavigateRoute: (route: SidebarRoute) => void;
}

export function IncomeView({
  profile,
  income,
  comp,
  status,
  lang,
  t,
  saveFeedback,
  onSaveDraft,
  onChangeIncome,
  onApplyEaPrefill,
  onNavigateRoute,
}: IncomeViewProps) {
  const isMs = lang === 'ms';
  const readOnly = status === 'SUBMITTED (SANDBOX)';

  const handleNum = (
    field: 'employmentRM' | 'bonusAllowanceRM' | 'otherIncomeRM' | 'pcbPaidRM',
    value: string
  ) => {
    const parsed = parseFloat(value);
    onChangeIncome({ [field]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 });
  };

  const employmentSharePct =
    comp.incomeSen > 0 ? Math.min(100, (comp.employmentTotalSen / comp.incomeSen) * 100) : 0;
  const monthlyPcbSen = Math.round(comp.pcbSen / 12);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {isMs ? 'Pendapatan Berkanun & Kredit PCB YA 2025' : 'YA 2025 Statutory Income & PCB'}
            </h1>
            <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              {profile.residencyStatus === 'Resident'
                ? 'Form BE · Resident'
                : 'Form M · Non-Resident'}
            </span>
            <span
              role="status"
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full ${
                readOnly
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'bg-light-surface-variant text-light-on-surface-variant'
              }`}
            >
              <span className="font-label text-label-md">{status}</span>
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {isMs
              ? 'Pendapatan penggajian Seksyen 13, pendapatan lain Seksyen 4, dan potongan cukai bulanan (PCB).'
              : 'Section 13 employment remuneration, Section 4 statutory income, and monthly PCB tax credits.'}
          </p>
        </div>

        <div className="no-print flex items-center gap-gutter-sm shrink-0">
          {saveFeedback && (
            <span className="font-label text-label-sm text-light-secondary" role="status">
              {saveFeedback}
            </span>
          )}
          <button
            type="button"
            onClick={onSaveDraft}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest/80 backdrop-blur-md text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition duration-state-change"
          >
            <span className="font-label text-label-lg">{t.saveDraft}</span>
          </button>
        </div>
      </header>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* EA Pre-fill Banner */}
          <div className="w-full rounded-md bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant/70 px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-start sm:items-center gap-gutter-md">
              <span
                className="material-symbols-outlined text-[22px] text-light-secondary shrink-0"
                aria-hidden="true"
              >
                verified
              </span>
              <div>
                <h2 className="font-body text-title-md text-light-on-surface">
                  Form EA Pre-fill · {profile.employerName} ({profile.employerCode})
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                  {income.eaPrefillApplied
                    ? `Synced: Employment ${fmtRM(toSen(120000))} · PCB ${fmtRM(toSen(6600))}`
                    : 'Custom income values active; re-apply original Form EA figures anytime.'}
                </p>
              </div>
            </div>
            {!readOnly && (
              <button
                type="button"
                onClick={onApplyEaPrefill}
                className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:bg-light-surface-container transition duration-state-change"
              >
                Re-apply EA Figures
              </button>
            )}
          </div>

          {/* Group 1: Section 13 Employment Income */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Employment Remuneration (Section 13)
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Gross salary, wages, contractual bonuses, and taxable allowances.
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {fmtRM(comp.employmentTotalSen)}
              </span>
            </header>

            <div className="rounded bg-light-surface-container-low/80 border border-light-outline-variant/50 p-gutter-sm flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  Employment Share of Aggregate Income
                </span>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  {employmentSharePct.toFixed(0)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full bg-light-primary rounded-full transition-all duration-200"
                  style={{ width: `${employmentSharePct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
                <label
                  htmlFor="incview-emp"
                  className="font-body text-title-md text-light-on-surface"
                >
                  Gross Employment Salary
                </label>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Section 13(1)(a) · Pre-filled from Form EA
                </p>
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
                  <input
                    id="incview-emp"
                    type="number"
                    min={0}
                    step={500}
                    disabled={readOnly}
                    value={income.employmentRM}
                    onChange={(e) => handleNum('employmentRM', e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
                <label
                  htmlFor="incview-bonus"
                  className="font-body text-title-md text-light-on-surface"
                >
                  Bonus &amp; Taxable Allowances
                </label>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Perquisites, commissions &amp; BIK
                </p>
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
                  <input
                    id="incview-bonus"
                    type="number"
                    min={0}
                    step={500}
                    disabled={readOnly}
                    value={income.bonusAllowanceRM}
                    onChange={(e) => handleNum('bonusAllowanceRM', e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Group 2: Section 4 Other Statutory Income */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Other Statutory Income (Section 4)
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Net rental income, royalties, or non-employment taxable gains.
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {fmtRM(comp.otherIncomeSen)}
              </span>
            </header>

            <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div>
                <label
                  htmlFor="incview-other"
                  className="font-body text-title-md text-light-on-surface block"
                >
                  Net Rental, Royalty &amp; Miscellaneous Income
                </label>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Section 4(d)–(f) · Single-tier Malaysian dividends remain tax exempt.
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
                <input
                  id="incview-other"
                  type="number"
                  min={0}
                  step={100}
                  disabled={readOnly}
                  value={income.otherIncomeRM}
                  onChange={(e) => handleNum('otherIncomeRM', e.target.value)}
                  className="w-32 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
                />
              </div>
            </div>
          </section>

          {/* Group 3: PCB Credits */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Monthly Tax Deductions (PCB / MTD)
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Tax already remitted on your behalf by {profile.employerName}.
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                {fmtRM(comp.pcbSen)}
              </span>
            </header>

            <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div>
                <label
                  htmlFor="incview-pcb"
                  className="font-body text-title-md text-light-on-surface block"
                >
                  Total PCB Paid ({profile.employerCode})
                </label>
                <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                  Average monthly deduction: {fmtRM(monthlyPcbSen)} / month
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
                <input
                  id="incview-pcb"
                  type="number"
                  min={0}
                  step={100}
                  disabled={readOnly}
                  value={income.pcbPaidRM}
                  onChange={(e) => handleNum('pcbPaidRM', e.target.value)}
                  className="w-32 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Live Estimate Panel */}
        <LiveEstimatePanel
          comp={comp}
          lang={lang}
          t={t}
          step={2}
          status={status}
          onPrimaryAction={() => onNavigateRoute('filing')}
        />
      </div>
    </div>
  );
}
