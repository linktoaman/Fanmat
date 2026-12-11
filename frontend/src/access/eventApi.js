import { ApiError, requestApi } from '../api/client.js';

const attendeeSlots = [
  { id: 'private_meetups', path: '/meetups', label: 'Private Meetups', icon: 'people' },
  { id: 'seat_swaps', path: '/seat-swaps', label: 'Seat Swaps', icon: 'swap' },
  { id: 'lost_and_found', path: '/lost-and-found', label: 'Lost & Found', icon: 'search' },
  { id: 'queue_radar', path: '/queue-radar', label: 'Queue Radar', icon: 'radar' },
  { id: 'exit_smart', path: '/exit-smart', label: 'Exit Smart', icon: 'exit' },
  {
    id: 'safety_companion', path: '/safety-companion', label: 'Safety Companion',
    icon: 'shield', requiresSafety: true,
  },
];

const staffSlots = [
  { id: 'ticketing', path: '/staff/ticketing', label: 'Ticketing', icon: 'swap' },
  {
    id: 'lost_and_found', path: '/staff/lost-and-found', label: 'Lost & Found Desk', icon: 'search',
  },
  {
    id: 'safety_desk', path: '/staff/safety-desk', label: 'Safety Desk',
    icon: 'shield', requiresSafety: true,
  },
  {
    id: 'notice_publisher', path: '/staff/safety-notices', label: 'Safety Notices',
    icon: 'shield', requiresSafety: true,
  },
];

const accessTimeoutMs = 10_000;

function attendeeDestination(path) {
  return attendeeSlots.some((slot) => slot.path === path) ? path : '/';
}

export function availableActions(event) {
  const { actions, roles, principal_type: principalType, safety_companion_enabled: safety } = event;
  const isStaff = principalType === 'staff';
  const slots = isStaff ? staffSlots : attendeeSlots;
  return slots.filter(({ id, path, requiresSafety }) => (
    (!requiresSafety || safety === true)
    && (!isStaff || roles.includes(id))
    && actions.some((action) => action?.id === id && action.path === path)
  ));
}

export async function getEvent(signal) {
  const event = await requestApi('/api/v1/event', {
    signal: AbortSignal.any([signal, AbortSignal.timeout(accessTimeoutMs)]),
  });
  if (typeof event?.name !== 'string' || typeof event.venue !== 'string'
    || typeof event.help !== 'string' || typeof event.safety_companion_enabled !== 'boolean'
    || !['attendee', 'staff'].includes(event.principal_type)
    || !Array.isArray(event.actions) || !Array.isArray(event.roles)) {
    throw new ApiError('response', 'The event response was not recognized.');
  }
  return event;
}

export async function requestSignInLink(credential, returnTo) {
  const response = await requestApi('/api/v1/auth/attendee/link', {
    method: 'POST',
    json: { invite_credential: credential, return_to: attendeeDestination(returnTo) },
    signal: AbortSignal.timeout(accessTimeoutMs),
  });
  if (response?.status !== 'accepted') {
    throw new ApiError('uncertain', 'The link request could not be confirmed.');
  }
}

export async function redeemSignInLink(token) {
  const response = await requestApi('/api/v1/auth/attendee/redeem', {
    method: 'POST',
    json: { token },
    signal: AbortSignal.timeout(accessTimeoutMs),
  });
  if (response?.status !== 'signed_in') {
    throw new ApiError('uncertain', 'Sign-in could not be confirmed.');
  }
  return attendeeDestination(response.return_to);
}
