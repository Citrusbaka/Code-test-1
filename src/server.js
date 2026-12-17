import { ApolloServer } from '@apollo/server';
import { typeDefs } from './graphql/typeDefs.js';
import { resolvers } from './graphql/resolvers.js';
import { createAuthPlugin } from './auth/auth.plugin.js';

/**
 * Creates the Apollo Server.
 * `overrides` exists for tests: `executeOperation` has no HTTP request, so they pass `plugins: []`
 * and exercise the auth plugin through a real server instead.
 * Stack traces stay out of error responses: they expose server paths and are of no use to API clients.
 */
export const createServer = ({ authToken }, overrides = {}) =>
  new ApolloServer({
    typeDefs,
    resolvers,
    includeStacktraceInErrorResponses: false,
    plugins: [createAuthPlugin(authToken)],
    ...overrides,
  });
