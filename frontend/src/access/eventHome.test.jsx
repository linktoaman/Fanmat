import { expect, test } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

import Shell from '../components/Shell.jsx';
import EventHome from '../pages/EventHome.jsx';
import { availableActions } from './eventApi.js';

const coreActions = [
  { id: 'private_meetups', path: '/meetups' },
  { id: 'seat_swaps', path: '/seat-swaps' },
  { id: 'lost_and_found', path: '/lost-and-found' },
  { id: 'queue_radar', path: '/queue-radar' },
  { id: 'exit_smart', path: '/exit-smart' },
];
const safetyAction = { id: 'safety_companion', path: '/safety-companion' };

function linksIn(markup, pattern) {
  return Array.from(markup.matchAll(pattern), ([, href]) => href);
}

/** ed688f5048da4ab48e5cad5e16346175 / TASK-002 / AC-002: Checks both card and masthead links in each Safety Companion flag state. */
test.each([false, true])('renders authorized event links with Safety Companion flag %s', (enabled) => {
  const event = {
    name: 'Configured matchup',
    venue: 'Configured venue',
    help: 'Configured venue help',
    principal_type: 'attendee',
    roles: [],
    safety_companion_enabled: enabled,
    actions: [safetyAction, ...[...coreActions].reverse()],
  };
  const actions = availableActions(event);
  const markup = renderToStaticMarkup(
    <Shell actions={actions} activePath="/">
      <EventHome event={event} actions={actions} />
    </Shell>,
  );
  const expected = coreActions.map(({ path }) => path);
  if (enabled) {
    expected.push(safetyAction.path);
  }

  const nav = markup.match(/<nav\b[^>]*>(.*?)<\/nav>/)?.[1] ?? '';
  expect(linksIn(nav, /<a href="([^"]+)"/g)).toEqual(['/', ...expected]);
  expect(linksIn(markup, /<a class="card event-card" href="([^"]+)"/g)).toEqual(expected);
  expect(nav).toContain('href="/" aria-current="page"');
  if (!enabled) {
    expect(markup).not.toContain('Safety Companion');
  }
});
