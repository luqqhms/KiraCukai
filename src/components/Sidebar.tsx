import type { User } from 'firebase/auth';
import { DEMO_ACCOUNT } from '../contexts/FirebaseContext';
import type { TranslationDict } from '../data/i18n';
import type { Language, SidebarRoute, TaxpayerProfile } from '../types/tax';

interface SidebarProps {
  route: SidebarRoute;
  onSelectRoute: (route: SidebarRoute) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  profile: TaxpayerProfile;
  unreadNotifications: number;
  t: TranslationDict;
  user: User | null;
  demoSession: boolean;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  syncingCloud: boolean;
  onSignInGoogle: () => void;
  onSignOut: () => void;
}

export function Sidebar({
  route,
  onSelectRoute,
  lang,
  onChangeLang,
  profile,
  unreadNotifications,
  t,
  user,
  demoSession,
  authReady,
  authBusy,
  authError,
  syncingCloud,
  onSignInGoogle,
  onSignOut,
}: SidebarProps) {
  const navItems: Array<{
    id: SidebarRoute;
    icon: string;
    label: string;
    pill?: string;
    badge?: number;
  }> = [
    { id: 'dashboard', icon: 'dashboard', label: t.navDashboard },
    {
      id: 'sign-in',
      icon: 'account_circle',
      label: t.navSignIn,
      pill: user ? 'CLOUD' : demoSession ? 'DEMO' : undefined,
    },
    { id: 'profile', icon: 'badge', label: t.navProfile },
    { id: 'income', icon: 'payments', label: t.navIncome },
    { id: 'filing', icon: 'receipt_long', label: t.navFiling, pill: 'BE' },
    { id: 'review', icon: 'summarize', label: t.navReview },
    { id: 'submit', icon: 'send', label: t.navSubmit },
    { id: 'ea-prefill', icon: 'fact_check', label: t.navEA },
    { id: 'documents', icon: 'folder_open', label: t.navDocs },
    {
      id: 'notifications',
      icon: 'notifications',
      label: t.navAlerts,
      badge: unreadNotifications,
    },
  ];

  const activeEmail = user?.email || (demoSession ? DEMO_ACCOUNT.email : null);

  return (
    <aside className="no-print w-full lg:w-64 shrink-0 bg-light-surface-container-lowest/75 backdrop-blur-md border-b lg:border-b-0 lg:border-r border-light-outline-variant/60 flex flex-col justify-between p-gutter-lg gap-gutter-lg">
      <div className="flex flex-col gap-gutter-lg">
        {/* Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectRoute('filing')}
          className="flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
        >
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
        </button>

        {/* Taxpayer Identity Card */}
        <div className="rounded-md bg-light-surface-container-low/80 backdrop-blur-md border border-light-outline-variant/60 p-gutter-sm flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-xs">
            <p className="font-label text-label-md text-light-on-surface truncate">
              {profile.fullName}
            </p>
            <span className="font-label text-label-sm px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
              {profile.roleLabel}
            </span>
          </div>
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            TIN {profile.tin}
          </p>
          <p className="font-label text-label-sm text-light-on-surface-variant">
            {profile.residencyStatus} · {profile.residencyDays} days ({profile.residencyRule})
          </p>

          {/* Account Status & Sign Out */}
          <div className="pt-gutter-xs mt-gutter-xs border-t border-light-outline-variant/40 flex flex-col gap-gutter-xs">
            {!authReady ? (
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {lang === 'ms' ? 'Menyemak akaun...' : 'Checking account...'}
              </span>
            ) : activeEmail ? (
              <div className="flex flex-col gap-gutter-xs">
                <p
                  className="font-label text-label-sm text-light-secondary truncate"
                  title={activeEmail}
                >
                  {syncingCloud
                    ? lang === 'ms'
                      ? 'Menyegerakkan...'
                      : 'Syncing...'
                    : activeEmail}
                </p>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignOut}
                  className="w-full px-gutter-sm py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition duration-state-change disabled:opacity-50"
                >
                  {lang === 'ms' ? 'Log Keluar' : 'Sign Out'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignInGoogle}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition duration-state-change disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  login
                </span>
                <span>{lang === 'ms' ? 'Log Masuk Google' : 'Sign in with Google'}</span>
              </button>
            )}
            {authError && (
              <p className="font-label text-label-sm text-light-error text-pretty">{authError}</p>
            )}
          </div>
        </div>

        {/* Role-Filtered Navigation */}
        <nav
          aria-label="Taxpayer navigation"
          className="flex flex-row lg:flex-col gap-gutter-xs overflow-x-auto pb-gutter-xs lg:pb-0"
        >
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectRoute(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded text-left transition duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <span className="flex items-center gap-gutter-sm">
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      active ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg">{item.label}</span>
                </span>
                {item.pill && (
                  <span
                    className={`font-label text-label-sm px-gutter-sm py-0.5 rounded-full ${
                      active
                        ? 'bg-light-primary-container text-light-on-primary'
                        : 'bg-light-surface-variant text-light-on-surface-variant'
                    }`}
                  >
                    {item.pill}
                  </span>
                )}
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    role="status"
                    className={`inline-flex items-center justify-center min-w-[24px] h-6 px-gutter-sm rounded-full ${
                      active
                        ? 'bg-light-primary-container text-light-on-primary'
                        : 'bg-light-primary text-light-on-primary'
                    }`}
                  >
                    <span className="font-label text-label-md">{item.badge}</span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Language & Agent Info Footer */}
      <div className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant/50">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {t.languageLabel}
          </span>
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
        </div>
        <div className="text-light-on-surface-variant">
          <p className="font-label text-label-sm">NRIC: {profile.nricMasked}</p>
          <p className="font-label text-label-sm">Agent: {profile.authorisedAgent}</p>
        </div>
      </div>
    </aside>
  );
}
