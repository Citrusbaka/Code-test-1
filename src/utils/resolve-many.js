/**
 * Maps a list of IDs to objects and drops IDs that no longer resolve to anything,
 * so a single broken reference never fails the whole query.
 */
export const resolveMany = (ids, getById) => (ids ?? []).map((id) => getById(id)).filter(Boolean);
