import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA_DIR = join(PROJECT_ROOT, 'data');

const FILES = {
  nodes: 'node.json',
  triggers: 'trigger.json',
  responses: 'response.json',
  actions: 'action.json',
  resourceTemplates: 'resourceTemplate.json',
};

const indexById = (items) => new Map(items.map((item) => [String(item._id), item]));

/**
 * Loads the JSON files once and indexes them by `_id`.
 * Nodes are additionally indexed by `compositeId`, which is the key stored in a node's `parents`.
 */
export const loadDataSource = (dataDir = DATA_DIR) => {
  const read = (file) => JSON.parse(readFileSync(join(dataDir, file), 'utf8'));
  const data = Object.fromEntries(Object.entries(FILES).map(([key, file]) => [key, read(file)]));

  // Every collection is indexed once at load time, so each lookup is O(1).
  const byId = Object.fromEntries(Object.entries(data).map(([key, items]) => [key, indexById(items)]));
  const nodesByCompositeId = new Map(
    data.nodes.filter((node) => node.compositeId).map((node) => [String(node.compositeId), node]),
  );

  const lookup = (collection) => (id) => byId[collection].get(String(id)) ?? null;

  return {
    nodes: {
      getById: lookup('nodes'),
      getByCompositeId: (id) => nodesByCompositeId.get(String(id)) ?? null,
    },
    triggers: { getById: lookup('triggers') },
    responses: { getById: lookup('responses') },
    actions: { getById: lookup('actions') },
    resourceTemplates: { getById: lookup('resourceTemplates') },
  };
};
