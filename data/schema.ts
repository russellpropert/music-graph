import { buildSchema } from 'graphql';

const schema = buildSchema(`
  type Person {
    id: ID!
    firstName: String!
    lastName: String!
    age: Int!
    songs: [Song!]!
    groups: [Group!]!
  }

  type Song {
    id: ID!
    title: String!
    authors: [Person!]!
    groups: [Group!]!
  }

  type Group {
    id: ID!
    name: String!
    members: [Person!]!
    songs: [Song!]!
  }

  type Query {
    people: [Person!]!
    person(id: ID!): Person
    songs: [Song!]!
    song(id: ID!): Song
    groups: [Group!]!
    group(id: ID!): Group
    songWriters: [Person!]!
    groupMembers: [Person!]!
  }

  type Mutation {
    addPerson(firstName: String!, lastName: String!, age: Int!): Person!
    addSong(title: String!, authorIds: [ID!]!): Song!
    addGroup(name: String!, memberIds: [ID!]!, songIds: [ID!]!): Group!
  }
`);

export default schema;
