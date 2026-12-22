import Icon from "./Icon";

export default function Header({
  currentScreen,
  theme,
  soundEnabled,
  bookmarkCount,
  onNavigateHome,
  onOpenBookmarks,
  onToggleTheme,
  onToggleSound,
}) {
  const isDark = theme === "dark";

  return (
    <header className="app-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={onNavigateHome}
          aria-label="DevPulse Quiz Home"
        >
          <span className="brand-logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <defs>
                <linearGradient id="navBrandGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#0ea5e9" />
                </linearGradient>
              </defs>
              <rect width="32" height="32" rx="9" fill="url(#navBrandGrad)" />
              <path
                d="M11.5 12.25C11.5 9.9 13.45 8 16 8C18.55 8 20.5 9.75 20.5 12C20.5 13.8 19.3 14.9 17.75 15.7C16.55 16.3 16 17 16 18.5V19.5"
                stroke="#ffffff"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="23.75" r="1.5" fill="#ffffff" />
            </svg>
          </span>
          <span className="brand-text">
            <span className="brand-name">DevPulse</span>
            <span className="brand-tag">Quiz Studio</span>
          </span>
        </button>

        <div className="header-actions">
          {currentScreen !== "home" && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onNavigateHome}
              aria-label="Back to Dashboard"
            >
              <Icon name="home" />
              <span className="nav-label">Dashboard</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onOpenBookmarks}
            aria-label={`Saved Bookmarks (${bookmarkCount})`}
          >
            <Icon name={bookmarkCount > 0 ? "bookmarkFilled" : "bookmark"} />
            <span className="nav-label">Saved</span>
            {bookmarkCount > 0 && <span className="nav-count">{bookmarkCount}</span>}
          </button>

          <button
            type="button"
            className="icon-toggle"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            aria-pressed={soundEnabled}
            title={soundEnabled ? "Sound On" : "Sound Off"}
          >
            <Icon name={soundEnabled ? "volumeOn" : "volumeOff"} />
          </button>

          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={isDark}
          >
            <Icon name={isDark ? "sun" : "moon"} />
            <span className="theme-toggle-label">{isDark ? "Light" : "Dark"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
