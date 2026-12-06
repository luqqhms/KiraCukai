import type { FilingStep, IncomeValues, TaxpayerProfile } from '../../types/tax';
import { fmtRM, toSen } from '../../utils/taxEngine';

interface IncomeStepProps {
  profile: TaxpayerProfile;
  income: IncomeValues;
  readOnly: boolean;
  onChangeIncome: (patch: Partial<IncomeValues>) => void;
  onApplyEaPrefill: () => void;
  onGoStep: (step: FilingStep) => void;
}

export function IncomeStep({
  profile,
  income,
  readOnly,
  onChangeIncome,
  onApplyEaPrefill,
  onGoStep,
}: IncomeStepProps) {
  const handleNum = (field: 'employmentRM' | 'bonusAllowanceRM' | 'otherIncomeRM' | 'pcbPaidRM', value: string) => {
    const parsed = parseFloat(value);
    onChangeIncome({ [field]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 });
  };

  const totalIncomeSen =
    toSen(income.employmentRM) + toSen(income.bonusAllowanceRM) + toSen(income.otherIncomeRM);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="rounded-md bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant/70 px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <span className="material-symbols-outlined text-[22px] text-light-secondary" aria-hidden="true">
            fact_check
          </span>
          <div>
            <p className="font-body text-title-md text-light-on-surface">
              Form EA Pre-fill · {profile.employerName} ({profile.employerCode})
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {income.eaPrefillApplied
                ? 'Statutory remuneration and monthly PCB credits synced from employer EA statement.'
                : 'Custom values entered; you can re-apply original EA figures anytime.'}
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

      <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Step 2 · Statutory Income &amp; PCB Credits
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Adjust employment remuneration, taxable allowances, or monthly tax deductions (PCB).
            </p>
          </div>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {fmtRM(totalIncomeSen)}
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
            <label htmlFor="inc-emp" className="font-body text-title-md text-light-on-surface">
              Gross Employment Salary (Form EA)
            </label>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              Section 13(1)(a) · Base salary &amp; fixed wages
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="inc-emp"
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
            <label htmlFor="inc-bonus" className="font-body text-title-md text-light-on-surface">
              Bonus &amp; Taxable Allowances
            </label>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              Performance bonus, perquisites &amp; BIK
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="inc-bonus"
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

          <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
            <label htmlFor="inc-other" className="font-body text-title-md text-light-on-surface">
              Rental, Royalty &amp; Other Statutory Income
            </label>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              Section 4(d)–(f) · Net taxable non-employment income
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="inc-other"
                type="number"
                min={0}
                step={100}
                disabled={readOnly}
                value={income.otherIncomeRM}
                onChange={(e) => handleNum('otherIncomeRM', e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>

          <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
            <label htmlFor="inc-pcb" className="font-body text-title-md text-light-on-surface">
              Monthly Tax Deductions (PCB / MTD)
            </label>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              Pre-filled tax credits remitted by {profile.employerCode}
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="inc-pcb"
                type="number"
                min={0}
                step={100}
                disabled={readOnly}
                value={income.pcbPaidRM}
                onChange={(e) => handleNum('pcbPaidRM', e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-gutter-sm">
          <button
            type="button"
            onClick={() => onGoStep(1)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back: Profile</span>
          </button>
          <button
            type="button"
            onClick={() => onGoStep(3)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition duration-state-change"
          >
            <span>Next: Reliefs</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
