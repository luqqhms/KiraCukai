import { useEffect, useMemo, useRef, useState } from 'react';
import { FilingWorkspace } from './components/FilingWorkspace';
import { SandboxBanner } from './components/SandboxBanner';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/views/DashboardView';
import { DocumentsView } from './components/views/DocumentsView';
import { EaPrefillView } from './components/views/EaPrefillView';
import { IncomeView } from './components/views/IncomeView';
import { NotificationsView } from './components/views/NotificationsView';
import { ProfileView } from './components/views/ProfileView';
import { ReviewView } from './components/views/ReviewView';
import { SignInView } from './components/views/SignInView';
import { SubmitView } from './components/views/SubmitView';
import { useFirebaseAuth } from './contexts/FirebaseContext';
import { I18N } from './data/i18n';
import { INITIAL_STATE } from './data/initialData';
import {
  bootstrapAndLoadUserWorkspace,
  createDocumentReceipt,
  createNewRevisionFiling,
  markAllNotificationsReadDoc,
  removeDocumentReceipt,
  saveFilingDraftDoc,
  saveLanguagePref,
  saveProfileDoc,
  setNotificationReadState,
  submitFilingDoc,
} from './services/firestoreService';
import type {
  AppState,
  DocumentReceipt,
  FilingStep,
  IncomeValues,
  Language,
  ReliefClaims,
  SidebarRoute,
  TaxpayerProfile,
} from './types/tax';
import { computeTax } from './utils/taxEngine';

const STORAGE_KEY = 'kiracukai_ya2025_sandbox_v1';

function loadLocalState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: { ...INITIAL_STATE.profile, ...(parsed.profile ?? {}) },
      income: { ...INITIAL_STATE.income, ...(parsed.income ?? {}) },
      reliefs: { ...INITIAL_STATE.reliefs, ...(parsed.reliefs ?? {}) },
      submission: { ...INITIAL_STATE.submission, ...(parsed.submission ?? {}) },
      documents: Array.isArray(parsed.documents) ? parsed.documents : INITIAL_STATE.documents,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : INITIAL_STATE.notifications,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const {
    user,
    demoSession,
    isAuthenticated,
    authReady,
    authBusy,
    authError,
    authNotice,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    signOutUser,
  } = useFirebaseAuth();

  const [state, setState] = useState<AppState>(loadLocalState);
  const [activeFilingId, setActiveFilingId] = useState<string>('ya2025');
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [asyncError, setAsyncError] = useState<Error | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const filingDirtyRef = useRef(false);
  const wasAuthenticatedRef = useRef(false);
  const isCloudVerified = Boolean(authReady && user && user.emailVerified);

  // Surface async Firestore errors to React ErrorBoundary
  if (asyncError) {
    throw asyncError;
  }

  const t = I18N[state.lang];

  const comp = useMemo(
    () => computeTax(state.income, state.reliefs, state.profile),
    [state.income, state.reliefs, state.profile]
  );

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  // Navigate to YA 2025 Filing automatically upon transitioning from signed-out to signed-in
  useEffect(() => {
    if (isAuthenticated && !wasAuthenticatedRef.current) {
      setState((prev) => ({
        ...prev,
        route: prev.route === 'sign-in' ? 'filing' : prev.route,
      }));
    }
    wasAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

  // Persist local fallback when not using verified Firestore sync
  useEffect(() => {
    if (!isCloudVerified) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore storage quota errors in sandboxed frames
      }
    }
  }, [state, isCloudVerified]);

  // Load workspace from Firestore once authenticated & email verified
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      filingDirtyRef.current = false;
      setState(loadLocalState());
      return;
    }
    if (!user.emailVerified) return;

    let cancelled = false;
    setSyncingCloud(true);

    bootstrapAndLoadUserWorkspace(user)
      .then((loaded) => {
        if (cancelled) return;
        filingDirtyRef.current = false;
        setActiveFilingId(loaded.activeFilingId);
        setState((prev) => ({
          ...prev,
          lang: loaded.lang,
          profile: loaded.profile,
          step: loaded.step,
          income: loaded.income,
          reliefs: loaded.reliefs,
          submission: {
            status: loaded.status,
            declaredAccurate: loaded.declaredAccurate,
            submittedAt: loaded.submittedAt,
            acknowledgementId: loaded.acknowledgementId,
          },
          documents: loaded.documents,
          notifications: loaded.notifications,
        }));
      })
      .catch((err) => {
        if (!cancelled) {
          setAsyncError(err instanceof Error ? err : new Error(String(err)));
        }
      })
      .finally(() => {
        if (!cancelled) setSyncingCloud(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Debounced Firestore sync for filing draft edits (>= 1.2s, never on keystrokes)
  useEffect(() => {
    if (!isCloudVerified || !user || !filingDirtyRef.current) return;
    if (state.submission.status === 'SUBMITTED (SANDBOX)') return;

    const timer = window.setTimeout(() => {
      filingDirtyRef.current = false;
      saveFilingDraftDoc(user.uid, activeFilingId, {
        step: state.step,
        income: state.income,
        reliefs: state.reliefs,
        declaredAccurate: state.submission.declaredAccurate,
      }).catch((err) => {
        setAsyncError(err instanceof Error ? err : new Error(String(err)));
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [
    isCloudVerified,
    user,
    activeFilingId,
    state.step,
    state.income,
    state.reliefs,
    state.submission.declaredAccurate,
    state.submission.status,
  ]);

  const showSaveToast = (msg?: string) => {
    setSaveFeedback(msg ?? t.savedToast);
    window.setTimeout(() => setSaveFeedback(null), 2600);
  };

  const handleSaveDraft = () => {
    const now = new Date().toLocaleTimeString('en-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setState((prev) => ({ ...prev, lastSavedAt: now }));

    if (isCloudVerified && user && state.submission.status !== 'SUBMITTED (SANDBOX)') {
      filingDirtyRef.current = false;
      saveFilingDraftDoc(user.uid, activeFilingId, {
        step: state.step,
        income: state.income,
        reliefs: state.reliefs,
        declaredAccurate: state.submission.declaredAccurate,
      })
        .then(() => showSaveToast(`Saved to Firestore (${now})`))
        .catch((err) => setAsyncError(err instanceof Error ? err : new Error(String(err))));
    } else {
      showSaveToast(`${t.savedToast} (${now})`);
    }
  };

  const handleSaveProfile = () => {
    const now = new Date().toLocaleTimeString('en-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    if (isCloudVerified && user) {
      saveProfileDoc(user.uid, state.profile)
        .then(() => showSaveToast(`Profile synced (${now})`))
        .catch((err) => setAsyncError(err instanceof Error ? err : new Error(String(err))));
    } else {
      showSaveToast(`${t.savedToast} (${now})`);
    }
  };

  const handleChangeLang = (lang: Language) => {
    setState((prev) => ({ ...prev, lang }));
    if (isCloudVerified && user) {
      saveLanguagePref(user.uid, lang).catch((err) =>
        setAsyncError(err instanceof Error ? err : new Error(String(err)))
      );
    }
  };

  const handleSelectRoute = (route: SidebarRoute) => {
    setState((prev) => ({ ...prev, route }));
  };

  const handleSelectStep = (step: FilingStep) => {
    if (state.submission.status !== 'SUBMITTED (SANDBOX)') {
      filingDirtyRef.current = true;
    }
    setState((prev) => ({ ...prev, route: 'filing', step }));
  };

  const handleChangeProfile = (patch: Partial<TaxpayerProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const handleChangeIncome = (patch: Partial<IncomeValues>) => {
    filingDirtyRef.current = true;
    setState((prev) => ({
      ...prev,
      income: { ...prev.income, ...patch, eaPrefillApplied: false },
    }));
  };

  const handleChangeReliefs = (patch: Partial<ReliefClaims>) => {
    filingDirtyRef.current = true;
    setState((prev) => ({
      ...prev,
      reliefs: { ...prev.reliefs, ...patch },
    }));
  };

  const handleApplyEaPrefill = () => {
    filingDirtyRef.current = true;
    setState((prev) => ({
      ...prev,
      income: {
        ...prev.income,
        employmentRM: 120000,
        bonusAllowanceRM: 0,
        pcbPaidRM: 6600,
        eaPrefillApplied: true,
      },
      reliefs: {
        ...prev.reliefs,
        epfRM: 13200,
        socsoEisRM: 504,
      },
      route: 'filing',
      step: 3,
    }));
    showSaveToast('EA Pre-fill synced');
  };

  const handleToggleDeclared = (checked: boolean) => {
    filingDirtyRef.current = true;
    setState((prev) => ({
      ...prev,
      submission: { ...prev.submission, declaredAccurate: checked },
    }));
  };

  const handleSubmitSandbox = () => {
    const stamp = new Date().toLocaleString('en-MY', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const ack = `ACK-YA2025-${Math.floor(100000 + Math.random() * 900000)}`;
    filingDirtyRef.current = false;

    setState((prev) => ({
      ...prev,
      submission: {
        ...prev.submission,
        status: 'SUBMITTED (SANDBOX)',
        submittedAt: stamp,
        acknowledgementId: ack,
      },
    }));

    if (isCloudVerified && user) {
      submitFilingDoc(user.uid, activeFilingId, {
        step: 5,
        income: state.income,
        reliefs: state.reliefs,
        submittedAt: stamp,
        acknowledgementId: ack,
      }).catch((err) => setAsyncError(err instanceof Error ? err : new Error(String(err))));
    }
  };

  const handleReopenDraft = () => {
    if (isCloudVerified && user) {
      createNewRevisionFiling(user.uid, state.income, state.reliefs)
        .then((newId) => {
          setActiveFilingId(newId);
          filingDirtyRef.current = false;
          setState((prev) => ({
            ...prev,
            submission: {
              status: 'DRAFT ESTIMATE',
              submittedAt: null,
              acknowledgementId: null,
              declaredAccurate: false,
            },
            step: 3,
          }));
        })
        .catch((err) => setAsyncError(err instanceof Error ? err : new Error(String(err))));
    } else {
      setState((prev) => ({
        ...prev,
        submission: {
          status: 'DRAFT ESTIMATE',
          submittedAt: null,
          acknowledgementId: null,
          declaredAccurate: false,
        },
        step: 3,
      }));
    }
  };

  const handleAddDocument = (docItem: DocumentReceipt) => {
    if (isCloudVerified && user) {
      createDocumentReceipt(user.uid, docItem)
        .then((saved) => {
          setState((prev) => ({
            ...prev,
            documents: [saved, ...prev.documents],
          }));
        })
        .catch((err) => setAsyncError(err instanceof Error ? err : new Error(String(err))));
    } else {
      setState((prev) => ({
        ...prev,
        documents: [docItem, ...prev.documents],
      }));
    }
  };

  const handleDeleteDocument = (docId: string) => {
    if (isCloudVerified && user) {
      removeDocumentReceipt(user.uid, docId)
        .then(() => {
          setState((prev) => ({
            ...prev,
            documents: prev.documents.filter((d) => d.id !== docId),
          }));
        })
        .catch((err) => setAsyncError(err instanceof Error ? err : new Error(String(err))));
    } else {
      setState((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== docId),
      }));
    }
  };

  const handleToggleNotificationRead = (id: string) => {
    const target = state.notifications.find((n) => n.id === id);
    const nextRead = target ? !target.read : true;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: nextRead } : n
      ),
    }));
    if (isCloudVerified && user) {
      setNotificationReadState(user.uid, id, nextRead).catch((err) =>
        setAsyncError(err instanceof Error ? err : new Error(String(err)))
      );
    }
  };

  const handleMarkAllRead = () => {
    const unreadIds = state.notifications.filter((n) => !n.read).map((n) => n.id);
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    if (isCloudVerified && user && unreadIds.length > 0) {
      markAllNotificationsReadDoc(user.uid, unreadIds).catch((err) =>
        setAsyncError(err instanceof Error ? err : new Error(String(err)))
      );
    }
  };

  // Gate 1: Auth loading check
  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col">
        <SandboxBanner t={t} />
        <main className="flex-1 flex items-center justify-center p-gutter-lg">
          <div className="rounded-lg bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-xl flex items-center gap-gutter-md">
            <span className="material-symbols-outlined text-[24px] text-light-primary" aria-hidden="true">
              account_balance
            </span>
            <p className="font-body text-body-lg text-light-on-surface">
              {state.lang === 'ms' ? 'Memuatkan sesi KiraCukai...' : 'Loading KiraCukai session...'}
            </p>
          </div>
        </main>
      </div>
    );
  }

  // Gate 2: Require Sign In first before entering the KiraCukai workspace
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <SandboxBanner t={t} />
        <main className="flex-1 flex flex-col justify-center">
          <SignInView
            standaloneGate
            user={user}
            demoSession={demoSession}
            isAuthenticated={isAuthenticated}
            authReady={authReady}
            authBusy={authBusy}
            authError={authError}
            authNotice={authNotice}
            syncingCloud={syncingCloud}
            lang={state.lang}
            profile={state.profile}
            onChangeLang={handleChangeLang}
            onSignInGoogle={signInWithGoogle}
            onSignInEmail={signInWithEmail}
            onRegisterEmail={registerWithEmail}
            onSignOut={signOutUser}
            onNavigateRoute={handleSelectRoute}
          />
        </main>
      </div>
    );
  }

  // Authenticated KiraCukai Application Shell
  return (
    <div className="min-h-screen flex flex-col">
      <SandboxBanner t={t} />

      <div className="flex-1 flex flex-col lg:flex-row">
        <Sidebar
          route={state.route}
          onSelectRoute={handleSelectRoute}
          lang={state.lang}
          onChangeLang={handleChangeLang}
          profile={state.profile}
          unreadNotifications={unreadNotifications}
          t={t}
          user={user}
          demoSession={demoSession}
          authReady={authReady}
          authBusy={authBusy}
          authError={authError}
          syncingCloud={syncingCloud}
          onSignInGoogle={signInWithGoogle}
          onSignOut={signOutUser}
        />

        <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-7xl mx-auto w-full">
          {state.route === 'filing' && (
            <FilingWorkspace
              state={state}
              comp={comp}
              t={t}
              saveFeedback={saveFeedback}
              isCloudSignedIn={isCloudVerified}
              onSaveDraft={handleSaveDraft}
              onSelectStep={handleSelectStep}
              onChangeProfile={handleChangeProfile}
              onChangeIncome={handleChangeIncome}
              onChangeReliefs={handleChangeReliefs}
              onApplyEaPrefill={handleApplyEaPrefill}
              onToggleDeclared={handleToggleDeclared}
              onSubmitSandbox={handleSubmitSandbox}
              onReopenDraft={handleReopenDraft}
              onNavigateRoute={handleSelectRoute}
            />
          )}

          {state.route === 'dashboard' && (
            <DashboardView
              state={state}
              comp={comp}
              onGoFiling={handleSelectStep}
              onNavigateRoute={handleSelectRoute}
            />
          )}

          {state.route === 'sign-in' && (
            <SignInView
              user={user}
              demoSession={demoSession}
              isAuthenticated={isAuthenticated}
              authReady={authReady}
              authBusy={authBusy}
              authError={authError}
              authNotice={authNotice}
              syncingCloud={syncingCloud}
              lang={state.lang}
              profile={state.profile}
              onChangeLang={handleChangeLang}
              onSignInGoogle={signInWithGoogle}
              onSignInEmail={signInWithEmail}
              onRegisterEmail={registerWithEmail}
              onSignOut={signOutUser}
              onNavigateRoute={handleSelectRoute}
            />
          )}

          {state.route === 'profile' && (
            <ProfileView
              profile={state.profile}
              comp={comp}
              lang={state.lang}
              onChangeProfile={handleChangeProfile}
              onSaveProfile={handleSaveProfile}
              onNavigateRoute={handleSelectRoute}
              saveFeedback={saveFeedback}
            />
          )}

          {state.route === 'income' && (
            <IncomeView
              profile={state.profile}
              income={state.income}
              comp={comp}
              status={state.submission.status}
              lang={state.lang}
              t={t}
              saveFeedback={saveFeedback}
              onSaveDraft={handleSaveDraft}
              onChangeIncome={handleChangeIncome}
              onApplyEaPrefill={handleApplyEaPrefill}
              onNavigateRoute={handleSelectRoute}
            />
          )}

          {state.route === 'review' && (
            <ReviewView
              profile={state.profile}
              comp={comp}
              status={state.submission.status}
              lang={state.lang}
              t={t}
              saveFeedback={saveFeedback}
              onSaveDraft={handleSaveDraft}
              onNavigateRoute={handleSelectRoute}
            />
          )}

          {state.route === 'submit' && (
            <SubmitView
              profile={state.profile}
              comp={comp}
              submission={state.submission}
              documentCount={state.documents.length}
              isCloudSignedIn={isCloudVerified}
              lang={state.lang}
              t={t}
              onToggleDeclared={handleToggleDeclared}
              onSubmitSandbox={handleSubmitSandbox}
              onReopenDraft={handleReopenDraft}
              onNavigateRoute={handleSelectRoute}
            />
          )}

          {state.route === 'ea-prefill' && (
            <EaPrefillView
              profile={state.profile}
              income={state.income}
              reliefs={state.reliefs}
              onSyncEaToFiling={handleApplyEaPrefill}
            />
          )}

          {state.route === 'documents' && (
            <DocumentsView
              documents={state.documents}
              onAddDocument={handleAddDocument}
              onDeleteDocument={handleDeleteDocument}
            />
          )}

          {state.route === 'notifications' && (
            <NotificationsView
              notifications={state.notifications}
              lang={state.lang}
              onToggleRead={handleToggleNotificationRead}
              onMarkAllRead={handleMarkAllRead}
              onNavigateRoute={handleSelectRoute}
            />
          )}
        </main>
      </div>
    </div>
  );
}
