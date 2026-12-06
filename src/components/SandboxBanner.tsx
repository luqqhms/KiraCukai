import type { TranslationDict } from '../data/i18n';

interface SandboxBannerProps {
  t: TranslationDict;
}

export function SandboxBanner({ t }: SandboxBannerProps) {
  return (
    <div
      role="region"
      aria-label="Sandbox environment notice"
      className="no-print w-full bg-light-tertiary-container text-light-on-tertiary-container px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md z-30"
    >
      <div className="flex items-center gap-gutter-sm">
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          science
        </span>
        <p className="font-label text-label-lg">{t.sandboxBanner}</p>
      </div>
      <span className="font-mono text-mono-sm">ENV: SANDBOX · UTC+8</span>
    </div>
  );
}
