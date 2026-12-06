import type { FilingStep, TaxpayerProfile } from '../../types/tax';

interface ProfileStepProps {
  profile: TaxpayerProfile;
  readOnly: boolean;
  onChangeProfile: (patch: Partial<TaxpayerProfile>) => void;
  onGoStep: (step: FilingStep) => void;
}

export function ProfileStep({
  profile,
  readOnly,
  onChangeProfile,
  onGoStep,
}: ProfileStepProps) {
  const handleDaysChange = (val: string) => {
    const days = Math.max(0, Math.min(366, parseInt(val, 10) || 0));
    onChangeProfile({
      residencyDays: days,
      residencyStatus: days >= 182 ? 'Resident' : 'Non-Resident',
      residencyRule: days >= 182 ? 'DAYS_182' : 'NON_RES_FLAT_30',
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Step 1 · Taxpayer Profile &amp; Residency Determination
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Confirm taxpayer particulars and Section 7 Income Tax Act 1967 physical presence days.
            </p>
          </div>
          <span className="font-label text-label-sm px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
            {profile.residencyRule}
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="prof-name" className="font-label text-label-md text-light-on-surface">
              Full Name (as per NRIC)
            </label>
            <input
              id="prof-name"
              type="text"
              disabled={readOnly}
              value={profile.fullName}
              onChange={(e) => onChangeProfile({ fullName: e.target.value })}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="prof-tin" className="font-label text-label-md text-light-on-surface">
              Tax Identification Number (TIN)
            </label>
            <input
              id="prof-tin"
              type="text"
              disabled={readOnly}
              value={profile.tin}
              onChange={(e) => onChangeProfile({ tin: e.target.value })}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="prof-marital" className="font-label text-label-md text-light-on-surface">
              Assessment Type &amp; Marital Status
            </label>
            <select
              id="prof-marital"
              disabled={readOnly}
              value={profile.maritalStatus}
              onChange={(e) =>
                onChangeProfile({
                  maritalStatus: e.target.value as TaxpayerProfile['maritalStatus'],
                })
              }
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
            >
              <option value="Married (Spouse No Income)">Married (Spouse No Income)</option>
              <option value="Married (Joint/Separate)">Married (Joint/Separate)</option>
              <option value="Single">Single</option>
            </select>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="prof-days" className="font-label text-label-md text-light-on-surface">
              Days Present in Malaysia (YA 2025)
            </label>
            <div className="flex items-center gap-gutter-sm">
              <input
                id="prof-days"
                type="number"
                min={0}
                max={366}
                disabled={readOnly}
                value={profile.residencyDays}
                onChange={(e) => handleDaysChange(e.target.value)}
                className="w-28 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
              <span className="font-body text-body-md text-light-on-surface-variant">
                days ({profile.residencyStatus} · {profile.residencyDays >= 182 ? '≥ 182 days' : '< 182 days'})
              </span>
            </div>
          </div>
        </div>

        <div className="rounded bg-light-surface-container-low/70 p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <p className="font-body text-title-md text-light-on-surface">
              Form Classification: {profile.residencyStatus === 'Resident' ? 'Form BE · Resident' : 'Form M · Non-Resident'}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Authorised Tax Agent: {profile.authorisedAgent} · Employer: {profile.employerName} (
              {profile.employerCode})
            </p>
          </div>
          <button
            type="button"
            onClick={() => onGoStep(2)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition duration-state-change shrink-0"
          >
            <span>Next: Income</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
