import { useState } from 'react';
import type { User } from 'firebase/auth';
import { DEMO_ACCOUNT } from '../../contexts/FirebaseContext';
import type { Language, SidebarRoute, TaxpayerProfile } from '../../types/tax';

interface SignInViewProps {
  user: User | null;
  demoSession: boolean;
  isAuthenticated: boolean;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  authNotice: string | null;
  syncingCloud: boolean;
  lang: Language;
  profile: TaxpayerProfile;
  onChangeLang: (lang: Language) => void;
  onSignInGoogle: () => Promise<void>;
  onSignInEmail: (email: string, password: string) => Promise<void>;
  onRegisterEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigateRoute: (route: SidebarRoute) => void;
  standaloneGate?: boolean;
}

export function SignInView({
  user,
  demoSession,
  isAuthenticated,
  authReady,
  authBusy,
  authError,
  authNotice,
  syncingCloud,
  lang,
  profile,
  onChangeLang,
  onSignInGoogle,
  onSignInEmail,
  onRegisterEmail,
  onSignOut,
  onNavigateRoute,
  standaloneGate = false,
}: SignInViewProps) {
  const isMs = lang === 'ms';

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'password' | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    if (mode === 'signin') {
      await onSignInEmail(email, password);
    } else {
      await onRegisterEmail(email, password, fullName);
    }
  };

  const handleFillDemo = () => {
    setMode('signin');
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
  };

  const handleDemoQuickLogin = async () => {
    setMode('signin');
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    await onSignInEmail(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
  };

  const handleCopy = (field: 'email' | 'password', value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1500);
  };

  return (
    <div
      className={`flex flex-col gap-gutter-lg ${
        standaloneGate ? 'max-w-6xl mx-auto w-full p-gutter-lg lg:p-gutter-xl' : ''
      }`}
    >
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          {standaloneGate && (
            <div className="flex items-center gap-gutter-sm mb-gutter-xs">
              <div className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  account_balance
                </span>
              </div>
              <div>
                <span className="font-headline text-title-lg text-light-primary block leading-tight">
                  KiraCukai
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  LHDN Tax Estimator
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {isAuthenticated
                ? isMs
                  ? 'Akaun Pembayar Cukai & Sesi'
                  : 'Taxpayer Account & Active Session'
                : isMs
                  ? 'Log Masuk Pembayar Cukai KiraCukai'
                  : 'Sign In to KiraCukai'}
            </h1>
            <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              Form BE · YA 2025
            </span>
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant"
            >
              <span className="font-label text-label-md">
                {user
                  ? user.emailVerified
                    ? 'CLOUD VERIFIED'
                    : 'EMAIL UNVERIFIED'
                  : demoSession
                    ? 'DEMO SANDBOX'
                    : 'SIGN IN REQUIRED'}
              </span>
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {isAuthenticated
              ? isMs
                ? 'Sesi anda aktif. Anda boleh mengakses pengiraan cukai YA 2025, profil, dan dokumen sokongan.'
                : 'Your session is active. Continue to your YA 2025 Individual Income Tax Return workspace.'
              : isMs
                ? 'Sila log masuk menggunakan e-mel & kata laluan demo atau akaun Google untuk mengakses penyata YA 2025 anda.'
                : 'Sign in with the demo credentials, email & password, or Google to access your YA 2025 tax return workspace.'}
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {standaloneGate && (
            <div
              className="inline-flex rounded bg-light-surface-container p-gutter-xs border border-light-outline-variant/50"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition duration-state-change ${
                  lang === 'en'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('ms')}
                className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition duration-state-change ${
                  lang === 'ms'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                BM
              </button>
            </div>
          )}

          {isAuthenticated && (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignOut}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest/80 backdrop-blur-md text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition duration-state-change disabled:opacity-50"
            >
              <span className="font-label text-label-lg">
                {isMs ? 'Log Keluar' : 'Sign Out'}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Column: Sign In Form or Active Session Card */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-gutter-lg">
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  {isAuthenticated
                    ? isMs
                      ? 'Sesi Pembayar Cukai Aktif'
                      : 'Active Taxpayer Session'
                    : mode === 'signin'
                      ? isMs
                        ? 'Log Masuk dengan E-mel & Kata Laluan'
                        : 'Taxpayer Sign In'
                      : isMs
                        ? 'Daftar Akaun Baru'
                        : 'Create Taxpayer Account'}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {isAuthenticated
                    ? user?.email || DEMO_ACCOUNT.email
                    : isMs
                      ? 'Masukkan kelayakan akaun anda atau gunakan akaun demo di sebelah kanan.'
                      : 'Enter your account credentials or use the demo account provided on the right.'}
                </p>
              </div>

              {!isAuthenticated && (
                <div
                  className="inline-flex rounded bg-light-surface-container p-gutter-xs border border-light-outline-variant/50"
                  role="group"
                  aria-label="Auth mode switch"
                >
                  <button
                    type="button"
                    onClick={() => setMode('signin')}
                    className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition duration-state-change ${
                      mode === 'signin'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {isMs ? 'Log Masuk' : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition duration-state-change ${
                      mode === 'register'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {isMs ? 'Daftar' : 'Create Account'}
                  </button>
                </div>
              )}
            </header>

            {!authReady ? (
              <div className="rounded bg-light-surface-container-low/70 p-gutter-md">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {isMs ? 'Menyemak sesi pengesahan...' : 'Checking authentication session...'}
                </p>
              </div>
            ) : isAuthenticated ? (
              <div className="flex flex-col gap-gutter-md">
                {authNotice && (
                  <div className="rounded bg-light-surface-container-low border border-light-outline-variant/60 p-gutter-md font-body text-body-md text-light-on-surface">
                    {authNotice}
                  </div>
                )}

                <div className="rounded bg-light-secondary-container/35 border border-light-secondary/20 p-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {isMs ? 'Nama Pembayar Cukai' : 'Taxpayer Name'}
                    </p>
                    <p className="font-body text-title-md text-light-on-surface">
                      {user?.displayName || profile.fullName}
                    </p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {isMs ? 'E-mel Akaun' : 'Account Email'}
                    </p>
                    <p className="font-mono text-mono-md text-light-on-surface truncate">
                      {user?.email || DEMO_ACCOUNT.email}
                    </p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {isMs ? 'Jenis Sesi' : 'Session Mode'}
                    </p>
                    <p className="font-mono text-mono-sm text-light-secondary">
                      {user
                        ? user.emailVerified
                          ? syncingCloud
                            ? 'Cloud Firestore Syncing...'
                            : 'Cloud Firestore Synced'
                          : 'Firebase Auth (Sandbox Local)'
                        : 'Sandbox Demo Session'}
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
                    <span>{isMs ? 'Teruskan ke Borang YA 2025' : 'Continue to YA 2025 Filing'}</span>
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
              <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
                {mode === 'register' && (
                  <div className="flex flex-col gap-gutter-xs">
                    <label
                      htmlFor="signin-name"
                      className="font-label text-label-md text-light-on-surface"
                    >
                      {isMs ? 'Nama Penuh' : 'Full Name'}
                    </label>
                    <input
                      id="signin-name"
                      type="text"
                      maxLength={120}
                      placeholder="Luqman Hakim"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="signin-email"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    {isMs ? 'Alamat E-mel' : 'Email Address'}
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={DEMO_ACCOUNT.email}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="signin-password"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    {isMs ? 'Kata Laluan' : 'Password'}
                  </label>
                  <div className="relative">
                    <input
                      id="signin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 pr-11 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded text-light-on-surface-variant hover:text-light-on-surface"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="rounded bg-light-error-container text-light-on-error-container p-gutter-md font-body text-body-md text-pretty"
                  >
                    {authError}
                  </div>
                )}

                {authNotice && (
                  <div className="rounded bg-light-secondary-container/40 text-light-on-secondary-container p-gutter-md font-body text-body-md text-pretty">
                    {authNotice}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition duration-state-change disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {mode === 'signin' ? 'login' : 'person_add'}
                  </span>
                  <span className="font-label text-label-lg">
                    {authBusy
                      ? isMs
                        ? 'Memproses...'
                        : 'Authenticating...'
                      : mode === 'signin'
                        ? isMs
                          ? 'Log Masuk ke KiraCukai'
                          : 'Sign In to KiraCukai'
                        : isMs
                          ? 'Cipta Akaun & Log Masuk'
                          : 'Create Account & Sign In'}
                  </span>
                </button>

                <div className="flex items-center gap-gutter-sm py-gutter-xs">
                  <div className="flex-1 h-px bg-light-outline-variant/50" />
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {isMs ? 'atau log masuk pantas dengan' : 'or continue with'}
                  </span>
                  <div className="flex-1 h-px bg-light-outline-variant/50" />
                </div>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignInGoogle}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition duration-state-change disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    account_circle
                  </span>
                  <span className="font-label text-label-lg">
                    {isMs ? 'Log Masuk dengan Google' : 'Sign in with Google'}
                  </span>
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Right Sticky Column: Demo Account Credentials Card (Matches LiveEstimatePanel structure) */}
        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-gutter-lg flex flex-col gap-gutter-md">
          <article className="rounded-lg bg-light-surface-container-lowest/90 backdrop-blur-xl border border-light-outline-variant/70 shadow-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-start justify-between gap-gutter-sm">
              <div>
                <p className="font-label text-label-md text-light-on-surface-variant">
                  {isMs ? 'Kelayakan Kotak Pasir' : 'Sandbox Access'}
                </p>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {isMs ? 'Akaun Demo' : 'Demo Credentials'}
                </h2>
              </div>
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
                DEMO
              </span>
            </header>

            <div className="rounded bg-light-secondary-container/45 border border-light-secondary/20 p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-xs">
                <div>
                  <span className="font-label text-label-sm text-light-on-secondary-container block">
                    {isMs ? 'E-mel Demo' : 'Demo Email'}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface break-all">
                    {DEMO_ACCOUNT.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('email', DEMO_ACCOUNT.email)}
                  className="px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest/80 border border-light-outline-variant/50 font-label text-label-sm text-light-primary hover:bg-light-surface-container shrink-0"
                >
                  {copiedField === 'email' ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-gutter-xs pt-gutter-xs border-t border-light-secondary/15">
                <div>
                  <span className="font-label text-label-sm text-light-on-secondary-container block">
                    {isMs ? 'Kata Laluan Demo' : 'Demo Password'}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface">
                    {DEMO_ACCOUNT.password}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('password', DEMO_ACCOUNT.password)}
                  className="px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest/80 border border-light-outline-variant/50 font-label text-label-sm text-light-primary hover:bg-light-surface-container shrink-0"
                >
                  {copiedField === 'password' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleFillDemo}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-secondary text-light-on-secondary shadow-sm hover:opacity-95 transition duration-state-change disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    content_paste_go
                  </span>
                  <span className="font-label text-label-lg">
                    {isMs ? 'Isi Kelayakan Demo' : 'Fill Demo Credentials'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleDemoQuickLogin}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition duration-state-change disabled:opacity-50"
                >
                  <span className="font-label text-label-lg">
                    {isMs ? 'Log Masuk Akaun Demo Sekarang' : 'Quick Sign In as Demo User'}
                  </span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            )}

            <dl className="flex flex-col gap-gutter-sm text-body-md pt-gutter-sm border-t border-light-outline-variant/40">
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="text-light-on-surface-variant">Taxpayer</dt>
                <dd className="font-label text-label-md text-light-on-surface">
                  {DEMO_ACCOUNT.displayName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="text-light-on-surface-variant">Sandbox TIN</dt>
                <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {DEMO_ACCOUNT.tin}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="text-light-on-surface-variant">Rule Set</dt>
                <dd className="font-mono text-mono-md text-light-primary">YA2025-v1</dd>
              </div>
            </dl>
          </article>
        </aside>
      </div>
    </div>
  );
}
