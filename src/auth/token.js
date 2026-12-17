import { timingSafeEqual } from 'node:crypto';

// The scheme name is case-insensitive and extra whitespace is allowed, as defined by HTTP authentication (RFC 9110).
const BEARER_PATTERN = /^\s*bearer\s+(\S+)\s*$/i;

/** Reads the token from an "Authorization: Bearer <token>" header. Returns null for any other format. */
export const extractBearerToken = (authorizationHeader) => {
  const match = BEARER_PATTERN.exec(String(authorizationHeader ?? ''));
  return match ? match[1] : null;
};

const safeEqual = (a, b) => {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
};

/**
 * Checks a request against the expected token.
 * Returns `{ ok: true, token }` or `{ ok: false, message }`.
 */
export const verifyToken = (authorizationHeader, expectedToken) => {
  const token = extractBearerToken(authorizationHeader);
  if (!token || !safeEqual(token, expectedToken)) {
    return { ok: false, message: 'Unauthenticated: a valid Bearer token is required' };
  }
  return { ok: true, token };
};
