import { HelpDialog, ThemeToggle } from './Controls.jsx';

export default function Shell({ children, isDark, onThemeChange, actions, activePath }) {
  const links = actions ? [{ path: '/', label: 'Event Home' }, ...actions] : [];
  return (
    <div className="shell" data-theme={isDark ? 'dark' : 'light'}>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="shell__header">
        <div className="container header-content">
          <span className="wordmark">
            <span className="wordmark__mark" aria-hidden="true">F</span>
            FanMate
          </span>
          <div className="header-controls">
            <ThemeToggle checked={isDark} onChange={onThemeChange} />
            {!actions && (
              <HelpDialog title="FanMate help">
                <p>Open your original invitation to request a sign-in link for your event.</p>
                <p>If you can’t find your invitation or access has ended, contact the organizer.</p>
              </HelpDialog>
            )}
          </div>
        </div>
        {links.length > 0 && (
          <nav className="container event-nav" aria-label="Event navigation">
            {links.map(({ path, label }) => (
              <a key={path} href={path} aria-current={activePath === path ? 'page' : undefined}>
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>
      <main id="main-content" className="container shell__main" tabIndex={-1}>
        {children}
      </main>
      <footer className="shell__footer">
        <div className="container">FanMate · Game day companion</div>
      </footer>
    </div>
  );
}
