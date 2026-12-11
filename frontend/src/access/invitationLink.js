import { redeemSignInLink } from './eventApi.js';

export default function createInvitationReader(browser) {
  let pendingRedemption = null;

  return function readInvitation() {
    const { hash, pathname, search } = browser.location;
    const params = new URLSearchParams(hash.slice(1));
    const token = params.get('token');
    const credential = params.get('invite_credential') ?? params.get('invite');
    if (!token && !credential) {
      return null;
    }

    browser.history.replaceState(browser.history.state, '', `${pathname}${search}`);
    if (pendingRedemption) {
      return pendingRedemption;
    }
    if (!token) {
      return Promise.resolve({ credential, returnTo: params.get('return_to') });
    }

    pendingRedemption = redeemSignInLink(token)
      .then((path) => ({ path }))
      .finally(() => { pendingRedemption = null; });
    return pendingRedemption;
  };
}
