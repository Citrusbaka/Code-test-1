import { verifyToken } from './token.js';

export const UNAUTHENTICATED = 'UNAUTHENTICATED';

const unauthorizedResponse = (message) => ({
  body: {
    kind: 'single',
    singleResult: { errors: [{ message, extensions: { code: UNAUTHENTICATED } }] },
  },
  http: { status: 401 },
});

/**
 * Apollo Server plugin that rejects requests without a valid Bearer token with HTTP 401.
 * It runs in `responseForOperation`, after the query is parsed and validated but before any resolver runs.
 */
export const createAuthPlugin = (expectedToken) => ({
  name: 'BearerAuthPlugin',
  async requestDidStart() {
    return {
      async responseForOperation({ request }) {
        const result = verifyToken(request.http?.headers.get('authorization'), expectedToken);
        return result.ok ? null : unauthorizedResponse(result.message);
      },
    };
  },
});
