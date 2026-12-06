import type { TranslationDict } from '../../data/i18n';
import type {
  IncomeValues,
  ReliefClaims,
  SidebarRoute,
  TaxComputationResult,
  TaxpayerProfile,
} from '../../types/tax';
import { fmtRM, RELIEF_CAPS_SEN } from '../../utils/taxEngine';

interface ReliefsStepProps {
  profile: TaxpayerProfile;
  income: IncomeValues;
  reliefs: ReliefClaims;
  comp: TaxComputationResult;
  parentReceiptCount: number;
  readOnly: boolean;
  t: TranslationDict;
  onChangeReliefs: (patch: Partial<ReliefClaims>) => void;
  onNavigateRoute: (route: SidebarRoute) => void;
}

export function ReliefsStep({
  profile,
  income,
  reliefs,
  comp,
  parentReceiptCount,
  readOnly,
  t,
  onChangeReliefs,
  onNavigateRoute,
}: ReliefsStepProps) {
  const isResident = profile.residencyDays >= 182 && profile.residencyStatus === 'Resident';

  const handleNumberInput = (field: keyof ReliefClaims, value: string) => {
    const parsed = parseFloat(value);
    onChangeReliefs({ [field]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 });
  };

  const stepChild = (delta: number) => {
    if (readOnly) return;
    const next = Math.max(0, Math.min(15, reliefs.childCount + delta));
    onChangeReliefs({ childCount: next });
  };

  const epfCapped = comp.epfClaimSen > comp.epfAllowedSen;
  const socsoCapped = comp.socsoClaimSen > comp.socsoAllowedSen;
  const lifeCapped = comp.lifeClaimSen > comp.lifeAllowedSen;
  const spouseCapped = comp.spouseClaimSen > comp.spouseAllowedSen;
  const eduMedCapped = comp.eduMedClaimSen > comp.eduMedAllowedSen;

  const epfLifeGroupRemainingSen = Math.max(
    0,
    RELIEF_CAPS_SEN.EPF_LIFE_GROUP - comp.epfAllowedSen
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      {!isResident && (
        <div className="rounded-md bg-light-tertiary-container text-light-on-tertiary-container px-gutter-md py-gutter-sm flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            info
          </span>
          <p className="font-body text-body-md">
            Non-resident taxpayers ({profile.residencyDays} days &lt; 182) are not eligible for
            personal reliefs under YA 2025 and are taxed at a flat 30% rate.
          </p>
        </div>
      )}

      {/* EA Pre-fill Accepted Banner */}
      <div
        role="region"
        aria-label="EA pre-fill summary"
        className="w-full rounded-md bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant/70 px-gutter-md py-gutter-sm flex items-start sm:items-center justify-between gap-gutter-md"
      >
        <div className="flex items-start sm:items-center gap-gutter-md">
          <span
            className="material-symbols-outlined text-[22px] text-light-secondary shrink-0"
            aria-hidden="true"
          >
            verified
          </span>
          <div>
            <h2 className="font-body text-title-md text-light-on-surface">
              {income.eaPrefillApplied
                ? t.eaTitle
                : `EA Pre-fill Available · ${profile.employerName} (${profile.employerCode})`}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              Employment {fmtRM(comp.employmentTotalSen)} · EPF {fmtRM(comp.epfClaimSen)} ·
              SOCSO/EIS {fmtRM(comp.socsoClaimSen)} · PCB {fmtRM(comp.pcbSen)}
            </p>
          </div>
        </div>
      </div>

      {/* Group 1: Automatic & Family Reliefs */}
      <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">{t.catFamily}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{t.catFamilyDesc}</p>
          </div>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {fmtRM(comp.familySubtotalSen)}
          </span>
        </header>

        {/* SELF (Automatic) */}
        <div className="rounded bg-light-surface-container-low/70 p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-body text-title-md text-light-on-surface">
                Individual &amp; Dependent Relatives (SELF)
              </span>
              <span className="font-label text-label-sm px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                AUTOMATIC
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Applied automatically for resident taxpayers under YA 2025.
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {fmtRM(comp.selfAllowedSen)}
            </p>
            <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              Cap: RM 9,000.00
            </p>
          </div>
        </div>

        {/* SPOUSE */}
        <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <label
                htmlFor="input-spouse"
                className="font-body text-title-md text-light-on-surface block"
              >
                Spouse (No Income) · SPOUSE
              </label>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Cap RM 4,000.00 per YA.
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="input-spouse"
                type="number"
                min={0}
                step={100}
                disabled={readOnly}
                value={reliefs.spouseRM}
                onChange={(e) => handleNumberInput('spouseRM', e.target.value)}
                className="w-28 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className="h-full bg-light-secondary rounded-full transition-all duration-200"
              style={{
                width: `${Math.min(100, (comp.spouseAllowedSen / RELIEF_CAPS_SEN.SPOUSE) * 100)}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              Allowed: {fmtRM(comp.spouseAllowedSen)} / RM 4,000.00
            </span>
            {spouseCapped && (
              <span className="font-label text-label-sm text-warning">
                Reduced from {fmtRM(comp.spouseClaimSen)} to {fmtRM(comp.spouseAllowedSen)} (per-item
                cap)
              </span>
            )}
          </div>
        </div>

        {/* CHILD_U18 with Stepper */}
        <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <p className="font-body text-title-md text-light-on-surface">
              Unmarried Child Under 18 · CHILD_U18
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              RM 2,000.00 per qualifying child (per-unit relief).
            </p>
          </div>
          <div className="flex items-center gap-gutter-md shrink-0">
            <div
              role="group"
              aria-labelledby="stp-child-label"
              className="inline-flex items-center gap-gutter-sm rounded-md bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant p-gutter-xs"
            >
              <span
                id="stp-child-label"
                className="font-label text-label-md text-light-on-surface-variant px-gutter-sm"
              >
                Children
              </span>
              <button
                type="button"
                disabled={readOnly || reliefs.childCount <= 0}
                onClick={() => stepChild(-1)}
                aria-label="Decrease children count"
                className="w-8 h-8 inline-flex items-center justify-center rounded bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  remove
                </span>
              </button>
              <input
                id="input-child"
                type="number"
                min={0}
                max={15}
                step={1}
                disabled={readOnly}
                value={reliefs.childCount}
                onChange={(e) => {
                  const val = Math.max(0, Math.min(15, parseInt(e.target.value, 10) || 0));
                  onChangeReliefs({ childCount: val });
                }}
                aria-label="Children count"
                className="w-10 text-center font-mono text-mono-md text-light-on-surface bg-transparent border-0 focus:ring-0 focus:outline-none p-0 tabular-nums"
              />
              <button
                type="button"
                disabled={readOnly || reliefs.childCount >= 15}
                onClick={() => stepChild(1)}
                aria-label="Increase children count"
                className="w-8 h-8 inline-flex items-center justify-center rounded bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add
                </span>
              </button>
            </div>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums w-28 text-right">
              {fmtRM(comp.childAllowedSen)}
            </span>
          </div>
        </div>
      </section>

      {/* Group 2: EPF, Insurance & Retirement (with Group Cap EPF_LIFE RM 7,000) */}
      <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {t.catRetirement}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Includes shared group cap <span className="font-mono text-mono-sm">EPF_LIFE</span> (RM
              7,000.00 combined).
            </p>
          </div>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {fmtRM(comp.retirementSubtotalSen)}
          </span>
        </header>

        {/* Group Cap Summary Meter */}
        <div className="rounded bg-light-surface-container-low/80 border border-light-outline-variant/50 p-gutter-sm flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface">
              Group Cap · EPF_LIFE
            </span>
            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
              {fmtRM(comp.epfLifeGroupUsedSen)} / RM 7,000.00 used
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className="h-full bg-light-primary rounded-full transition-all duration-200"
              style={{
                width: `${Math.min(
                  100,
                  (comp.epfLifeGroupUsedSen / RELIEF_CAPS_SEN.EPF_LIFE_GROUP) * 100
                )}%`,
              }}
            />
          </div>
        </div>

        {/* EPF */}
        <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <label
                  htmlFor="input-epf"
                  className="font-body text-title-md text-light-on-surface"
                >
                  EPF Contributions · EPF
                </label>
                {epfCapped && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container"
                  >
                    <span className="font-label text-label-sm">CAPPED</span>
                  </span>
                )}
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Pre-filled from EA: RM 13,200.00. Per-item cap RM 4,000.00.
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="input-epf"
                type="number"
                min={0}
                step={100}
                disabled={readOnly}
                value={reliefs.epfRM}
                onChange={(e) => handleNumberInput('epfRM', e.target.value)}
                className="w-28 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className="h-full bg-light-secondary rounded-full transition-all duration-200"
              style={{
                width: `${Math.min(100, (comp.epfAllowedSen / RELIEF_CAPS_SEN.EPF) * 100)}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              Allowed: {fmtRM(comp.epfAllowedSen)} / RM 4,000.00
            </span>
            {epfCapped && (
              <span className="font-label text-label-sm text-warning">
                Reduced from {fmtRM(comp.epfClaimSen)} to {fmtRM(comp.epfAllowedSen)} (per-item cap)
              </span>
            )}
          </div>
        </div>

        {/* LIFE_INS */}
        <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <label
                  htmlFor="input-life"
                  className="font-body text-title-md text-light-on-surface"
                >
                  Life Insurance / Takaful · LIFE_INS
                </label>
                {lifeCapped && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container"
                  >
                    <span className="font-label text-label-sm">CAPPED</span>
                  </span>
                )}
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Cap RM 3,000.00 (shares RM 7,000.00 EPF_LIFE group cap ·{' '}
                {fmtRM(epfLifeGroupRemainingSen)} headroom).
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="input-life"
                type="number"
                min={0}
                step={100}
                disabled={readOnly}
                value={reliefs.lifeInsRM}
                onChange={(e) => handleNumberInput('lifeInsRM', e.target.value)}
                className="w-28 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className="h-full bg-light-secondary rounded-full transition-all duration-200"
              style={{
                width: `${Math.min(100, (comp.lifeAllowedSen / RELIEF_CAPS_SEN.LIFE_INS) * 100)}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              Allowed: {fmtRM(comp.lifeAllowedSen)} / RM 3,000.00
            </span>
            {lifeCapped && (
              <span className="font-label text-label-sm text-warning">
                Reduced from {fmtRM(comp.lifeClaimSen)} to {fmtRM(comp.lifeAllowedSen)} (cap
                applied)
              </span>
            )}
          </div>
        </div>

        {/* EDU_MED_INS */}
        <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <label
                  htmlFor="input-edumed"
                  className="font-body text-title-md text-light-on-surface"
                >
                  Education &amp; Medical Insurance · EDU_MED_INS
                </label>
                {eduMedCapped && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container"
                  >
                    <span className="font-label text-label-sm">CAPPED</span>
                  </span>
                )}
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                YA 2025 cap increased to RM 4,000.00 (was RM 3,000.00 in YA 2024).
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="input-edumed"
                type="number"
                min={0}
                step={100}
                disabled={readOnly}
                value={reliefs.eduMedInsRM}
                onChange={(e) => handleNumberInput('eduMedInsRM', e.target.value)}
                className="w-28 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className="h-full bg-light-secondary rounded-full transition-all duration-200"
              style={{
                width: `${Math.min(
                  100,
                  (comp.eduMedAllowedSen / RELIEF_CAPS_SEN.EDU_MED_INS) * 100
                )}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              Allowed: {fmtRM(comp.eduMedAllowedSen)} / RM 4,000.00 (
              {fmtRM(Math.max(0, RELIEF_CAPS_SEN.EDU_MED_INS - comp.eduMedAllowedSen))} unused)
            </span>
            {eduMedCapped && (
              <span className="font-label text-label-sm text-warning">
                Reduced from {fmtRM(comp.eduMedClaimSen)} to {fmtRM(comp.eduMedAllowedSen)} (per-item
                cap)
              </span>
            )}
          </div>
        </div>

        {/* SOCSO_EIS */}
        <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <label
                  htmlFor="input-socso"
                  className="font-body text-title-md text-light-on-surface"
                >
                  SOCSO / PERKESO &amp; EIS · SOCSO_EIS
                </label>
                {socsoCapped && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container"
                  >
                    <span className="font-label text-label-sm">CAPPED</span>
                  </span>
                )}
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Pre-filled from EA: RM 504.00. Statutory cap RM 350.00.
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="input-socso"
                type="number"
                min={0}
                step={10}
                disabled={readOnly}
                value={reliefs.socsoEisRM}
                onChange={(e) => handleNumberInput('socsoEisRM', e.target.value)}
                className="w-28 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className="h-full bg-light-secondary rounded-full transition-all duration-200"
              style={{
                width: `${Math.min(
                  100,
                  (comp.socsoAllowedSen / RELIEF_CAPS_SEN.SOCSO_EIS) * 100
                )}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              Allowed: {fmtRM(comp.socsoAllowedSen)} / RM 350.00
            </span>
            {socsoCapped && (
              <span className="font-label text-label-sm text-warning">
                Reduced from {fmtRM(comp.socsoClaimSen)} to {fmtRM(comp.socsoAllowedSen)} (per-item
                cap)
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Group 3: Lifestyle, Parents & Savings */}
      <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">{t.catLifestyle}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {parentReceiptCount} supporting receipts attached in Documents.
            </p>
          </div>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {fmtRM(comp.lifestyleSubtotalSen)}
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-xs">
              <label
                htmlFor="input-lifestyle"
                className="font-body text-title-md text-light-on-surface"
              >
                Lifestyle
              </label>
              {comp.lifestyleClaimSen > comp.lifestyleAllowedSen && (
                <span className="font-label text-label-sm text-warning">
                  Capped {fmtRM(comp.lifestyleAllowedSen)}
                </span>
              )}
            </div>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              LIFESTYLE · Books, internet (Cap RM 2,500.00)
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="input-lifestyle"
                type="number"
                min={0}
                step={100}
                disabled={readOnly}
                value={reliefs.lifestyleRM}
                onChange={(e) => handleNumberInput('lifestyleRM', e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>

          <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-xs">
              <label
                htmlFor="input-sports"
                className="font-body text-title-md text-light-on-surface"
              >
                Sports Equipment
              </label>
              {comp.sportsClaimSen > comp.sportsAllowedSen && (
                <span className="font-label text-label-sm text-warning">
                  Capped {fmtRM(comp.sportsAllowedSen)}
                </span>
              )}
            </div>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              LIFESTYLE_SPORTS · Gym, fees (Cap RM 1,000.00)
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="input-sports"
                type="number"
                min={0}
                step={50}
                disabled={readOnly}
                value={reliefs.sportsRM}
                onChange={(e) => handleNumberInput('sportsRM', e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>

          <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-xs">
              <label
                htmlFor="input-parent"
                className="font-body text-title-md text-light-on-surface"
              >
                Parent Medical
              </label>
              <button
                type="button"
                onClick={() => onNavigateRoute('documents')}
                className="font-label text-label-sm text-light-secondary hover:underline"
              >
                {parentReceiptCount} receipts
              </button>
            </div>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              PARENT_MEDICAL · Carer, medical (Cap RM 8,000.00)
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="input-parent"
                type="number"
                min={0}
                step={100}
                disabled={readOnly}
                value={reliefs.parentMedicalRM}
                onChange={(e) => handleNumberInput('parentMedicalRM', e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
            {comp.parentClaimSen > comp.parentAllowedSen && (
              <span className="font-label text-label-sm text-warning">
                Capped at {fmtRM(comp.parentAllowedSen)}
              </span>
            )}
          </div>

          <div className="rounded bg-light-surface-container-lowest/70 border border-light-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-xs">
              <label
                htmlFor="input-sspn"
                className="font-body text-title-md text-light-on-surface"
              >
                Net SSPN Savings
              </label>
              {comp.sspnClaimSen > comp.sspnAllowedSen && (
                <span className="font-label text-label-sm text-warning">
                  Capped {fmtRM(comp.sspnAllowedSen)}
                </span>
              )}
            </div>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              SSPN · Education savings (Cap RM 8,000.00)
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">RM</span>
              <input
                id="input-sspn"
                type="number"
                min={0}
                step={100}
                disabled={readOnly}
                value={reliefs.sspnRM}
                onChange={(e) => handleNumberInput('sspnRM', e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
