import { GraphQLScalarType, GraphQLError, Kind } from 'graphql';

/** Converts a number, bigint or numeric string to a safe integer, or null when it cannot be represented exactly. */
const toSafeInteger = (value) => {
  if (typeof value === 'bigint') {
    if (value > BigInt(Number.MAX_SAFE_INTEGER) || value < BigInt(Number.MIN_SAFE_INTEGER)) {
      return null;
    }
    return Number(value);
  }
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) ? value : null;
  }
  if (typeof value === 'string' && /^-?\d+$/.test(value)) {
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : null;
  }
  return null;
};

const describe = (value) => (typeof value === 'bigint' ? value.toString() : JSON.stringify(value));

const parse = (value) => {
  const parsed = toSafeInteger(value);
  if (parsed === null) {
    throw new GraphQLError(`Long cannot represent value: ${describe(value)}`);
  }
  return parsed;
};

/** 64-bit integer serialised as a JSON number (milliseconds since the Unix epoch). */
export const GraphQLLong = new GraphQLScalarType({
  name: 'Long',
  description: '64-bit integer, represented as a JSON number',
  serialize: parse,
  parseValue: parse,
  parseLiteral: (ast) => {
    if (ast.kind !== Kind.INT) {
      throw new GraphQLError(`Long cannot represent non-integer literal: ${ast.kind}`, { nodes: ast });
    }
    return parse(ast.value);
  },
});
