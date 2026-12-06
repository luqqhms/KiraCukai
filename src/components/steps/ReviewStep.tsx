import type { FilingStep, TaxComputationResult, TaxpayerProfile } from '../../types/tax';
import { fmtRM } from '../../utils/taxEngine';

interface ReviewStepProps {
  profile: TaxpayerProfile;
  comp: TaxComputationResult;
  onGoStep: (step: FilingStep) => void;
}

export function ReviewStep({ profile, comp, onGoStep }: ReviewStepProps) {
  const reliefLines = [
    { label: 'Individual & Dependent Relatives (SELF)', claimed: comp.selfAllowedSen, allowed: comp.selfAllowedSen, note: 'Automatic' },
    { label: 'Spouse (No Income) · SPOUSE', claimed: comp.spouseClaimSen, allowed: comp.spouseAllowedSen, note: 'Cap RM 4,000.00' },
    { label: `Unmarried Child Under 18 (${comp.childQty}x) · CHILD_U18`, claimed: comp.childAllowedSen, allowed: comp.childAllowedSen, note: 'RM 2,000.00 / child' },
    { label: 'EPF Contributions · EPF', claimed: comp.epfClaimSen, allowed: comp.epfAllowedSen, note: 'Per-item cap RM 4,000.00' },
    { label: 'Life Insurance / Takaful · LIFE_INS', claimed: comp.lifeClaimSen, allowed: comp.lifeAllowedSen, note: 'Group cap EPF_LIFE RM 7,000.00' },
    { label: 'Education & Medical Insurance · EDU_MED_INS', claimed: comp.eduMedClaimSen, allowed: comp.eduMedAllowedSen, note: 'Cap RM 4,000.00' },
    { label: 'SOCSO / PERKESO & EIS · SOCSO_EIS', claimed: comp.socsoClaimSen, allowed: comp.socsoAllowedSen, note: 'Cap RM 350.00' },
    { label: 'Lifestyle · LIFESTYLE', claimed: comp.lifestyleClaimSen, allowed: comp.lifestyleAllowedSen, note: 'Cap RM 2,500.00' },
    { label: 'Sports Equipment · LIFESTYLE_SPORTS', claimed: comp.sportsClaimSen, allowed: comp.sportsAllowedSen, note: 'Cap RM 1,000.00' },
    { label: 'Parent Medical · PARENT_MEDICAL', claimed: comp.parentClaimSen, allowed: comp.parentAllowedSen, note: 'Cap RM 8,000.00' },
    { label: 'Net SSPN Savings · SSPN', claimed: comp.sspnClaimSen, allowed: comp.sspnAllowedSen, note: 'Cap RM 8,000.00' },
  ];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Step 4 · Complete Form BE Review
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Verify income, capped reliefs, and progressive tax band calculations before final submission.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:bg-light-surface-container transition duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              print
            </span>
            <span>Print Summary</span>
          </button>
        </header>

        {/* Income Summary */}
        <div className="rounded bg-light-surface-container-low/70 p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-body text-title-md text-light-on-surface">
              A. Statutory &amp; Aggregate Income ({profile.tin})
            </h3>
            <button
              type="button"
              onClick={() => onGoStep(2)}
              className="no-print font-label text-label-md text-light-primary hover:underline"
            >
              Edit Income
            </button>
          </div>
          <div className="flex justify-between font-body text-body-md">
            <span className="text-light-on-surface-variant">Employment &amp; Allowances ({profile.employerCode})</span>
            <span className="font-mono tabular-nums">{fmtRM(comp.employmentTotalSen)}</span>
          </div>
          <div className="flex justify-between font-body text-body-md">
            <span className="text-light-on-surface-variant">Other Statutory Income</span>
            <span className="font-mono tabular-nums">{fmtRM(comp.otherIncomeSen)}</span>
          </div>
          <div className="flex justify-between font-label text-label-lg pt-gutter-xs border-t border-light-outline-variant/40">
            <span>Aggregate Income</span>
            <span className="font-mono tabular-nums text-light-primary">{fmtRM(comp.incomeSen)}</span>
          </div>
        </div>

        {/* Reliefs Table */}
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-body text-title-md text-light-on-surface">
              B. Itemised Reliefs &amp; Statutory Caps Applied
            </h3>
            <button
              type="button"
              onClick={() => onGoStep(3)}
              className="no-print font-label text-label-md text-light-primary hover:underline"
            >
              Edit Reliefs
            </button>
          </div>
          <div className="overflow-x-auto rounded border border-light-outline-variant/50">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
                <tr>
                  <th className="px-gutter-md py-gutter-sm">Relief Item</th>
                  <th className="px-gutter-md py-gutter-sm text-right">Claimed</th>
                  <th className="px-gutter-md py-gutter-sm text-right">Allowed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/30 font-body text-body-md">
                {reliefLines.map((row) => {
                  const wasCapped = row.claimed > row.allowed;
                  return (
                    <tr key={row.label} className="hover:bg-light-surface-container-low/40">
                      <td className="px-gutter-md py-gutter-sm">
                        <p className="text-light-on-surface">{row.label}</p>
                        <p className="font-label text-label-sm text-light-on-surface-variant">
                          {row.note}
                          {wasCapped ? ' · Capped automatically' : ''}
                        </p>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                        {fmtRM(row.claimed)}
                      </td>
                      <td
                        className={`px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums ${
                          wasCapped ? 'text-warning' : 'text-light-on-surface'
                        }`}
                      >
                        {fmtRM(row.allowed)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-light-surface-container-low/70 font-label text-label-lg border-t border-light-outline-variant/50">
                <tr>
                  <td className="px-gutter-md py-gutter-sm" colSpan={2}>
                    Total Allowed Reliefs
                  </td>
                  <td className="px-gutter-md py-gutter-sm text-right font-mono tabular-nums text-light-secondary">
                    {fmtRM(comp.totalReliefsSen)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="no-print flex items-center justify-between pt-gutter-sm">
          <button
            type="button"
            onClick={() => onGoStep(3)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back: Reliefs</span>
          </button>
          <button
            type="button"
            onClick={() => onGoStep(5)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition duration-state-change"
          >
            <span>Proceed to Submit</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
