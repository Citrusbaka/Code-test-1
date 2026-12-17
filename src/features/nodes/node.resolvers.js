import { resolveMany } from '../../utils/resolve-many.js';

/**
 * Mapping notes for `node.json`:
 * - `trigger`, `responses` and `parents` hold IDs, not objects.
 * - `parents` holds the parents' `compositeId`, which is what `parentIds` must return.
 * - `actions` is null in the data; the only action is linked through `postActions`, which backs `actionIds`.
 * - `priority` and `colour` do not exist in the data and resolve to null.
 *
 * Empty rules: list fields return [], nullable objects and scalars return null.
 */
export const nodeResolvers = {
  Query: {
    node: (_parent, { nodeId }, { dataSources }) =>
      nodeId ? dataSources.nodes.getById(nodeId) : null,
  },
  NodeObject: {
    parentIds: (node) => node.parents ?? [],
    parents: (node, _args, { dataSources }) =>
      resolveMany(node.parents, (id) => dataSources.nodes.getByCompositeId(id)),
    triggerId: (node) => node.trigger ?? null,
    trigger: (node, _args, { dataSources }) =>
      node.trigger ? dataSources.triggers.getById(node.trigger) : null,
    responseIds: (node) => node.responses ?? [],
    responses: (node, _args, { dataSources }) =>
      resolveMany(node.responses, (id) => dataSources.responses.getById(id)),
    actionIds: (node) => node.postActions ?? [],
    actions: (node, _args, { dataSources }) =>
      resolveMany(node.postActions, (id) => dataSources.actions.getById(id)),
    priority: (node) => node.priority ?? null,
    colour: (node) => node.colour ?? null,
  },
};
