/**
 * The renter session has its own cookie, on this host only. The partner and admin apps share theirs
 * (sb-…-auth-token on .danangexpatrentals.com): a renter signing in here never replaces a partner's
 * session, and a renter session is never sent to those apps.
 */
export const RENTER_SESSION_COOKIE = "dner-renter";
/** Readable by the browser, holds no secret: only tells the header which link to show. */
export const RENTER_HINT_COOKIE = "dner_renter_in";
/** Set for an hour in the browser that asked for a sign-in link, so the link can sign it in without a click. */
export const RENTER_ASKED_COOKIE = "dner_renter_asked";
/** The renter an admin is looking at. Does nothing without an admin login. */
export const VIEW_AS_COOKIE = "dner_view_as";
export const RENTER_COOKIE_MAX_AGE = 60 * 60 * 24 * 90;

export const MIN_PASSWORD = 8;

export const hasRenterCookie = (cookies: { name: string }[]) =>
  cookies.some((c) => c.name === RENTER_SESSION_COOKIE || c.name.startsWith(`${RENTER_SESSION_COOKIE}.`));
