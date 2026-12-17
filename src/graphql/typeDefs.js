import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCHEMA_PATH = join(dirname(fileURLToPath(import.meta.url)), 'schema.graphql');

/** The schema is provided by the code test. Only the two scalar declarations were missing and were added on top. */
export const typeDefs = readFileSync(SCHEMA_PATH, 'utf8');
