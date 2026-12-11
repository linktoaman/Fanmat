import { afterEach, expect, jest, test } from '@jest/globals';

import createInvitationReader from './invitationLink.js';

function invitationBrowser(hash) {
  const location = { pathname: '/invite', search: '?source=email', hash };
  const history = {
    state: { source: 'email' },
    replaceState: jest.fn(() => { location.hash = ''; }),
  };
  return { location, history };
}

afterEach(() => {
  jest.restoreAllMocks();
});

test('scrubs credentials while preserving other URL and history data', async () => {
  const browser = invitationBrowser('#invite_credential=sample&return_to=%2Fseat-swaps');
  const readInvitation = createInvitationReader(browser);

  await expect(readInvitation()).resolves.toEqual({ credential: 'sample', returnTo: '/seat-swaps' });
  expect(browser.history.replaceState).toHaveBeenCalledWith(
    browser.history.state, '', '/invite?source=email',
  );
  browser.location.hash = '#main-content';
  expect(readInvitation()).toBeNull();
  expect(browser.history.replaceState).toHaveBeenCalledTimes(1);
});

test('reuses the pending redemption when a sign-in link is reopened', async () => {
  let confirmSignIn;
  const response = new Promise((resolve) => { confirmSignIn = resolve; });
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockReturnValue(response);
  const browser = invitationBrowser('#token=first-link');
  const readInvitation = createInvitationReader(browser);
  const firstAttempt = readInvitation();

  browser.location.hash = '#token=first-link';
  expect(readInvitation()).toBe(firstAttempt);
  browser.location.hash = '#token=other-link';
  expect(readInvitation()).toBe(firstAttempt);
  expect(browser.location.hash).toBe('');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith('/api/v1/auth/attendee/redeem', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ token: 'first-link' }), credentials: 'same-origin',
  }));

  confirmSignIn(Response.json({ status: 'signed_in', return_to: '/seat-swaps' }));
  await expect(firstAttempt).resolves.toEqual({ path: '/seat-swaps' });
});

test('preserves uncertain and expired responses and allows a new link after settlement', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch')
    .mockRejectedValueOnce(new TypeError('Connection lost'))
    .mockResolvedValueOnce(Response.json({}, { status: 410 }))
    .mockResolvedValueOnce(Response.json({ status: 'signed_in', return_to: 'https://example.test' }));
  const browser = invitationBrowser('#token=interrupted-link');
  const readInvitation = createInvitationReader(browser);

  await expect(readInvitation()).rejects.toMatchObject({ kind: 'uncertain' });
  browser.location.hash = '#token=expired-link';
  await expect(readInvitation()).rejects.toMatchObject({ status: 410 });
  browser.location.hash = '#token=new-link';
  await expect(readInvitation()).resolves.toEqual({ path: '/' });
  expect(fetchMock).toHaveBeenCalledTimes(3);
});
