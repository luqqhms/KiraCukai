import type { Language, SidebarRoute, TaxComputationResult, TaxpayerProfile } from '../../types/tax';
import { fmtRM } from '../../utils/taxEngine';

interface ProfileViewProps {
  profile: TaxpayerProfile;
  comp: TaxComputationResult;
  lang: Language;
  onChangeProfile: (patch: Partial<TaxpayerProfile>) => void;
  onSaveProfile: () => void;
  onNavigateRoute: (route: SidebarRoute) => void;
  saveFeedback: string | null;
}

export function ProfileView({
  profile,
  comp,
  lang,
  onChangeProfile,
  onSaveProfile,
  onNavigateRoute,
  saveFeedback,
}: ProfileViewProps) {
  const isMs = lang === 'ms';
  const isResident = profile.residencyDays >= 182;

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
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {isMs ? 'Profil Pembayar Cukai & Pemastautin' : 'Taxpayer Profile & Residency'}
            </h1>
            <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              {isResident ? 'Form BE · Resident' : 'Form M · Non-Resident'}
            </span>
            <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant">
              {profile.residencyRule}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {isMs
              ? 'Butiran pengenalan LHDN dan penentuan status pemastautin di bawah Seksyen 7 Akta Cukai Pendapatan 1967.'
              : 'Taxpayer master record and Section 7 Income Tax Act 1967 residency qualification for YA 2025.'}
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {saveFeedback && (
            <span className="font-label text-label-sm text-light-secondary" role="status">
              {saveFeedback}
            </span>
          )}
          <button
            type="button"
            onClick={onSaveProfile}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest/80 backdrop-blur-md text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition duration-state-change"
          >
            <span className="font-label text-label-lg">
              {isMs ? 'Simpan Profil' : 'Save Profile'}
            </span>
          </button>
        </div>
      </header>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Group 1: Identity Particulars */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  {isMs ? 'Maklumat Pengenalan & Hubungan' : 'Identity & Contact Particulars'}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Matches NRIC / Passport and registered LHDN MyTax master record.
                </p>
              </div>
              <span className="font-mono text-mono-sm text-light-primary">{profile.tin}</span>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="pview-name"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Full Name (as per NRIC)
                </label>
                <input
                  id="pview-name"
                  type="text"
                  maxLength={120}
                  value={profile.fullName}
                  onChange={(e) => onChangeProfile({ fullName: e.target.value })}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="pview-email"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Email Address
                </label>
                <input
                  id="pview-email"
                  type="email"
                  maxLength={160}
                  value={profile.email}
                  onChange={(e) => onChangeProfile({ email: e.target.value })}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="pview-tin"
                  className="font-label text-label-md text-light-on-surface"
                >
                  LHDN Tax Identification Number (TIN)
                </label>
                <input
                  id="pview-tin"
                  type="text"
                  maxLength={32}
                  value={profile.tin}
                  onChange={(e) => onChangeProfile({ tin: e.target.value })}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="pview-nric"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Masked NRIC
                </label>
                <input
                  id="pview-nric"
                  type="text"
                  maxLength={20}
                  value={profile.nricMasked}
                  onChange={(e) => onChangeProfile({ nricMasked: e.target.value })}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs md:col-span-2">
                <label
                  htmlFor="pview-marital"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Assessment Type &amp; Marital Status
                </label>
                <select
                  id="pview-marital"
                  value={profile.maritalStatus}
                  onChange={(e) =>
                    onChangeProfile({
                      maritalStatus: e.target.value as TaxpayerProfile['maritalStatus'],
                    })
                  }
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="Married (Spouse No Income)">Married (Spouse No Income)</option>
                  <option value="Married (Joint/Separate)">Married (Joint/Separate)</option>
                  <option value="Single">Single</option>
                </select>
              </div>
            </div>
          </section>

          {/* Group 2: Residency Qualification */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Residency Qualification (DAYS_182)
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  182 days or more in Malaysia qualifies for resident scale rates and personal
                  reliefs.
                </p>
              </div>
              <span className="font-label text-label-sm px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                {profile.residencyStatus}
              </span>
            </header>

            <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div>
                  <label
                    htmlFor="pview-days"
                    className="font-body text-title-md text-light-on-surface block"
                  >
                    Physical Presence Days in Malaysia (2025)
                  </label>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Minimum threshold: 182 days for Form BE resident scale taxation.
                  </p>
                </div>
                <div className="flex items-center gap-gutter-sm shrink-0">
                  <input
                    id="pview-days"
                    type="number"
                    min={0}
                    max={366}
                    value={profile.residencyDays}
                    onChange={(e) => handleDaysChange(e.target.value)}
                    className="w-24 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    days
                  </span>
                </div>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    isResident ? 'bg-light-secondary' : 'bg-warning'
                  }`}
                  style={{ width: `${Math.min(100, (profile.residencyDays / 365) * 100)}%` }}
                />
              </div>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {profile.residencyDays} / 365 days · Threshold: 182 days (
                {isResident ? 'Qualified Resident' : 'Non-Resident 30% flat rate'})
              </span>
            </div>
          </section>

          {/* Group 3: Employer & Tax Agent */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Employer &amp; Authorised Agent
              </h2>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="pview-emp"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Primary Employer
                </label>
                <input
                  id="pview-emp"
                  type="text"
                  maxLength={120}
                  value={profile.employerName}
                  onChange={(e) => onChangeProfile({ employerName: e.target.value })}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="pview-agent"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Authorised Tax Agent
                </label>
                <input
                  id="pview-agent"
                  type="text"
                  maxLength={120}
                  value={profile.authorisedAgent}
                  onChange={(e) => onChangeProfile({ authorisedAgent: e.target.value })}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Residency Impact Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-gutter-lg flex flex-col gap-gutter-md">
          <article className="rounded-lg bg-light-surface-container-lowest/90 backdrop-blur-xl border border-light-outline-variant/70 shadow-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-start justify-between gap-gutter-sm">
              <div>
                <p className="font-label text-label-md text-light-on-surface-variant">
                  Residency Effect
                </p>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Tax Eligibility
                </h2>
              </div>
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant">
                {profile.residencyRule}
              </span>
            </header>

            <div
              className={`rounded p-gutter-md flex flex-col gap-gutter-xs border ${
                isResident
                  ? 'bg-light-secondary-container/45 border-light-secondary/20'
                  : 'bg-light-tertiary-container/15 border-warning/30'
              }`}
            >
              <span
                className={`font-label text-label-md ${
                  isResident ? 'text-light-on-secondary-container' : 'text-warning'
                }`}
              >
                Classification
              </span>
              <p
                className={`font-headline text-headline-lg ${
                  isResident ? 'text-light-secondary' : 'text-warning'
                }`}
              >
                {profile.residencyStatus}
              </p>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {isResident
                  ? 'Eligible for progressive bands (0%–30%) & personal reliefs'
                  : 'Taxed at flat 30% with zero personal reliefs'}
              </span>
            </div>

            <dl className="flex flex-col gap-gutter-sm text-body-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="text-light-on-surface-variant">SELF Relief</dt>
                <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {fmtRM(comp.selfAllowedSen)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="text-light-on-surface-variant">Total Allowed Reliefs</dt>
                <dd className="font-mono text-mono-md text-light-secondary tabular-nums">
                  {fmtRM(comp.totalReliefsSen)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/40">
                <dt className="font-label text-label-lg text-light-on-surface">
                  Net Tax (YA 2025)
                </dt>
                <dd className="font-mono text-mono-md text-light-primary tabular-nums">
                  {fmtRM(comp.netTaxSen)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onNavigateRoute('income')}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition duration-state-change"
            >
              <span className="font-label text-label-lg">
                {isMs ? 'Teruskan ke Pendapatan' : 'Continue to Income'}
              </span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </article>
        </aside>
      </div>
    </div>
  );
}
