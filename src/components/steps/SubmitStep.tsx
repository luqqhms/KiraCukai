import type {
  FilingStep,
  FilingSubmission,
  TaxComputationResult,
  TaxpayerProfile,
} from '../../types/tax';
import { fmtRM } from '../../utils/taxEngine';

interface SubmitStepProps {
  profile: TaxpayerProfile;
  comp: TaxComputationResult;
  submission: FilingSubmission;
  isCloudSignedIn: boolean;
  onToggleDeclared: (checked: boolean) => void;
  onSubmitSandbox: () => void;
  onReopenDraft: () => void;
  onGoStep: (step: FilingStep) => void;
}

export function SubmitStep({
  profile,
  comp,
  submission,
  isCloudSignedIn,
  onToggleDeclared,
  onSubmitSandbox,
  onReopenDraft,
  onGoStep,
}: SubmitStepProps) {
  const isSubmitted = submission.status === 'SUBMITTED (SANDBOX)';

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Step 5 · Declaration &amp; Sandbox Submission
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Finalise your synthetic YA 2025 Form BE return and generate a sandbox acknowledgement
              slip.
            </p>
          </div>
          <span
            className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${
              isSubmitted
                ? 'bg-light-secondary-container text-light-on-secondary-container'
                : 'bg-light-surface-variant text-light-on-surface-variant'
            }`}
          >
            {submission.status}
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
                  Sandbox e-Filing Acknowledged
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Your synthetic Form BE return for YA 2025 has been recorded{' '}
                  {isCloudSignedIn ? 'to Cloud Firestore' : 'locally'} in sandbox mode. No live
                  transmission to LHDN MyTax occurred.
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
            <div className="rounded bg-light-surface-container-low/70 p-gutter-md grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Aggregate Income
                </p>
                <p className="font-mono text-title-md text-light-on-surface tabular-nums">
                  {fmtRM(comp.incomeSen)}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Chargeable Income
                </p>
                <p className="font-mono text-title-md text-light-primary tabular-nums">
                  {fmtRM(comp.chargeableIncomeSen)}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  {comp.balanceSen < 0 ? 'Estimated Refund' : 'Tax Payable'}
                </p>
                <p className="font-mono text-title-md text-light-secondary tabular-nums">
                  {fmtRM(comp.balanceSen)}
                </p>
              </div>
            </div>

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

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => onGoStep(4)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
                <span>Back: Review</span>
              </button>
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
  );
}
