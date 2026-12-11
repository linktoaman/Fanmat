import { HelpDialog, ThemeToggle } from './Controls.jsx';

export default function Shell({ children, isDark, onThemeChange }) {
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
            <HelpDialog title="FanMate help">
              <p>Use the link in your invitation to access your event.</p>
              <p>
                If a connection check fails, check your internet connection and try again.
                A successful check only confirms that the app can reach its API.
              </p>
            </HelpDialog>
          </div>
        </div>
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
