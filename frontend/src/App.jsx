import { useEffect, useState } from 'react';

import { availableActions, getEvent } from './access/eventApi.js';
import { Button, Card } from './components/Controls.jsx';
import Shell from './components/Shell.jsx';
import { saveThemePreference } from './components/themePreference.js';
import EventHome from './pages/EventHome.jsx';
import Invitation from './pages/Invitation.jsx';

function AccessStatus({ status, onRetry }) {
  if (status === 'loading') {
    return <p role="status">Checking event access…</p>;
  }
  if (status === 'blocked') {
    return (
      <>
        <section className="hero" aria-labelledby="access-heading">
          <p className="eyebrow">Private event access</p>
          <h1 id="access-heading">Sign in to FanMate</h1>
          <p>Your event is only available to invited guests and authorized event staff.</p>
        </section>
        <Card className="access-panel" aria-labelledby="recovery-heading">
          <h2 id="recovery-heading">Looking for your event?</h2>
          <p>Open your original invitation. If your access has expired, contact the organizer.</p>
          <a className="button button--secondary" href="/invite">Invitation help</a>
        </Card>
      </>
    );
  }
  return (
    <Card className="access-panel" aria-labelledby="connection-heading">
      <h1 id="connection-heading">Event access couldn’t be checked</h1>
      <p role="alert">Check your internet connection and try again.</p>
      <Button variant="secondary" onClick={onRetry}>Try again</Button>
    </Card>
  );
}

function EventExperience({ pathname, shellProps }) {
  const [access, setAccess] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getEvent(signal).then((event) => {
      if (!signal.aborted) {
        setAccess({ status: 'ready', event });
      }
    }, (error) => {
      if (!signal.aborted) {
        const blocked = [401, 403, 410].includes(error.status);
        setAccess({ status: blocked ? 'blocked' : 'unavailable' });
      }
    });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setAccess({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  }

  const { status, event } = access;
  if (status !== 'ready') {
    return (
      <Shell {...shellProps}>
        <AccessStatus status={status} onRetry={retry} />
      </Shell>
    );
  }

  const actions = availableActions(event);
  const destination = actions.find(({ path }) => path === pathname);
  return (
    <Shell {...shellProps} actions={actions} activePath={pathname}>
      {pathname === '/' ? <EventHome event={event} actions={actions} /> : (
        <Card className="access-panel" aria-labelledby="destination-heading">
          <h1 id="destination-heading">{destination?.label ?? 'Destination unavailable'}</h1>
          <p>This workflow is not available here yet.</p>
          <a href="/">Return to event home</a>
        </Card>
      )}
    </Shell>
  );
}

export default function App({ initialDarkMode = false, pathname = '/' }) {
  const [isDark, setIsDark] = useState(initialDarkMode);

  function onThemeChange(nextIsDark) {
    setIsDark(nextIsDark);
    saveThemePreference(window, nextIsDark);
  }

  const shellProps = { isDark, onThemeChange };
  if (pathname === '/invite') {
    return <Shell {...shellProps}><Invitation /></Shell>;
  }
  return <EventExperience pathname={pathname} shellProps={shellProps} />;
}
