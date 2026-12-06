import type { TranslationDict } from '../../data/i18n';
import type {
  FilingSubmission,
  Language,
  SidebarRoute,
  TaxComputationResult,
  TaxpayerProfile,
} from '../../types/tax';
import { fmtRM } from '../../utils/taxEngine';
import { LiveEstimatePanel } from '../LiveEstimatePanel';

interface SubmitViewProps {
  profile: TaxpayerProfile;
  comp: TaxComputationResult;
  submission: FilingSubmission;
  documentCount: number;
  isCloudSignedIn: boolean;
  lang: Language;
  t: TranslationDict;
  onToggleDeclared: (checked: boolean) => void;
  onSubmitSandbox: () => void;
  onReopenDraft: () => void;
  onNavigateRoute: (route: SidebarRoute) => void;
}

export function SubmitView({
  profile,
  comp,
  submission,
  documentCount,
  isCloudSignedIn,
  lang,
  t,
  onToggleDeclared,
  onSubmitSandbox,
  onReopenDraft,
  onNavigateRoute,
}: SubmitViewProps) {
  const isMs = lang === 'ms';
  const isSubmitted = submission.status === 'SUBMITTED (SANDBOX)';

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {isMs
                ? 'Akuan & Penghantaran Kotak Pasir YA 2025'
                : 'YA 2025 Declaration & Sandbox Submission'}
            </h1>
            <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              {profile.residencyStatus === 'Resident'
                ? 'Form BE · Resident'
                : 'Form M · Non-Resident'}
            </span>
            <span
              role="status"
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full ${
                isSubmitted
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'bg-light-surface-variant text-light-on-surface-variant'
              }`}
            >
              <span className="font-label text-label-md">{submission.status}</span>
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {isMs
              ? 'Sahkan ketepatan penyata sintetik anda dan jana slip pengesahan e-Filing kotak pasir.'
              : 'Confirm your synthetic return accuracy and generate a timestamped sandbox e-Filing acknowledgement slip.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateRoute('review')}
          className="no-print inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest/80 text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="font-label text-label-lg">
            {isMs ? 'Kembali ke Semakan' : 'Back to Review'}
          </span>
        </button>
      </header>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Readiness Checklist */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Pre-Submission Readiness Verification
              </h2>
              <span className="font-mono text-mono-sm text-light-secondary">4 / 4 READY</span>
            </header>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {[
                {
                  label: 'Taxpayer Identity & Residency',
                  detail: `${profile.fullName} · ${profile.residencyDays} days`,
                },
                {
                  label: 'Aggregate Statutory Income',
                  detail: `${fmtRM(comp.incomeSen)} · PCB ${fmtRM(comp.pcbSen)}`,
                },
                {
                  label: 'Relief Caps & Group Limits',
                  detail: `${fmtRM(comp.totalReliefsSen)} allowed`,
                },
                {
                  label: 'Supporting Documents Vault',
                  detail: `${documentCount} verified receipts stored`,
                },
              ].map((check) => (
                <li
                  key={check.label}
                  className="rounded bg-light-surface-container-low/70 p-gutter-sm flex items-start gap-gutter-sm"
                >
                  <span
                    className="material-symbols-outlined text-[20px] text-light-secondary shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <div>
                    <p className="font-body text-title-md text-light-on-surface">{check.label}</p>
                    <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {check.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Declaration / Receipt Card */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                {isSubmitted ? 'Sandbox e-Filing Acknowledgement Slip' : 'Statutory Declaration'}
              </h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                Form BE · YA 2025
              </span>
            </header>

            {isSubmitted ? (
              <div className="rounded-md bg-light-secondary-container/40 border border-light-secondary/30 p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-start gap-gutter-md">
                  <span
                    className="material-symbols-outlined text-[28px] text-light-secondary"
                    aria-hidden="true"
                  >
                    task_alt
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      Sandbox Return Recorded
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Recorded {isCloudSignedIn ? 'to Cloud Firestore' : 'locally'} in sandbox mode.
                      No live transmission to LHDN MyTax occurred.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-secondary/20">
                  <div>
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      Acknowledgement Reference
                    </dt>
                    <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      {submission.acknowledgementId}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      Timestamp (MYT)
                    </dt>
                    <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      {submission.submittedAt}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      Taxpayer / TIN
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface">
                      {profile.fullName} · {profile.tin}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      {comp.balanceSen < 0 ? 'Estimated Refund' : 'Estimated Tax Payable'}
                    </dt>
                    <dd className="font-mono text-mono-md text-light-secondary tabular-nums">
                      {fmtRM(comp.balanceSen)}
                    </dd>
                  </div>
                </dl>

                <div className="no-print flex flex-wrap items-center gap-gutter-sm pt-gutter-sm">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      print
                    </span>
                    <span>Print Receipt</span>
                  </button>
                  <button
                    type="button"
                    onClick={onReopenDraft}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition duration-state-change"
                  >
                    <span>
                      {isCloudSignedIn ? 'Start New Draft Revision' : 'Reopen as Editable Draft'}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                <label className="flex items-start gap-gutter-sm rounded border border-light-outline-variant/60 bg-light-surface-container-lowest p-gutter-md cursor-pointer">
                  <input
                    type="checkbox"
                    checked={submission.declaredAccurate}
                    onChange={(e) => onToggleDeclared(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-light-outline text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-md text-light-on-surface">
                    I, <strong>{profile.fullName}</strong> (TIN {profile.tin}), hereby declare that
                    this sandbox return contains synthetic figures for estimation under rule set
                    YA2025-v1 and understand it is not transmitted to LHDN MyTax.
                  </span>
                </label>

                <div className="flex flex-wrap items-center justify-end gap-gutter-sm">
                  <button
                    type="button"
                    disabled={!submission.declaredAccurate}
                    onClick={onSubmitSandbox}
                    className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container disabled:opacity-40 disabled:cursor-not-allowed transition duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      send
                    </span>
                    <span>Submit Sandbox Return</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Live Estimate Panel */}
        <LiveEstimatePanel
          comp={comp}
          lang={lang}
          t={t}
          step={5}
          status={submission.status}
          onPrimaryAction={() =>
            isSubmitted ? window.print() : onNavigateRoute('review')
          }
        />
      </div>
    </div>
  );
}
