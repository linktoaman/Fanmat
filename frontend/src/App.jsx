import { useEffect, useState } from 'react';

import { getHealth } from './api/client.js';
import { Button, Card, StatusChip } from './components/Controls.jsx';
import Shell from './components/Shell.jsx';

const HEALTH_TIMEOUT_MS = 10_000;

const connectionCopy = {
  checking: { label: 'Checking', tone: 'neutral', message: 'Checking the API connection…' },
  connected: { label: 'Connected', tone: 'success', message: 'FanMate can reach its API.' },
  unavailable: {
    label: 'Unavailable',
    tone: 'warning',
    message: 'FanMate could not confirm a connection. Check your internet and try again.',
  },
};

export default function App({ initialDarkMode = false }) {
  const [isDark, setIsDark] = useState(initialDarkMode);
  const [connection, setConnection] = useState('checking');
  const [checkNumber, setCheckNumber] = useState(0);
  const { label, tone, message } = connectionCopy[connection];

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const timeout = setTimeout(() => {
      controller.abort();
      setConnection('unavailable');
    }, HEALTH_TIMEOUT_MS);

    function finish(nextConnection) {
      clearTimeout(timeout);
      if (!signal.aborted) {
        setConnection(nextConnection);
      }
    }

    getHealth({ signal }).then(
      () => finish('connected'),
      () => finish('unavailable'),
    );

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [checkNumber]);

  function checkAgain() {
    setConnection('checking');
    setCheckNumber((previous) => previous + 1);
  }

  return (
    <Shell isDark={isDark} onThemeChange={setIsDark}>
      <section className="hero" aria-labelledby="welcome-heading">
        <div className="reading-width">
          <p className="eyebrow">Game day companion</p>
          <h1 id="welcome-heading">Welcome to FanMate</h1>
          <p>Use the link in your invitation to access FanMate for your game.</p>
        </div>
      </section>
      <div className="card-grid">
        <Card className="connection-card" aria-labelledby="connection-heading">
          <h2 id="connection-heading">Connection status</h2>
          <div className="connection-card__status" role="status" aria-atomic="true">
            <StatusChip tone={tone}>{label}</StatusChip>
            <p>{message}</p>
          </div>
          <Button variant="secondary" onClick={checkAgain} disabled={connection === 'checking'}>
            Check again
          </Button>
        </Card>
        <Card aria-labelledby="invitation-heading">
          <h2 id="invitation-heading">Looking for your event?</h2>
          <p>Open your original invitation link. If you can’t find it, contact the organizer.</p>
        </Card>
      </div>
    </Shell>
  );
}
