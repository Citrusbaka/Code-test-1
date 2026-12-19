# Chatbot Flow GraphQL API

A GraphQL API server built with Node.js and Apollo Server. It serves the chatbot flow data in `data/`: nodes of a chatbot flow together with their triggers, responses, actions and parent nodes. Access is protected by Bearer token authentication.

- **Single query**: `node(nodeId: ID): NodeObject`, with every related object reachable through nested fields
- **Authentication**: requests without a valid token are rejected with HTTP 401 before any resolver runs
- **Data access**: the JSON files are loaded once at startup and indexed by ID, so lookups do not touch the disk
- **Tests**: 20 automated tests, run with Node.js built-in test runner

| | |
| --- | --- |
| Language | Node.js |
| Library | [Apollo Server](https://www.apollographql.com/docs/apollo-server/) 4.x |

## Requirements

| Tool | Version |
| --- | --- |
| Node.js | 22 LTS (works on 20.6 and later) |
| npm | 10 or later |

## Quick start

```bash
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm start
```

The server starts at `http://localhost:4000/`.

The `curl` commands in this README are written for Git Bash, Linux and macOS terminals. Windows PowerShell treats `curl` as an alias for a different command, so run them in Git Bash instead, or open `http://localhost:4000/` in a browser and use the Apollo Sandbox page.

### Configuration

Settings are read from environment variables. `npm start` loads them from `.env`.

| Variable | Required | Description |
| --- | --- | --- |
| `AUTH_TOKEN` | Yes | The token clients must send. The server refuses to start without it. |
| `PORT` | No | Listening port. Defaults to `4000`. |

## Authentication

Every request must carry an `Authorization` header.

```text
Authorization: Bearer <AUTH_TOKEN>
```

| Request | Response |
| --- | --- |
| Valid token | `HTTP 200` and the requested data |
| Missing, malformed or wrong token | `HTTP 401` with error code `UNAUTHENTICATED` |

The check runs before any resolver, so an unauthenticated request never reads data.

```json
{
  "errors": [
    {
      "message": "Unauthenticated: a valid Bearer token is required",
      "extensions": { "code": "UNAUTHENTICATED" }
    }
  ]
}
```

### Token used in the examples

```text
Authorization: Bearer backend-code-test-token
```

This is the value in `.env.example`. To use a different token, change `AUTH_TOKEN` in `.env` and restart the server.

## API

All requests are `POST` requests to `/` with a JSON body and the header `Content-Type: application/json`.

### Query

```graphql
type Query {
  node(nodeId: ID): NodeObject
}
```

| Argument | Type | Required | Description |
| --- | --- | --- | --- |
| `nodeId` | `ID` | No | The `_id` of a node. Returns `null` when omitted or unknown. |

The complete schema is in [`src/graphql/schema.graphql`](src/graphql/schema.graphql). Besides the `Query` and `NodeObject` types, it declares the `Long` and `JSON` scalars they use.

### Return rules

| Kind of field | Value returned when the data has nothing | Example |
| --- | --- | --- |
| List | `[]` | `parents` of the root node |
| Object | `null` | `trigger` of a node without a trigger |
| Nullable scalar | `null` | `priority` and `colour`, which the data does not contain |

### Example 1: query a node with all of its relations

```bash
curl -X POST http://localhost:4000/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer backend-code-test-token" \
  -d '{"query":"{ node(nodeId: \"6297172e70a0c165b989cd10\") { _id name createdAt trigger { _id name resourceTemplateId resourceTemplate { _id name key integrationId } } triggerId responses { _id name platforms { integrationId build localeGroups { localeGroupId variations { name responses } } } } responseIds actionIds parents { _id name } parentIds } }"}'
```

```json
{
  "data": {
    "node": {
      "_id": "6297172e70a0c165b989cd10",
      "name": "User's Email",
      "createdAt": 1654069038783,
      "trigger": {
        "_id": "6297176c10f525b8a81a9304",
        "name": "Email Trigger",
        "resourceTemplateId": "61e9ba20f9b58155162dbf52",
        "resourceTemplate": {
          "_id": "61e9ba20f9b58155162dbf52",
          "name": "Predefined Triggers",
          "key": "predefined-trigger",
          "integrationId": "woztell-essential-pack"
        }
      },
      "triggerId": "6297176c10f525b8a81a9304",
      "responses": [
        {
          "_id": "6297189510f525833b1a9305",
          "name": "Get Email Response",
          "platforms": [
            {
              "integrationId": "woztell-essential-pack",
              "build": 1,
              "localeGroups": [
                {
                  "localeGroupId": "default",
                  "variations": [
                    {
                      "name": "Standard",
                      "responses": [
                        {
                          "type": "TEXT",
                          "text": "Thank you for signing up for our webinar!",
                          "id": "8Y4Qw8A8",
                          "transform": ""
                        }
                      ]
                    }
                  ]
                }
              ]
            }
          ]
        }
      ],
      "responseIds": ["6297189510f525833b1a9305"],
      "actionIds": ["6530933e6a1690d2f0c78a92"],
      "parents": [
        { "_id": "6297164810f52524ba1a9300", "name": "Sign up Webinar" }
      ],
      "parentIds": ["rCMUtmL3aOULyqBL"]
    }
  }
}
```

### Example 2: query the actions of a node

```json
{
  "query": "{ node(nodeId: \"6297172e70a0c165b989cd10\") { actions { _id name resourceTemplateId resourceTemplate { _id name key } } actionIds } }"
}
```

```json
{
  "data": {
    "node": {
      "actions": [
        {
          "_id": "6530933e6a1690d2f0c78a92",
          "name": "Send Email Action",
          "resourceTemplateId": "62cfc19bf4573e1b32ca2295",
          "resourceTemplate": {
            "_id": "62cfc19bf4573e1b32ca2295",
            "name": "Send Email",
            "key": null
          }
        }
      ],
      "actionIds": ["6530933e6a1690d2f0c78a92"]
    }
  }
}
```

### Example 3: query the root node

```json
{ "query": "{ node(nodeId: \"6296be3470a0c1052f89cccb\") { name root parents { name } } }" }
```

```json
{ "data": { "node": { "name": "Greeting Message", "root": true, "parents": [] } } }
```

### Example 4: query a node that does not exist

```json
{ "query": "{ node(nodeId: \"not-exist\") { name } }" }
```

```json
{ "data": { "node": null } }
```

## Data

| File | GraphQL type | Records |
| --- | --- | --- |
| `data/node.json` | `NodeObject` | 7 |
| `data/trigger.json` | `Trigger` | 5 |
| `data/response.json` | `Response` | 5 |
| `data/action.json` | `Action` | 1 |
| `data/resourceTemplate.json` | `ResourceTemplate` | 2 |

The JSON files are loaded once at startup and indexed by `_id`, so every lookup is a constant-time operation.

### How the data maps to the schema

The field names in the JSON files do not always match the schema. The resolvers handle each difference:

| Schema field | Field in the data | How it is resolved |
| --- | --- | --- |
| `NodeObject.triggerId`, `NodeObject.trigger` | `trigger` | The data stores the ID of the trigger. |
| `NodeObject.responseIds`, `NodeObject.responses` | `responses` | The data stores an array of response IDs. |
| `NodeObject.actionIds`, `NodeObject.actions` | `postActions` | `actions` is `null` in the data. The only action is linked through `postActions`. |
| `NodeObject.parentIds`, `NodeObject.parents` | `parents` | The data stores the `compositeId` of each parent, so nodes are also indexed by `compositeId`. |
| `ResponseLocaleGroup.localeGroupId` | `localeGroup` | The field has a different name in the data. |
| `createdAt`, `updatedAt` | same name | Milliseconds since the Unix epoch, returned through the custom `Long` scalar. |

## Design notes

- **Authentication returns HTTP 401.** The auth check is an Apollo Server plugin. It runs in the `responseForOperation` hook and returns a 401 response before any resolver executes. Throwing inside the `context` function, which is the approach in the Apollo docs, responds with HTTP 500 instead, so it was not used.
- **Token comparison is constant in time.** Tokens are compared with `crypto.timingSafeEqual`.
- **Configuration fails fast.** `src/config.js` reads and validates every environment variable at startup. The server exits with a clear error when `AUTH_TOKEN` is missing or `PORT` is invalid.
- **Resolvers are organised by feature.** Each feature owns its resolvers: nodes, responses and resource templates. Fields whose data already matches the schema use the default resolver.
- **A broken reference never fails a query.** When an ID in the data points to a record that does not exist, that ID is left out of the result.
- **`Long` is a custom scalar.** It serialises the timestamp as a JSON number and rejects values that cannot be represented exactly.
- **Tests use the built-in Node.js test runner.** No additional dependency is needed.

## Project structure

```text
chatbot-flow-graphql-api/
├── src/
│   ├── index.js                              # Entry point: starts the server and handles shutdown
│   ├── server.js                             # Creates the Apollo Server
│   ├── config.js                             # Reads and validates environment variables
│   ├── errors.js                             # Application error classes
│   ├── logger.js                             # JSON logger
│   ├── auth/
│   │   ├── token.js                          # Parses and verifies the Bearer token
│   │   └── auth.plugin.js                    # Rejects unauthenticated requests with 401
│   ├── graphql/
│   │   ├── schema.graphql                    # Schema provided by the test
│   │   ├── typeDefs.js                       # Loads the schema file
│   │   ├── resolvers.js                      # Combines the feature resolvers
│   │   └── scalars/
│   │       └── long.js                      # Long scalar
│   ├── features/
│   │   ├── nodes/node.resolvers.js
│   │   ├── responses/response.resolvers.js
│   │   └── resource-templates/resource-template.resolvers.js
│   ├── data/
│   │   └── json-data-source.js               # Loads the JSON files and builds the indexes
│   └── utils/
│       └── resolve-many.js
├── data/                                     # JSON files provided by the test
├── test/                                     # Automated tests
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Tests

```bash
npm test
```

```text
# tests 20
# pass 20
# fail 0
```

| Test file | Covers |
| --- | --- |
| `test/config.test.js` | Reading the token and port, and rejecting invalid configuration |
| `test/long-scalar.test.js` | Serialising and parsing the `Long` scalar |
| `test/auth.test.js` | Parsing the `Authorization` header and verifying the token |
| `test/api.test.js` | Every relation of a node, empty values, the root node, JSON fields, and HTTP 401 for unauthenticated requests |

## Known limitations

- **Authentication runs after query validation.** A request with a syntactically invalid query receives HTTP 400 even when it has no token. A valid query with a missing or wrong token receives HTTP 401, and no data is returned in either case.
- **The server runs in Apollo standalone mode.** It does not add custom routes such as a health check, and CORS is open to every origin. Because the token is sent in a header rather than a cookie, this is safe for this test. A production deployment would use an Express integration instead.
- **The data is static.** It is read from JSON files at startup. Changes to the files require a restart.

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `AUTH_TOKEN is not set` on startup | `.env` is missing or has an empty `AUTH_TOKEN`. Copy `.env.example` to `.env` and set a token. |
| `HTTP 401` on every request | The token in the `Authorization` header differs from `AUTH_TOKEN` in `.env`. After changing `.env`, restart the server. |
| `npm install` fails with `EPERM` | The npm cache directory is not writable. Run `npm install --cache ./.npm-cache`. |
| `EADDRINUSE` on startup | The port is in use. Set another `PORT` in `.env`. |
