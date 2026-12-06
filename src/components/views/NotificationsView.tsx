import type { Language, NotificationItem, SidebarRoute } from '../../types/tax';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  lang: Language;
  onToggleRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigateRoute: (route: SidebarRoute) => void;
}

export function NotificationsView({
  notifications,
  lang,
  onToggleRead,
  onMarkAllRead,
  onNavigateRoute,
}: NotificationsViewProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex flex-col gap-gutter-lg max-w-4xl">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            {lang === 'ms' ? 'Notifikasi & Makluman' : 'Notifications & Advisories'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {unreadCount} unread items · YA 2025 regulatory updates and pre-fill notices.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition duration-state-change"
          >
            {lang === 'ms' ? 'Tandakan Semua Dibaca' : 'Mark All Read'}
          </button>
        )}
      </header>

      <div className="flex flex-col gap-gutter-md">
        {notifications.map((n) => {
          const title = lang === 'ms' ? n.titleMs : n.titleEn;
          const body = lang === 'ms' ? n.bodyMs : n.bodyEn;
          const icon =
            n.type === 'success' ? 'verified' : n.type === 'warning' ? 'schedule' : 'info';

          return (
            <article
              key={n.id}
              className={`rounded-lg border p-gutter-lg flex flex-col gap-gutter-sm transition duration-state-change ${
                n.read
                  ? 'bg-light-surface-container-lowest/60 border-light-outline-variant/40'
                  : 'bg-light-surface-container-lowest/95 border-light-primary/30 shadow-sm'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                <div className="flex items-start gap-gutter-sm">
                  <span
                    className={`material-symbols-outlined text-[22px] mt-0.5 ${
                      n.type === 'success'
                        ? 'text-light-secondary'
                        : n.type === 'warning'
                          ? 'text-warning'
                          : 'text-light-primary'
                    }`}
                    aria-hidden="true"
                  >
                    {icon}
                  </span>
                  <div>
                    <h2 className="font-body text-title-md text-light-on-surface">{title}</h2>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant">
                      {n.timestamp} · {n.read ? 'Read' : 'Unread'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => onNavigateRoute(n.targetRoute)}
                    className="px-gutter-sm py-gutter-xs rounded bg-light-surface-container-low text-light-primary font-label text-label-md hover:bg-light-surface-container"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleRead(n.id)}
                    className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:text-light-on-surface"
                  >
                    {n.read ? 'Mark Unread' : 'Mark Read'}
                  </button>
                </div>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">{body}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
