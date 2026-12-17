import { GraphQLJSON } from 'graphql-type-json';
import { GraphQLLong } from './scalars/long.js';
import { nodeResolvers } from '../features/nodes/node.resolvers.js';
import { responseResolvers } from '../features/responses/response.resolvers.js';
import { resourceTemplateResolvers } from '../features/resource-templates/resource-template.resolvers.js';

export const resolvers = [
  { Long: GraphQLLong, JSON: GraphQLJSON },
  nodeResolvers,
  responseResolvers,
  resourceTemplateResolvers,
];
