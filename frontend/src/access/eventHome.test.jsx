/** @jest-environment jsdom */

import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from '../App.jsx';

const coreActions = [
  { id: 'private_meetups', path: '/meetups' },
  { id: 'seat_swaps', path: '/seat-swaps' },
  { id: 'lost_and_found', path: '/lost-and-found' },
  { id: 'queue_radar', path: '/queue-radar' },
  { id: 'exit_smart', path: '/exit-smart' },
];
const safetyAction = { id: 'safety_companion', path: '/safety-companion' };
const event = {
  name: 'Configured matchup',
  venue: 'Configured venue',
  help: 'Ask at the west entrance information desk.',
  principal_type: 'attendee',
  roles: [],
  actions: [safetyAction, ...[...coreActions].reverse()],
};
const originalFetch = globalThis.fetch;
const originalActEnvironment = globalThis.IS_REACT_ACT_ENVIRONMENT;
let container;
let root;
let fetchMock;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  fetchMock = jest.fn();
  globalThis.fetch = fetchMock;
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => { root.unmount(); });
  container.remove();
  window.history.replaceState(null, '', '/');
  if (originalFetch === undefined) {
    delete globalThis.fetch;
  } else {
    globalThis.fetch = originalFetch;
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = originalActEnvironment;
});

function jsonResponse(payload, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => payload };
}

async function renderAt(path, key = path) {
  window.history.replaceState(null, '', path);
  await act(async () => {
    root.render(<StrictMode><App key={key} pathname={window.location.pathname} /></StrictMode>);
  });
}

function linksIn(selector) {
  return Array.from(container.querySelectorAll(selector), (link) => link.getAttribute('href'));
}

function buttonNamed(label) {
  return Array.from(container.querySelectorAll('button')).find(
    (button) => button.textContent === label,
  );
}

/**
 * Run ed688f5048da4ab48e5cad5e16346175, TASK-003, AC-003.
 * Verify authenticated home, event help and updated server-controlled navigation.
 */
test('renders authenticated home and applies the updated flag after access is rechecked', async () => {
  fetchMock.mockResolvedValue(jsonResponse({ ...event, safety_companion_enabled: false }));
  await renderAt('/');

  expect(fetchMock).toHaveBeenLastCalledWith('/api/v1/event', expect.objectContaining({
    method: 'GET', credentials: 'same-origin',
  }));
  expect(container.querySelector('h1').textContent).toBe(event.name);
  expect(container.textContent).toContain(event.venue);
  const paths = coreActions.map(({ path }) => path);
  expect(linksIn('nav a')).toEqual(['/', ...paths]);
  expect(linksIn('main a.event-card')).toEqual(paths);
  expect(linksIn('nav a[aria-current="page"]')).toEqual(['/']);
  expect(container.textContent).not.toContain('Safety Companion');

  const dialog = container.querySelector('dialog');
  expect(dialog.open).toBe(false);
  dialog.showModal = jest.fn(() => { dialog.open = true; });
  buttonNamed('Get help').click();
  expect(dialog.showModal).toHaveBeenCalledTimes(1);
  expect(dialog.open).toBe(true);
  expect(dialog.textContent).toContain(event.help);

  fetchMock.mockResolvedValue(jsonResponse({ ...event, safety_companion_enabled: true }));
  await renderAt('/', 'refreshed-home');
  expect(linksIn('nav a')).toEqual(['/', ...paths, safetyAction.path]);
  expect(linksIn('main a.event-card')).toEqual([...paths, safetyAction.path]);
});

/**
 * Run ed688f5048da4ab48e5cad5e16346175, TASK-003, AC-003.
 * Verify the pending, retryable error, and signed-out home states hide navigation.
 */
test('shows loading, recovers from a network error, and offers help when signed out', async () => {
  let rejectRequest;
  const pending = new Promise((resolve, reject) => { rejectRequest = reject; });
  fetchMock.mockReturnValue(pending);
  await renderAt('/');
  expect(container.querySelector('[role="status"]').textContent).toMatch(/checking event access/i);
  expect(linksIn('nav a')).toEqual([]);

  await act(async () => { rejectRequest(new TypeError('Offline')); });
  expect(container.querySelector('[role="alert"]').textContent).toMatch(/try again/i);
  expect(linksIn('nav a')).toEqual([]);

  fetchMock.mockResolvedValue(jsonResponse({}, 401));
  await act(async () => { buttonNamed('Try again').click(); });
  expect(container.querySelector('h1').textContent).toBe('Sign in to FanMate');
  expect(container.querySelector('main a[href="/invite"]').textContent).toBe('Invitation help');
  expect(linksIn('nav a')).toEqual([]);
});

/**
 * Run ed688f5048da4ab48e5cad5e16346175, TASK-003, AC-003.
 * Verify expired-link guidance and retry with the original invitation.
 */
test('scrubs the expired link and lets the original invitation request another sign-in link', async () => {
  fetchMock
    .mockResolvedValueOnce(jsonResponse({ status: 'restart_required', restart_to: '/invite' }, 410))
    .mockResolvedValueOnce(jsonResponse({ status: 'accepted' }, 202));
  await renderAt('/invite#token=expired-test-link');

  expect(window.location.hash).toBe('');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenLastCalledWith('/api/v1/auth/attendee/redeem', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ token: 'expired-test-link' }),
  }));
  const alert = container.querySelector('[role="alert"]');
  expect(alert.textContent).toMatch(/expired or no longer available/i);
  expect(alert.textContent).toMatch(/open the original invitation/i);
  expect(container.querySelector('main form')).toBeNull();

  await act(async () => {
    window.history.replaceState(null, '', '/invite#invite_credential=fixture-invite');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(window.location.hash).toBe('');
  expect(container.querySelector('[role="alert"]')).toBeNull();
  await act(async () => { buttonNamed('Email me a sign-in link').click(); });
  expect(fetchMock).toHaveBeenLastCalledWith('/api/v1/auth/attendee/link', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ invite_credential: 'fixture-invite', return_to: '/' }),
  }));
  expect(container.querySelector('[role="status"]').textContent).toMatch(/check your email/i);
});
