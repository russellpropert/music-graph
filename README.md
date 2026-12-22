# music-graph

An Express and GraphQL API, with a GraphiQL IDE, for a fictional music catalog of people, songs, and groups.

![Screenshot of this project's GraphiQL interface.](https://d239iudnqz2nm2.cloudfront.net/github/music-graph/readme/music-graph-screenshot.png)

## About

This is a quick demo showcasing a GraphQL schema, queries, and create mutations. Future plans are to add MongoDB. For now I'm just using some JavaScript arrays, so the data will reset whenever the app restarts.

## Features

- **Protection against expensive queries:** Since the schema is cyclic, a client could write a query that nests to the point of resource exhaustion. Two validation rules in this project prevent this:
  - a **depth limit** set to 6 levels
  - a **complexity limit** set to 1,000,000, where each list queried counts as 10 items. This provides a limit based on an estimate of how complex the query is. Introspection fields are exempt, so GraphiQL can still load the schema. These rules only run after GraphQL's standard validation passes. This prevents malformed queries, such as circular fragments, from crashing them.

- **Production hardening:** Introspection queries, suggestion text from request and validation errors, and the GraphiQL IDE are suppressed when running `npm start`. They are all available when running `npm run dev`.

- **Class-based resolvers:** Resolvers return `Person`, `Song`, and `Group` class instances. Their methods resolve the fields that link to other types. For example, `Song.authors()` returns a list of `Person` instances.

- **Validated mutations:** `addPerson`, `addSong`, and `addGroup` trim input, remove duplicate IDs, check the input IDs exist, and report all errors at once.

- **TypeScript with no build step:** `.ts` files are run directly by Node using built-in type stripping available in versions 22.18+ and 23.6+. `tsc` is used only for type checking.

## Query Examples

This will retrieve a person's first and last name, the titles of all the songs they wrote, and the full list of each song's authors.

```graphql
query PersonSongsAndCoauthors {
  person(id: "8") {
    firstName
    lastName
    songs {
      title
      authors {
        firstName
        lastName
      }
    }
  }
}
```

This is a `curl` version of the above query.

```bash
curl -X POST http://localhost:4000/graphql \
 -H 'Content-Type: application/json' \
 -d '{"query": "{ person(id: \"8\") { firstName lastName songs { title authors { firstName lastName } } } }" }'
```

This query exceeds both the depth limit and the complexity limit.

```graphql
query ExceedsMax {
  people {
    songs {
      authors {
        groups {
          members {
            songs {
              groups {
                name
              }
            }
          }
        }
      }
    }
  }
}
```

... and produces these errors.

```json
{
  "errors": [
    {
      "message": "'ExceedsMax' exceeds maximum operation depth of 6"
    },
    {
      "message": "The query exceeds the maximum complexity of 1000000. Actual complexity is 11111111"
    }
  ]
}
```

As things are right now, there's little difference between catching a deeply nested query and a complex one. Since each list multiplies the complexity by 10, the complexity rule rejects anything the depth limit does. The depth limit is a safety net in case the schema ever includes a list that requires a smaller estimated list size for complexity calculations or a field that returns a single object where that object contains its own nested fields. In those cases, the depth limit would catch the problem where the complexity rule would have otherwise let it through.

## Schema

| Type   | Fields                                                  |
| ------ | ------------------------------------------------------- |
| Person | `id`, `firstName`, `lastName`, `age`, `songs`, `groups` |
| Song   | `id`, `title`, `authors`, `groups`                      |
| Group  | `id`, `name`, `members`, `songs`                        |

Queries: `people`, `person(id)`, `songs`, `song(id)`, `groups`, `group(id)`, `songWriters`, `groupMembers`

Mutations: `addPerson`, `addSong`, `addGroup`

## Built With

- Node.js
- Express
- GraphQL
- graphql-http
- graphql-depth-limit
- graphql-query-complexity
- Ruru (GraphiQL)
- TypeScript
- Biome

## How to Run

Requires Node version 22.18 or later (23.6 or later if running 23), so Node can run the `.ts` files directly, skipping the build step. I provided a `.nvmrc` file, so if you are using nvm, run `nvm use` to get Node 26.

1. In the root directory of this project, run `npm install`.
2. Run `npm run dev` if port 4000 is available. If you need another port (3000 in this example), run `npx cross-env PORT=3000 npm run dev`.
3. Open a web browser and go to `http://localhost:4000/graphiql`. Substitute `4000` if you choose a different port.

| Script              | Purpose                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run dev`       | Starts the server without any introspection, suggestion text, or IDE restrictions.              |
| `npm start`         | Starts the server in production mode with introspection, suggestion text, and IDE restrictions. |
| `npm run lint`      | Lints and checks formatting with Biome.                                                         |
| `npm run lint:fix`  | Fixes lint and format issues with Biome.                                                        |
| `npm run typecheck` | Runs the type check with `tsc`.                                                                 |

Use `curl` or [Postman](https://www.postman.com/) to query when using `npm start`. Since introspection is off in production, tools like Postman will not be able to load the schema for autocomplete. To see the schema and GraphiQL IDE, use `npm run dev`.

## Future Improvements

- Add update and delete mutations.
- Incorporate a MongoDB database.
- Develop a frontend.
- Add an `Instrument` type into the schema.
- Add automated tests.
