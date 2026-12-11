import { afterEach, expect, jest, test } from '@jest/globals';

import { getEvent, redeemSignInLink, requestSignInLink } from './eventApi.js';

afterEach(() => {
  jest.restoreAllMocks();
});

test('returns the configured event from the same-origin API', async () => {
  const event = {
    name: 'Configured matchup',
    venue: 'Configured venue',
    help: 'Configured help',
    principal_type: 'attendee',
    safety_companion_enabled: false,
    actions: [],
    roles: [],
  };
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(event));
  const controller = new AbortController();

  await expect(getEvent(controller.signal)).resolves.toEqual(event);
  expect(fetchMock).toHaveBeenCalledWith('/api/v1/event', expect.objectContaining({
    method: 'GET', credentials: 'same-origin', signal: expect.any(AbortSignal),
  }));
});

test('rejects malformed event data', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ name: 'Incomplete event' }));

  await expect(getEvent(new AbortController().signal)).rejects.toMatchObject({ kind: 'response' });
});

test('requests a sign-in link with a safe return destination', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValue(Response.json({ status: 'accepted' }, { status: 202 }));

  await expect(requestSignInLink('invitation', '/staff/ticketing')).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledWith('/api/v1/auth/attendee/link', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ invite_credential: 'invitation', return_to: '/' }),
  }));
});

test.each([
  ['requesting a link', requestSignInLink],
  ['redeeming a link', redeemSignInLink],
])('does not report success when the server fails to confirm %s', async (operation, request) => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ status: 'unknown' }));

  await expect(request('sample', '/seat-swaps')).rejects.toMatchObject({ kind: 'uncertain' });
});
