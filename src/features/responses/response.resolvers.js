/**
 * `platforms`, `localeGroups` and `variations` are embedded in `response.json`.
 * The data names the locale group field `localeGroup`; the schema expects `localeGroupId`.
 */
export const responseResolvers = {
  Response: {
    platforms: (response) => response.platforms ?? [],
  },
  ResponsePlatform: {
    localeGroups: (platform) => platform.localeGroups ?? [],
  },
  ResponseLocaleGroup: {
    localeGroupId: (group) => group.localeGroupId ?? group.localeGroup ?? null,
    variations: (group) => group.variations ?? [],
  },
};
