import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startStandaloneServer } from '@apollo/server/standalone';
import { createServer } from '../src/server.js';
import { loadDataSource } from '../src/data/json-data-source.js';

const TOKEN = 'backend-code-test-token';
const USER_EMAIL_ID = '6297172e70a0c165b989cd10';
const TIMESLOT_12PM_ID = '62971b3470a0c1803c89cd15';
const ROOT_ID = '6296be3470a0c1052f89cccb';
const WEBINAR_ID = '6297164810f52524ba1a9300';

// Resolver tests bypass the auth plugin: executeOperation has no HTTP request to read the header from.
const server = createServer({ authToken: TOKEN }, { plugins: [] });
const dataSources = loadDataSource();
const execute = async (query) => {
  const { body } = await server.executeOperation({ query }, { contextValue: { dataSources } });
  // Normalise to plain JSON so results can be compared with deepStrictEqual.
  return JSON.parse(JSON.stringify(body.singleResult));
};

test('node: returns null when nodeId is missing or unknown', async () => {
  const missing = await execute('{ node { _id } }');
  const unknown = await execute('{ node(nodeId: "does-not-exist") { _id } }');
  assert.deepEqual(missing, { data: { node: null } });
  assert.deepEqual(unknown, { data: { node: null } });
});

test('node: resolves trigger, resourceTemplate, responses, actions and parents', async () => {
  const { data, errors } = await execute(`{
    node(nodeId: "${USER_EMAIL_ID}") {
      _id name createdAt
      triggerId trigger { _id name resourceTemplateId resourceTemplate { _id name key integrationId } }
      responseIds responses { _id name platforms { integrationId build localeGroups { localeGroupId variations { name responses } } } }
      actionIds actions { _id name resourceTemplateId resourceTemplate { _id name key } }
      parentIds parents { _id name compositeId }
    }
  }`);
  assert.equal(errors, undefined);
  assert.deepEqual(data.node, {
    _id: USER_EMAIL_ID,
    name: "User's Email",
    createdAt: 1654069038783,
    triggerId: '6297176c10f525b8a81a9304',
    trigger: {
      _id: '6297176c10f525b8a81a9304',
      name: 'Email Trigger',
      resourceTemplateId: '61e9ba20f9b58155162dbf52',
      resourceTemplate: {
        _id: '61e9ba20f9b58155162dbf52',
        name: 'Predefined Triggers',
        key: 'predefined-trigger',
        integrationId: 'woztell-essential-pack',
      },
    },
    responseIds: ['6297189510f525833b1a9305'],
    responses: [
      {
        _id: '6297189510f525833b1a9305',
        name: 'Get Email Response',
        platforms: [
          {
            integrationId: 'woztell-essential-pack',
            build: 1,
            localeGroups: [
              {
                localeGroupId: 'default',
                variations: [
                  {
                    name: 'Standard',
                    responses: [
                      {
                        type: 'TEXT',
                        text: 'Thank you for signing up for our webinar!',
                        id: '8Y4Qw8A8',
                        transform: '',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    actionIds: ['6530933e6a1690d2f0c78a92'],
    actions: [
      {
        _id: '6530933e6a1690d2f0c78a92',
        name: 'Send Email Action',
        resourceTemplateId: '62cfc19bf4573e1b32ca2295',
        resourceTemplate: {
          _id: '62cfc19bf4573e1b32ca2295',
          name: 'Send Email',
          key: null,
        },
      },
    ],
    parentIds: ['rCMUtmL3aOULyqBL'],
    parents: [{ _id: WEBINAR_ID, name: 'Sign up Webinar', compositeId: 'rCMUtmL3aOULyqBL' }],
  });
});

test('node: returns null for objects and [] for lists when a node has no relations', async () => {
  const { data, errors } = await execute(`{
    node(nodeId: "${TIMESLOT_12PM_ID}") {
      triggerId trigger { _id } responseIds responses { _id } actionIds actions { _id }
    }
  }`);
  assert.equal(errors, undefined);
  assert.deepEqual(data.node, {
    triggerId: null,
    trigger: null,
    responseIds: [],
    responses: [],
    actionIds: [],
    actions: [],
  });
});

test('node: the root node has no parents, and absent fields resolve to null', async () => {
  const { data, errors } = await execute(`{
    node(nodeId: "${ROOT_ID}") { root parentIds parents { _id } priority colour description }
  }`);
  assert.equal(errors, undefined);
  assert.deepEqual(data.node, {
    root: true,
    parentIds: [],
    parents: [],
    priority: null,
    colour: null,
    description: '',
  });
});

test('node: returns JSON fields and the remaining scalar fields untouched', async () => {
  const { data, errors } = await execute(`{
    node(nodeId: "${WEBINAR_ID}") {
      compositeId global
      trigger { name updatedAt functionString resourceTemplate { name key schema } }
      responses { description platforms { localeGroups { variations { responses } } } }
    }
  }`);
  assert.equal(errors, undefined);
  assert.equal(data.node.compositeId, 'rCMUtmL3aOULyqBL');
  assert.equal(data.node.global, false);
  assert.equal(data.node.trigger.name, 'Payload: WEBINAR');
  assert.equal(data.node.trigger.resourceTemplate.name, 'Keyword / Payload');
  assert.equal(data.node.trigger.resourceTemplate.key, 'keyword-payload');
  assert.equal(typeof data.node.trigger.resourceTemplate.schema, 'object');
  assert.ok(data.node.trigger.resourceTemplate.schema.properties);
  assert.deepEqual(data.node.responses[0].platforms[0].localeGroups[0].variations[0].responses, [
    { type: 'TEXT', text: 'Please enter your email', id: 'lQRFKIwH', transform: '' },
  ]);
});

test('every node in the data can be loaded', async () => {
  const ids = [
    ROOT_ID,
    '6297005470a0c10d6b89ccf1',
    WEBINAR_ID,
    USER_EMAIL_ID,
    '629718ba70a0c1836d89cd12',
    '62971a9570a0c12bb389cd13',
    TIMESLOT_12PM_ID,
  ];
  const { data, errors } = await execute(
    `{ ${ids.map((id, i) => `n${i}: node(nodeId: "${id}") { _id name }`).join(' ')} }`,
  );
  assert.equal(errors, undefined);
  assert.deepEqual(
    Object.values(data).map((node) => node._id),
    ids,
  );
});

test('errors: responses never contain stack traces', async () => {
  const app = createServer({ authToken: TOKEN });
  const { url } = await startStandaloneServer(app, {
    listen: { port: 0 },
    context: async () => ({ dataSources }),
  });
  const send = (query) =>
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ query }),
    }).then(async (res) => ({ status: res.status, text: await res.text() }));

  try {
    const invalidField = await send('{ node { nonexistent } }');
    assert.equal(invalidField.status, 400);
    assert.equal(JSON.parse(invalidField.text).errors[0].extensions.code, 'GRAPHQL_VALIDATION_FAILED');

    const syntaxError = await send('{ node( }');
    assert.equal(syntaxError.status, 400);

    for (const { text } of [invalidField, syntaxError]) {
      assert.equal(text.includes('stacktrace'), false, text);
      assert.equal(text.includes('node_modules'), false, text);
    }
  } finally {
    await app.stop();
  }
});

test('auth: rejects unauthenticated HTTP requests with 401 and accepts a valid token', async () => {
  const app = createServer({ authToken: TOKEN });
  const { url } = await startStandaloneServer(app, {
    listen: { port: 0 },
    context: async () => ({ dataSources }),
  });
  const send = async (authorization) => {
    const headers = { 'content-type': 'application/json' };
    if (authorization) headers.authorization = authorization;
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ query: '{ node { _id } }' }) });
    return { status: res.status, body: await res.json() };
  };
  try {
    const rejected = {
      errors: [{ message: 'Unauthenticated: a valid Bearer token is required', extensions: { code: 'UNAUTHENTICATED' } }],
    };
    const missing = await send(undefined);
    assert.equal(missing.status, 401);
    assert.deepEqual(missing.body, rejected);
    const wrong = await send('Bearer wrong-token');
    assert.equal(wrong.status, 401);
    assert.deepEqual(wrong.body, rejected);
    const accepted = await send(`Bearer ${TOKEN}`);
    assert.equal(accepted.status, 200);
    assert.deepEqual(accepted.body, { data: { node: null } });
  } finally {
    await app.stop();
  }
});
