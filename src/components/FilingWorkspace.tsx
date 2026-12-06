import type { TranslationDict } from '../data/i18n';
import type {
  AppState,
  FilingStep,
  IncomeValues,
  ReliefClaims,
  SidebarRoute,
  TaxComputationResult,
  TaxpayerProfile,
} from '../types/tax';
import { LiveEstimatePanel } from './LiveEstimatePanel';
import { IncomeStep } from './steps/IncomeStep';
import { ProfileStep } from './steps/ProfileStep';
import { ReliefsStep } from './steps/ReliefsStep';
import { ReviewStep } from './steps/ReviewStep';
import { SubmitStep } from './steps/SubmitStep';

interface FilingWorkspaceProps {
  state: AppState;
  comp: TaxComputationResult;
  t: TranslationDict;
  saveFeedback: string | null;
  isCloudSignedIn: boolean;
  onSaveDraft: () => void;
  onSelectStep: (step: FilingStep) => void;
  onChangeProfile: (patch: Partial<TaxpayerProfile>) => void;
  onChangeIncome: (patch: Partial<IncomeValues>) => void;
  onChangeReliefs: (patch: Partial<ReliefClaims>) => void;
  onApplyEaPrefill: () => void;
  onToggleDeclared: (checked: boolean) => void;
  onSubmitSandbox: () => void;
  onReopenDraft: () => void;
  onNavigateRoute: (route: SidebarRoute) => void;
}

export function FilingWorkspace({
  state,
  comp,
  t,
  saveFeedback,
  isCloudSignedIn,
  onSaveDraft,
  onSelectStep,
  onChangeProfile,
  onChangeIncome,
  onChangeReliefs,
  onApplyEaPrefill,
  onToggleDeclared,
  onSubmitSandbox,
  onReopenDraft,
  onNavigateRoute,
}: FilingWorkspaceProps) {
  const isSubmitted = state.submission.status === 'SUBMITTED (SANDBOX)';
  const parentReceiptCount = state.documents.filter(
    (d) => d.categoryCode === 'PARENT_MEDICAL'
  ).length;

  const steps: Array<{ id: FilingStep; label: string; icon: string }> = [
    { id: 1, label: t.stepProfile, icon: 'check_circle' },
    { id: 2, label: t.stepIncome, icon: 'check_circle' },
    { id: 3, label: t.stepReliefs, icon: 'tune' },
    { id: 4, label: t.stepReview, icon: 'summarize' },
    { id: 5, label: t.stepSubmit, icon: 'send' },
  ];

  const handlePrimaryPanelAction = () => {
    if (state.step === 1) onSelectStep(2);
    else if (state.step === 2) onSelectStep(3);
    else if (state.step === 3) onSelectStep(4);
    else if (state.step === 4) onSelectStep(5);
    else if (isSubmitted) window.print();
    else onSelectStep(4);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header + Context */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {t.pageTitle}
            </h1>
            <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              {state.profile.residencyStatus === 'Resident'
                ? 'Form BE · Resident'
                : 'Form M · Non-Resident'}
            </span>
            <span
              role="status"
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full ${
                isSubmitted
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'bg-light-surface-variant text-light-on-surface-variant'
              }`}
            >
              <span className="font-label text-label-md">{state.submission.status}</span>
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {t.pageSubtitle}
          </p>
        </div>

        <div className="no-print flex items-center gap-gutter-sm shrink-0">
          {saveFeedback && (
            <span className="font-label text-label-sm text-light-secondary" role="status">
              {saveFeedback}
            </span>
          )}
          <button
            type="button"
            onClick={onSaveDraft}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest/80 backdrop-blur-md text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition duration-state-change"
          >
            <span className="font-label text-label-lg">{t.saveDraft}</span>
          </button>
        </div>
      </header>

      {/* 5-Step Filing Stepper */}
      <section
        aria-label="Filing progress"
        className="no-print rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-md"
      >
        <ol className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
          {steps.map((s) => {
            const isActive = state.step === s.id;
            const isCompleted = s.id < state.step || isSubmitted;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onSelectStep(s.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`w-full flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-left transition duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : isCompleted
                        ? 'bg-light-secondary-container/40 text-light-on-secondary-container hover:bg-light-secondary-container/60'
                        : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {isCompleted && !isActive ? 'check_circle' : s.icon}
                  </span>
                  <span className="font-label text-label-md truncate">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-8">
          {state.step === 1 && (
            <ProfileStep
              profile={state.profile}
              readOnly={isSubmitted}
              onChangeProfile={onChangeProfile}
              onGoStep={onSelectStep}
            />
          )}
          {state.step === 2 && (
            <IncomeStep
              profile={state.profile}
              income={state.income}
              readOnly={isSubmitted}
              onChangeIncome={onChangeIncome}
              onApplyEaPrefill={onApplyEaPrefill}
              onGoStep={onSelectStep}
            />
          )}
          {state.step === 3 && (
            <ReliefsStep
              profile={state.profile}
              income={state.income}
              reliefs={state.reliefs}
              comp={comp}
              parentReceiptCount={parentReceiptCount}
              readOnly={isSubmitted}
              t={t}
              onChangeReliefs={onChangeReliefs}
              onNavigateRoute={onNavigateRoute}
            />
          )}
          {state.step === 4 && (
            <ReviewStep profile={state.profile} comp={comp} onGoStep={onSelectStep} />
          )}
          {state.step === 5 && (
            <SubmitStep
              profile={state.profile}
              comp={comp}
              submission={state.submission}
              isCloudSignedIn={isCloudSignedIn}
              onToggleDeclared={onToggleDeclared}
              onSubmitSandbox={onSubmitSandbox}
              onReopenDraft={onReopenDraft}
              onGoStep={onSelectStep}
            />
          )}
        </div>

        <LiveEstimatePanel
          comp={comp}
          lang={state.lang}
          t={t}
          step={state.step}
          status={state.submission.status}
          onPrimaryAction={handlePrimaryPanelAction}
        />
      </div>
    </div>
  );
}
