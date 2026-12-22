import express from 'express';
import { execute, getNullableType, isListType, NoSchemaIntrospectionCustomRule, validate } from 'graphql';
import depthLimit from 'graphql-depth-limit';
import { createHandler, type HandlerOptions } from 'graphql-http/lib/use/express';
import { type ComplexityEstimator, createComplexityRule, simpleEstimator } from 'graphql-query-complexity';
import { ruruHTML } from 'ruru/server';
import root from './data/resolvers.ts';
import schema from './data/schema.ts';

const PORT = process.env.PORT || '4000';
const IS_DEV = process.env.NODE_ENV === 'development';
const GRAPHQL_PATH = '/graphql';
const GRAPHIQL_PATH = '/graphiql';
const ESTIMATED_LIST_SIZE = 10;
const MAX_COMPLEXITY = 1_000_000;

const app = express();
app.disable('x-powered-by');

// Lists cost 1 plus their children multiplied by the ESTIMATED_LIST_SIZE. Other fields default to simpleEstimator.
const listEstimator: ComplexityEstimator = ({ field, childComplexity }) => {
  if (field.name.startsWith('__')) return 0; // This prevents the introspection fields from being rejected, so GraphiQL can fetch the schema.
  return isListType(getNullableType(field.type)) ? 1 + childComplexity * ESTIMATED_LIST_SIZE : undefined;
};

const graphqlHandlerOptions: HandlerOptions = {
  schema,
  rootValue: root,
  validationRules: (_req, { schema, document, variableValues, operationName }, specifiedRules) => {
    // Adds depth limit and complexity rule only if the query passes the built-in rules. This avoids crashes on undefined and circular fragments.
    const isValid = validate(schema, document, specifiedRules).length === 0;
    if (!isValid) return specifiedRules;

    return [
      ...specifiedRules,
      ...(!IS_DEV ? [NoSchemaIntrospectionCustomRule] : []),
      depthLimit(6),
      createComplexityRule({
        maximumComplexity: MAX_COMPLEXITY,
        variables: variableValues ?? {},
        operationName: operationName ?? undefined,
        estimators: [listEstimator, simpleEstimator({ defaultComplexity: 1 })]
        // ,onComplete: complexity => console.log('Query complexity:', complexity) // Use the output to adjust MAX_COMPLEXITY if needed.
      })
    ];
  },
  // Hide suggestion text from validation errors in production.
  validate: (schema, document, specifiedRules) =>
    validate(schema, document, specifiedRules, { hideSuggestions: !IS_DEV }),
  // Hide suggestion text from request errors in production.
  execute: executionArgs => execute({ ...executionArgs, hideSuggestions: !IS_DEV })
};

app.all(GRAPHQL_PATH, createHandler(graphqlHandlerOptions));

// GraphiQL IDE
if (IS_DEV) {
  app.get(GRAPHIQL_PATH, (_req, res) => {
    res.type('html');
    res.end(ruruHTML({ endpoint: GRAPHQL_PATH }));
  });
}

app.listen(PORT, error => {
  if (error) throw error;
  console.log(`GraphQL server: http://localhost:${PORT}${GRAPHQL_PATH}`);
  if (IS_DEV) {
    console.log(`GraphiQL IDE: http://localhost:${PORT}${GRAPHIQL_PATH}`);
  }
});
