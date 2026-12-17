/** `Trigger` and `Action` reference a resource template by `resourceTemplateId` in the same way. */
const resolveResourceTemplate = (parent, _args, { dataSources }) =>
  parent.resourceTemplateId
    ? dataSources.resourceTemplates.getById(parent.resourceTemplateId)
    : null;

export const resourceTemplateResolvers = {
  Trigger: { resourceTemplate: resolveResourceTemplate },
  Action: { resourceTemplate: resolveResourceTemplate },
};
