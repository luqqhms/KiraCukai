import type {
  AppState,
  FilingStep,
  SidebarRoute,
  TaxComputationResult,
} from '../../types/tax';
import { fmtRM } from '../../utils/taxEngine';

interface DashboardViewProps {
  state: AppState;
  comp: TaxComputationResult;
  onGoFiling: (step: FilingStep) => void;
  onNavigateRoute: (route: SidebarRoute) => void;
}

export function DashboardView({
  state,
  comp,
  onGoFiling,
  onNavigateRoute,
}: DashboardViewProps) {
  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const isRefund = comp.balanceSen < 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Taxpayer Dashboard · {state.profile.fullName}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            YA 2025 e-Filing cycle · TIN {state.profile.tin} · Rule set YA2025-v1
          </p>
        </div>
        <button
          type="button"
          onClick={() => onGoFiling(state.step)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition duration-state-change"
        >
          <span>Resume YA 2025 Filing</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </header>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Aggregate Income
          </span>
          <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
            {fmtRM(comp.incomeSen)}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {state.profile.employerName}
          </span>
        </div>

        <div className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Allowed Reliefs
          </span>
          <span className="font-mono text-headline-md text-light-primary tabular-nums">
            {fmtRM(comp.totalReliefsSen)}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Statutory &amp; group caps applied
          </span>
        </div>

        <div className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Net Tax Payable (YA 2025)
          </span>
          <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
            {fmtRM(comp.netTaxSen)}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            PCB Paid: {fmtRM(comp.pcbSen)}
          </span>
        </div>

        <div className="rounded-lg bg-light-secondary-container/45 border border-light-secondary/25 shadow-sm p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-secondary-container">
            {isRefund ? 'Estimated Refund' : 'Estimated Balance Due'}
          </span>
          <span className="font-mono text-headline-md text-light-secondary tabular-nums">
            {fmtRM(comp.balanceSen)}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Status: {state.submission.status}
          </span>
        </div>
      </section>

      {/* Two-column summary cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-7 rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                YA 2025 Filing Checklist
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Form BE · Deadline 15/05/2026 (e-Filing)
              </p>
            </div>
            <span className="font-mono text-mono-sm text-light-secondary">
              Step {state.step} of 5
            </span>
          </header>

          <ul className="flex flex-col gap-gutter-sm">
            {[
              {
                step: 1 as FilingStep,
                title: 'Profile & Residency Verification',
                desc: `${state.profile.residencyStatus} (${state.profile.residencyDays} days)`,
                done: true,
              },
              {
                step: 2 as FilingStep,
                title: 'Employment Income & PCB Pre-fill',
                desc: `${fmtRM(comp.incomeSen)} aggregate · ${fmtRM(comp.pcbSen)} PCB`,
                done: true,
              },
              {
                step: 3 as FilingStep,
                title: 'Tax Reliefs & Cap Optimisation',
                desc: `${fmtRM(comp.totalReliefsSen)} allowed across 3 relief groups`,
                done: state.step > 3 || state.submission.status === 'SUBMITTED (SANDBOX)',
              },
              {
                step: 4 as FilingStep,
                title: 'Review & Progressive Band Trace',
                desc: `Chargeable income ${fmtRM(comp.chargeableIncomeSen)}`,
                done: state.step > 4 || state.submission.status === 'SUBMITTED (SANDBOX)',
              },
              {
                step: 5 as FilingStep,
                title: 'Declaration & Sandbox Submission',
                desc: state.submission.acknowledgementId || 'Pending declaration',
                done: state.submission.status === 'SUBMITTED (SANDBOX)',
              },
            ].map((item) => (
              <li
                key={item.step}
                className="flex items-center justify-between gap-gutter-md rounded bg-light-surface-container-low/70 p-gutter-sm"
              >
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      item.done ? 'text-light-secondary' : 'text-light-on-surface-variant'
                    }`}
                    aria-hidden="true"
                  >
                    {item.done ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <div>
                    <p className="font-body text-title-md text-light-on-surface">{item.title}</p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onGoFiling(item.step)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant text-light-primary font-label text-label-md hover:bg-light-surface-container transition duration-state-change shrink-0"
                >
                  Open
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Supporting Records &amp; Alerts
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {unreadCount} unread
            </span>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigateRoute('documents')}
              className="flex items-center justify-between rounded bg-light-surface-container-low/70 p-gutter-md text-left hover:bg-light-surface-container transition duration-state-change"
            >
              <div>
                <p className="font-body text-title-md text-light-on-surface">
                  Supporting Receipts Vault
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {state.documents.length} verified documents stored
                </p>
              </div>
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                folder_open
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateRoute('ea-prefill')}
              className="flex items-center justify-between rounded bg-light-surface-container-low/70 p-gutter-md text-left hover:bg-light-surface-container transition duration-state-change"
            >
              <div>
                <p className="font-body text-title-md text-light-on-surface">
                  Form EA Pre-fill ({state.profile.employerCode})
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {state.profile.employerName}
                </p>
              </div>
              <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
                verified
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateRoute('notifications')}
              className="flex items-center justify-between rounded bg-light-surface-container-low/70 p-gutter-md text-left hover:bg-light-surface-container transition duration-state-change"
            >
              <div>
                <p className="font-body text-title-md text-light-on-surface">
                  Notifications &amp; Rule Advisories
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {unreadCount} unread updates for YA 2025
                </p>
              </div>
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                notifications
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
