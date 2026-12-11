import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from 'react-error-boundary';

import App from './App.jsx';
import { readThemePreference } from './components/themePreference.js';
import './styles.css';
import './pages/eventAccess.css';

const initialDarkMode = readThemePreference(window);

function AppFallback({ resetErrorBoundary }) {
  return (
    <div className="shell" data-theme={initialDarkMode ? 'dark' : 'light'}>
      <main className="container shell__main">
        <div role="alert">
          <h1>FanMate couldn’t load</h1>
          <p>Try opening the app again.</p>
        </div>
        <button type="button" className="button button--primary" onClick={resetErrorBoundary}>
          Try again
        </button>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary FallbackComponent={AppFallback}>
      <App initialDarkMode={initialDarkMode} pathname={window.location.pathname} />
    </ErrorBoundary>
  </StrictMode>,
);
