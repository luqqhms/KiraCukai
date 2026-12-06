import type { User } from 'firebase/auth';
import type { Language, SidebarRoute, TaxpayerProfile } from '../../types/tax';

interface SignInViewProps {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  syncingCloud: boolean;
  lang: Language;
  profile: TaxpayerProfile;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onNavigateRoute: (route: SidebarRoute) => void;
}

export function SignInView({
  user,
  authReady,
  authBusy,
  authError,
  syncingCloud,
  lang,
  profile,
  onSignInGoogle,
  onSignOut,
  onNavigateRoute,
}: SignInViewProps) {
  const isMs = lang === 'ms';

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {isMs ? 'Log Masuk & Akaun Pembayar Cukai' : 'Taxpayer Sign In & Cloud Account'}
            </h1>
            <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              {user ? (isMs ? 'DISAHKAN' : 'VERIFIED SESSION') : 'SANDBOX GUEST'}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {isMs
              ? 'Log masuk menggunakan Google untuk menyegerakkan profil, draf Borang BE, dan resit anda ke Cloud Firestore.'
              : 'Sign in with Google to persist your YA 2025 taxpayer profile, reliefs, supporting receipts, and sandbox filings to Cloud Firestore.'}
          </p>
        </div>

        {user && (
          <button
            type="button"
            disabled={authBusy}
            onClick={onSignOut}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest/80 backdrop-blur-md text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition duration-state-change shrink-0 disabled:opacity-50"
          >
            <span className="font-label text-label-lg">
              {isMs ? 'Log Keluar' : 'Sign Out'}
            </span>
          </button>
        )}
      </header>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Column: Primary Auth Card + Access Rules */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    verified_user
                  </span>
                </div>
                <div>
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    {user
                      ? isMs
                        ? 'Akaun Google Disambungkan'
                        : 'Connected Google Account'
                      : isMs
                        ? 'Akses Selamat KiraCukai'
                        : 'KiraCukai Secure Authentication'}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {user
                      ? user.email
                      : isMs
                        ? 'Pengesahan identiti melalui Firebase Authentication (Google OAuth)'
                        : 'Identity verification via Firebase Authentication (Google Sign-In)'}
                  </p>
                </div>
              </div>
              <span className="font-mono text-mono-sm text-light-secondary">
                {user ? (syncingCloud ? 'SYNCING' : 'CLOUD READY') : 'LOCAL MODE'}
              </span>
            </header>

            {!authReady ? (
              <div className="rounded bg-light-surface-container-low/70 p-gutter-md">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {isMs ? 'Menyemak sesi pengesahan...' : 'Checking authentication session...'}
                </p>
              </div>
            ) : user ? (
              <div className="flex flex-col gap-gutter-md">
                <div className="rounded bg-light-secondary-container/35 border border-light-secondary/20 p-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {isMs ? 'Nama Akaun' : 'Account Display Name'}
                    </p>
                    <p className="font-body text-title-md text-light-on-surface">
                      {user.displayName || profile.fullName}
                    </p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {isMs ? 'E-mel Disahkan' : 'Verified Email'}
                    </p>
                    <p className="font-mono text-mono-md text-light-on-surface truncate">
                      {user.email}
                    </p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      Firebase UID
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                      {user.uid}
                    </p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {isMs ? 'TIN Berdaftar' : 'Linked Sandbox TIN'}
                    </p>
                    <p className="font-mono text-mono-md text-light-primary tabular-nums">
                      {profile.tin}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => onNavigateRoute('filing')}
                    className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition duration-state-change"
                  >
                    <span>{isMs ? 'Buka Borang YA 2025' : 'Open YA 2025 Filing'}</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateRoute('profile')}
                    className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-[44px] rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition duration-state-change"
                  >
                    <span>{isMs ? 'Kemaskini Profil' : 'Manage Profile'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                <div className="rounded bg-light-surface-container-low/70 p-gutter-md flex flex-col gap-gutter-xs">
                  <p className="font-body text-title-md text-light-on-surface">
                    {isMs
                      ? 'Mengapa log masuk dengan Google?'
                      : 'Why sign in with Google?'}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {isMs
                      ? 'Draf pengiraan cukai, profil pemastautin, dan resit perubatan ibu bapa anda disimpan secara peribadi dalam pangkalan data Cloud Firestore yang terasing mengikut UID anda.'
                      : 'Your YA 2025 tax return drafts, residency days, supporting receipts, and submitted sandbox acknowledgements are persisted privately in Cloud Firestore isolated by your verified UID.'}
                  </p>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="rounded bg-light-error-container text-light-on-error-container p-gutter-md font-body text-body-md"
                  >
                    {authError}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignInGoogle}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition duration-state-change disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      login
                    </span>
                    <span className="font-label text-label-lg">
                      {authBusy
                        ? isMs
                          ? 'Sedang log masuk...'
                          : 'Signing in...'
                        : isMs
                          ? 'Log Masuk dengan Google'
                          : 'Sign in with Google'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateRoute('filing')}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition duration-state-change"
                  >
                    <span>
                      {isMs ? 'Teruskan dalam Mod Kotak Pasir' : 'Continue in Sandbox Mode'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Security & Privacy Isolation Card */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  {isMs ? 'Pengasingan PII & Keselamatan Data' : 'PII Isolation & Zero-Trust Rules'}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {isMs
                    ? 'Perlindungan maklumat peribadi di bawah peraturan keselamatan Firestore.'
                    : 'How KiraCukai isolates your TIN, NRIC, and tax filings in Cloud Firestore.'}
                </p>
              </div>
              <span className="font-mono text-mono-sm text-light-secondary">YA2025-v1</span>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="rounded bg-light-surface-container-low/70 p-gutter-md flex flex-col gap-gutter-xs">
                <p className="font-body text-title-md text-light-on-surface">
                  {isMs ? 'Koleksi Peribadi Terasing' : 'Private PII Subcollection'}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Your NRIC, TIN, and residency details live in an owner-only private path
                  accessible strictly by your verified Firebase UID.
                </p>
              </div>
              <div className="rounded bg-light-surface-container-low/70 p-gutter-md flex flex-col gap-gutter-xs">
                <p className="font-body text-title-md text-light-on-surface">
                  {isMs ? 'Kunci Rekod Dihantar' : 'Immutable Submitted Returns'}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Once a sandbox return reaches SUBMITTED status, Firestore rules lock that record
                  and allow creating a fresh draft revision.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Summary Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-gutter-lg flex flex-col gap-gutter-md">
          <article className="rounded-lg bg-light-surface-container-lowest/90 backdrop-blur-xl border border-light-outline-variant/70 shadow-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-start justify-between gap-gutter-sm">
              <div>
                <p className="font-label text-label-md text-light-on-surface-variant">
                  {isMs ? 'Status Sesi' : 'Session Overview'}
                </p>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {isMs ? 'Keselamatan Akaun' : 'Account & Sync'}
                </h2>
              </div>
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant">
                {user ? 'CLOUD' : 'LOCAL'}
              </span>
            </header>

            <div className="rounded bg-light-secondary-container/45 border border-light-secondary/20 p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-secondary-container">
                {user
                  ? isMs
                    ? 'Segerak Cloud Firestore Aktif'
                    : 'Cloud Firestore Sync Active'
                  : isMs
                    ? 'Mod Storan Tempatan'
                    : 'Local Browser Storage'}
              </span>
              <p className="font-mono text-headline-md text-light-secondary">
                {user ? 'Verified UID' : 'Sandbox Guest'}
              </p>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {user
                  ? isMs
                    ? 'Semua perubahan disegerakkan secara automatik'
                    : 'All changes sync securely across sessions'
                  : isMs
                    ? 'Log masuk untuk menyimpan ke awan'
                    : 'Sign in with Google to enable cloud sync'}
              </span>
            </div>

            <dl className="flex flex-col gap-gutter-sm text-body-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="text-light-on-surface-variant">Rule Set</dt>
                <dd className="font-mono text-mono-md text-light-on-surface">YA2025-v1</dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="text-light-on-surface-variant">Form Type</dt>
                <dd className="font-mono text-mono-md text-light-on-surface">
                  {profile.residencyStatus === 'Resident' ? 'Form BE' : 'Form M'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="text-light-on-surface-variant">Filing Deadline</dt>
                <dd className="font-mono text-mono-md text-light-primary tabular-nums">
                  15/05/2026
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onNavigateRoute('profile')}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition duration-state-change"
            >
              <span className="font-label text-label-lg">
                {isMs ? 'Teruskan ke Profil' : 'Continue to Profile'}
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
