import { useActionState, useEffect, useRef, useState } from 'react';

import { requestSignInLink } from '../access/eventApi.js';
import createInvitationReader from '../access/invitationLink.js';
import { Button, Card } from '../components/Controls.jsx';

const originalInvitation = 'Open the original invitation from your organizer to request a new sign-in link.';

function LinkRequest({ credential, returnTo }) {
  const [status, requestLink, pending] = useActionState(async () => {
    try {
      await requestSignInLink(credential, returnTo);
      return 'accepted';
    } catch {
      return 'unconfirmed';
    }
  }, 'ready');

  if (status === 'accepted') {
    return (
      <p role="status">
        If you’re eligible, check your email for a sign-in link. If it doesn’t arrive, check spam
        or reopen your original invitation to request another link after a short wait.
      </p>
    );
  }

  return (
    <>
      {status === 'unconfirmed' && (
        <p role="alert">
          We couldn’t confirm the request. Check your email before trying again.
        </p>
      )}
      <p>Request a sign-in link for the email address associated with this invitation.</p>
      <form action={requestLink}>
        <Button type="submit" disabled={pending}>
          {pending ? 'Requesting link…' : 'Email me a sign-in link'}
        </Button>
      </form>
    </>
  );
}

export default function Invitation() {
  const [invitation, setInvitation] = useState(null);
  const request = useRef(null);
  const reader = useRef(null);

  useEffect(() => {
    let active = true;
    const readInvitation = (reader.current ??= createInvitationReader(window));

    function watch(attempt) {
      attempt.then((result) => {
        if (active && request.current === attempt) {
          if (result.path) {
            window.location.replace(result.path);
          } else {
            setInvitation(result);
          }
        }
      }, (error) => {
        if (active && request.current === attempt) {
          setInvitation({ error: error.status === 410 ? 'expired' : 'unconfirmed' });
        }
      });
    }

    function readNewLink() {
      const attempt = readInvitation();
      if (!attempt || request.current === attempt) {
        return;
      }
      setInvitation(null);
      request.current = attempt;
      watch(attempt);
    }

    request.current ??= readInvitation() ?? Promise.resolve({});
    watch(request.current);
    window.addEventListener('hashchange', readNewLink);
    return () => {
      active = false;
      window.removeEventListener('hashchange', readNewLink);
    };
  }, []);

  let content;
  if (!invitation) {
    content = <p role="status">Checking your invitation…</p>;
  } else if (invitation.credential) {
    content = <LinkRequest credential={invitation.credential} returnTo={invitation.returnTo} />;
  } else if (invitation.error === 'expired') {
    content = (
      <p role="alert">This sign-in link is expired or no longer available. {originalInvitation}</p>
    );
  } else if (invitation.error === 'unconfirmed') {
    content = (
      <>
        <p role="alert">
          We couldn’t confirm sign-in. Check whether you already have access before requesting
          another link. {originalInvitation}
        </p>
        <a className="button button--secondary" href="/">Check event access</a>
      </>
    );
  } else {
    content = <p>{originalInvitation} If you can’t find it, contact the organizer.</p>;
  }

  return (
    <>
      <section className="hero" aria-labelledby="invite-heading">
        <p className="eyebrow">Private event access</p>
        <h1 id="invite-heading">Your FanMate invitation</h1>
        <p>FanMate is available to invited guests and authorized event staff.</p>
      </section>
      <Card className="access-panel" aria-labelledby="sign-in-heading">
        <h2 id="sign-in-heading">Sign in to your event</h2>
        {content}
      </Card>
    </>
  );
}
