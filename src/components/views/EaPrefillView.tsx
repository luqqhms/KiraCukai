import type { IncomeValues, ReliefClaims, TaxpayerProfile } from '../../types/tax';
import { fmtRM, toSen } from '../../utils/taxEngine';

interface EaPrefillViewProps {
  profile: TaxpayerProfile;
  income: IncomeValues;
  reliefs: ReliefClaims;
  onSyncEaToFiling: () => void;
}

const MONTHLY_SCHEDULE = [
  { month: 'Jan 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Feb 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Mar 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Apr 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'May 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Jun 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Jul 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Aug 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Sep 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Oct 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Nov 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
  { month: 'Dec 2025', grossRM: 10000, epfRM: 1100, socsoRM: 42, pcbRM: 550 },
];

export function EaPrefillView({
  profile,
  income,
  reliefs,
  onSyncEaToFiling,
}: EaPrefillViewProps) {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Form EA Pre-fill · {profile.employerName}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Employer Code: {profile.employerCode} · Form C.P.8A Synthetic Remuneration Record (YA
            2025)
          </p>
        </div>
        <button
          type="button"
          onClick={onSyncEaToFiling}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            sync
          </span>
          <span>Sync EA to YA 2025 Filing</span>
        </button>
      </header>

      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="rounded-lg bg-light-surface-container-lowest/80 border border-light-outline-variant/60 p-gutter-md">
          <p className="font-label text-label-sm text-light-on-surface-variant">
            EA Gross Employment
          </p>
          <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
            RM 120,000.00
          </p>
          <p className="font-label text-label-sm text-light-secondary">
            Current in Filing: {fmtRM(toSen(income.employmentRM))}
          </p>
        </div>
        <div className="rounded-lg bg-light-surface-container-lowest/80 border border-light-outline-variant/60 p-gutter-md">
          <p className="font-label text-label-sm text-light-on-surface-variant">
            Employee EPF Deducted
          </p>
          <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
            RM 13,200.00
          </p>
          <p className="font-label text-label-sm text-light-on-surface-variant">
            Current in Filing: {fmtRM(toSen(reliefs.epfRM))}
          </p>
        </div>
        <div className="rounded-lg bg-light-surface-container-lowest/80 border border-light-outline-variant/60 p-gutter-md">
          <p className="font-label text-label-sm text-light-on-surface-variant">
            SOCSO &amp; EIS Deducted
          </p>
          <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
            RM 504.00
          </p>
          <p className="font-label text-label-sm text-light-on-surface-variant">
            Current in Filing: {fmtRM(toSen(reliefs.socsoEisRM))}
          </p>
        </div>
        <div className="rounded-lg bg-light-surface-container-lowest/80 border border-light-outline-variant/60 p-gutter-md">
          <p className="font-label text-label-sm text-light-on-surface-variant">
            Total PCB / MTD Paid
          </p>
          <p className="font-mono text-headline-md text-light-secondary tabular-nums">
            RM 6,600.00
          </p>
          <p className="font-label text-label-sm text-light-on-surface-variant">
            Current in Filing: {fmtRM(toSen(income.pcbPaidRM))}
          </p>
        </div>
      </section>

      {/* Monthly Payroll Schedule */}
      <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Monthly Payroll &amp; Statutory Deduction Schedule (2025)
          </h2>
          <span className="font-label text-label-sm text-light-secondary">12 months verified</span>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
              <tr>
                <th className="px-gutter-md py-gutter-sm">Period</th>
                <th className="px-gutter-md py-gutter-sm text-right">Gross Salary</th>
                <th className="px-gutter-md py-gutter-sm text-right">EPF (11%)</th>
                <th className="px-gutter-md py-gutter-sm text-right">SOCSO / EIS</th>
                <th className="px-gutter-md py-gutter-sm text-right">PCB Remitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/30 font-mono text-mono-md tabular-nums">
              {MONTHLY_SCHEDULE.map((row) => (
                <tr key={row.month} className="hover:bg-light-surface-container-low/40">
                  <td className="px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface">
                    {row.month}
                  </td>
                  <td className="px-gutter-md py-gutter-xs text-right">
                    {fmtRM(toSen(row.grossRM))}
                  </td>
                  <td className="px-gutter-md py-gutter-xs text-right">
                    {fmtRM(toSen(row.epfRM))}
                  </td>
                  <td className="px-gutter-md py-gutter-xs text-right">
                    {fmtRM(toSen(row.socsoRM))}
                  </td>
                  <td className="px-gutter-md py-gutter-xs text-right text-light-secondary">
                    {fmtRM(toSen(row.pcbRM))}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-light-surface-container-low/80 font-mono text-mono-md font-semibold border-t border-light-outline-variant/50 tabular-nums">
              <tr>
                <td className="px-gutter-md py-gutter-sm font-label">Total YA 2025</td>
                <td className="px-gutter-md py-gutter-sm text-right">RM 120,000.00</td>
                <td className="px-gutter-md py-gutter-sm text-right">RM 13,200.00</td>
                <td className="px-gutter-md py-gutter-sm text-right">RM 504.00</td>
                <td className="px-gutter-md py-gutter-sm text-right text-light-secondary">
                  RM 6,600.00
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
