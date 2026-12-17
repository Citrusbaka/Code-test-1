import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GraphQLError, Kind } from 'graphql';
import { GraphQLLong } from '../src/graphql/scalars/long.js';

const rejects = (fn) => assert.throws(fn, GraphQLError);

test('serialises numbers, bigints and numeric strings to a JSON number', () => {
  assert.equal(GraphQLLong.serialize(1697682238144), 1697682238144);
  assert.equal(GraphQLLong.serialize(9007199254740991n), Number.MAX_SAFE_INTEGER);
  assert.equal(GraphQLLong.serialize('1654069038783'), 1654069038783);
});

test('rejects values that cannot be represented exactly', () => {
  rejects(() => GraphQLLong.serialize(Number.MAX_SAFE_INTEGER + 1));
  rejects(() => GraphQLLong.serialize(10n ** 20n));
  rejects(() => GraphQLLong.serialize(1.5));
  rejects(() => GraphQLLong.serialize('abc'));
  rejects(() => GraphQLLong.serialize(null));
});

test('parses input values and literals', () => {
  assert.equal(GraphQLLong.parseValue('42'), 42);
  assert.equal(GraphQLLong.parseLiteral({ kind: Kind.INT, value: '1654069038783' }), 1654069038783);
  rejects(() => GraphQLLong.parseValue('abc'));
  rejects(() => GraphQLLong.parseLiteral({ kind: Kind.STRING, value: '42' }));
});
