import type { TranslationDict } from '../../data/i18n';
import type {
  FilingStatus,
  Language,
  SidebarRoute,
  TaxComputationResult,
  TaxpayerProfile,
} from '../../types/tax';
import { fmtRM } from '../../utils/taxEngine';
import { LiveEstimatePanel } from '../LiveEstimatePanel';

interface ReviewViewProps {
  profile: TaxpayerProfile;
  comp: TaxComputationResult;
  status: FilingStatus;
  lang: Language;
  t: TranslationDict;
  saveFeedback: string | null;
  onSaveDraft: () => void;
  onNavigateRoute: (route: SidebarRoute) => void;
}

export function ReviewView({
  profile,
  comp,
  status,
  lang,
  t,
  saveFeedback,
  onSaveDraft,
  onNavigateRoute,
}: ReviewViewProps) {
  const isMs = lang === 'ms';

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
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {isMs ? 'Semakan Lengkap Borang BE YA 2025' : 'YA 2025 Form BE Computation Review'}
            </h1>
            <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              {profile.residencyStatus === 'Resident'
                ? 'Form BE · Resident'
                : 'Form M · Non-Resident'}
            </span>
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant"
            >
              <span className="font-label text-label-md">{status}</span>
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {isMs
              ? 'Semak semula pendapatan agregat, had pelepasan berkanun, dan pecahan jalur cukai sebelum pengesahan akhir.'
              : 'Audit your taxpayer particulars, aggregate income, statutory relief caps, and progressive scale bands prior to submission.'}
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
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest/80 text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              print
            </span>
            <span className="font-label text-label-lg">Print</span>
          </button>
          <button
            type="button"
            onClick={onSaveDraft}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest/80 text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition duration-state-change"
          >
            <span className="font-label text-label-lg">{t.saveDraft}</span>
          </button>
        </div>
      </header>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* A. Taxpayer Particulars */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                A. Taxpayer &amp; Residency Particulars
              </h2>
              <button
                type="button"
                onClick={() => onNavigateRoute('profile')}
                className="no-print font-label text-label-md text-light-primary hover:underline"
              >
                Edit Profile
              </button>
            </header>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md font-body text-body-md">
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Full Name</dt>
                <dd className="text-light-on-surface">{profile.fullName}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">TIN / NRIC</dt>
                <dd className="font-mono text-mono-md text-light-on-surface">
                  {profile.tin} · {profile.nricMasked}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Residency</dt>
                <dd className="text-light-on-surface">
                  {profile.residencyStatus} ({profile.residencyDays} days · {profile.residencyRule})
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Marital / Assessment
                </dt>
                <dd className="text-light-on-surface">{profile.maritalStatus}</dd>
              </div>
            </dl>
          </section>

          {/* B. Income Summary */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                B. Statutory &amp; Aggregate Income
              </h2>
              <button
                type="button"
                onClick={() => onNavigateRoute('income')}
                className="no-print font-label text-label-md text-light-primary hover:underline"
              >
                Edit Income
              </button>
            </header>

            <dl className="flex flex-col gap-gutter-sm font-body text-body-md">
              <div className="flex justify-between">
                <dt className="text-light-on-surface-variant">
                  Employment &amp; Allowances ({profile.employerCode})
                </dt>
                <dd className="font-mono tabular-nums">{fmtRM(comp.employmentTotalSen)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-light-on-surface-variant">Other Statutory Income</dt>
                <dd className="font-mono tabular-nums">{fmtRM(comp.otherIncomeSen)}</dd>
              </div>
              <div className="flex justify-between pt-gutter-xs border-t border-light-outline-variant/40 font-label text-label-lg">
                <dt>Aggregate Income</dt>
                <dd className="font-mono tabular-nums text-light-primary">
                  {fmtRM(comp.incomeSen)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-light-on-surface-variant">PCB Credits Paid</dt>
                <dd className="font-mono tabular-nums text-light-secondary">
                  −{fmtRM(comp.pcbSen)}
                </dd>
              </div>
            </dl>
          </section>

          {/* C. Itemised Reliefs */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                C. Itemised Reliefs &amp; Statutory Caps
              </h2>
              <button
                type="button"
                onClick={() => onNavigateRoute('filing')}
                className="no-print font-label text-label-md text-light-primary hover:underline"
              >
                Edit Reliefs
              </button>
            </header>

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
          </section>

          {/* D. Progressive Scale Band Trace */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                D. YA 2025 Progressive Tax Band Trace
              </h2>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                CI: {fmtRM(comp.chargeableIncomeSen)}
              </span>
            </header>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-mono-md tabular-nums">
                <thead className="bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm">Chargeable Band (RM)</th>
                    <th className="px-gutter-md py-gutter-sm text-right">Taxable Slice</th>
                    <th className="px-gutter-md py-gutter-sm text-right">Rate</th>
                    <th className="px-gutter-md py-gutter-sm text-right">Tax (RM)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/30">
                  {comp.bands.map((b) => (
                    <tr key={b.label}>
                      <td className="px-gutter-md py-gutter-xs">{b.label}</td>
                      <td className="px-gutter-md py-gutter-xs text-right">
                        {fmtRM(b.sliceSen)}
                      </td>
                      <td className="px-gutter-md py-gutter-xs text-right">{b.rateBp / 100}%</td>
                      <td className="px-gutter-md py-gutter-xs text-right">{fmtRM(b.taxSen)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Sticky Live Estimate Panel */}
        <LiveEstimatePanel
          comp={comp}
          lang={lang}
          t={t}
          step={4}
          status={status}
          onPrimaryAction={() => onNavigateRoute('submit')}
        />
      </div>
    </div>
  );
}
