import groups from './groups.ts';
import people from './people.ts';
import songs from './songs.ts';

class Person {
  id: string;
  firstName: string;
  lastName: string;
  age: number;

  constructor(id: string) {
    const person = people.find(person => person.id === id);
    if (!person) throw new Error(`${id} is not a valid person ID.`);
    this.id = id;
    this.firstName = person.firstName;
    this.lastName = person.lastName;
    this.age = person.age;
  }

  songs() {
    return songs.filter(song => song.authors.includes(this.id)).map(song => new Song(song.id));
  }

  groups() {
    return groups.filter(group => group.members.includes(this.id)).map(group => new Group(group.id));
  }
}

class Song {
  id: string;
  title: string;
  #authors: string[];

  constructor(id: string) {
    const song = songs.find(song => song.id === id);
    if (!song) throw new Error(`${id} is not a valid song ID.`);
    this.id = id;
    this.title = song.title;
    this.#authors = song.authors;
  }

  authors() {
    return this.#authors.map(personId => new Person(personId));
  }

  groups() {
    return groups.filter(group => group.songs.includes(this.id)).map(group => new Group(group.id));
  }
}

class Group {
  id: string;
  name: string;
  #members: string[];
  #songs: string[];

  constructor(id: string) {
    const group = groups.find(group => group.id === id);
    if (!group) throw new Error(`${id} is not a valid group ID.`);
    this.id = group.id;
    this.name = group.name;
    this.#members = group.members;
    this.#songs = group.songs;
  }

  members() {
    return this.#members.map(personId => new Person(personId));
  }

  songs() {
    return this.#songs.map(songId => new Song(songId));
  }
}

const removeDuplicates = (array: string[]): string[] => [...new Set(array)];

const isEmptyString = (string: string): boolean => string.length < 1;
const isValidAge = (age: number): boolean => age > 0;
const isInvalidPersonId = (id: string): boolean => !people.map(person => person.id).includes(id);
const isInvalidSongId = (id: string): boolean => !songs.map(song => song.id).includes(id);
const isInvalidGroupId = (id: string): boolean => !groups.map(group => group.id).includes(id);

const findInvalidPersonIds = (idArray: string[]): string[] => idArray.filter(isInvalidPersonId);
const findInvalidSongIds = (idArray: string[]): string[] => idArray.filter(isInvalidSongId);

const emptyStringMessage = (fieldName: string): string => `The value for ${fieldName} cannot be empty.`;
const invalidAgeMessage = (invalidAge: number): string =>
  `An invalid value was provided for age: ${invalidAge}. The value must be over 0.`;
const emptyArrayMessage = (idArrayName: string): string =>
  `The ${idArrayName} array is empty. It must have at least one ID.`;
const invalidIdInArrayMessage = (idArrayName: string, invalidIds: string[]): string => {
  const isPlural = invalidIds.length > 1;
  return `Invalid ID${isPlural ? 's' : ''} in ${idArrayName} - ${invalidIds.join(', ')}.`;
};

interface IdArgs {
  id: string;
}

interface AddPersonArgs {
  firstName: string;
  lastName: string;
  age: number;
}

interface AddSongArgs {
  title: string;
  authorIds: string[];
}

interface AddGroupArgs {
  name: string;
  memberIds: string[];
  songIds: string[];
}

const root = {
  people: (): Person[] => people.map(person => new Person(person.id)),
  person: ({ id }: IdArgs): Person | null => (isInvalidPersonId(id) ? null : new Person(id)),
  addPerson: ({ firstName, lastName, age }: AddPersonArgs): Person => {
    const errorMessages: string[] = [];

    firstName = firstName.trim();
    if (isEmptyString(firstName)) errorMessages.push(emptyStringMessage('firstName'));
    lastName = lastName.trim();
    if (isEmptyString(lastName)) errorMessages.push(emptyStringMessage('lastName'));
    if (!isValidAge(age)) errorMessages.push(invalidAgeMessage(age));

    if (errorMessages.length > 0) throw new Error(errorMessages.join(' '));

    const id = String(people.length + 1);
    const person = {
      id,
      firstName,
      lastName,
      age
    };
    people.push(person);

    return new Person(id);
  },

  songs: (): Song[] => songs.map(song => new Song(song.id)),
  song: ({ id }: IdArgs): Song | null => (isInvalidSongId(id) ? null : new Song(id)),
  addSong: ({ title, authorIds }: AddSongArgs): Song => {
    const errorMessages: string[] = [];

    title = title.trim();
    if (isEmptyString(title)) errorMessages.push(emptyStringMessage('title'));
    if (authorIds.length < 1) errorMessages.push(emptyArrayMessage('authorIds'));

    authorIds = removeDuplicates(authorIds);

    const invalidPersonIds = findInvalidPersonIds(authorIds);
    if (invalidPersonIds.length > 0) errorMessages.push(invalidIdInArrayMessage('authorIds', invalidPersonIds));

    if (errorMessages.length > 0) throw new Error(errorMessages.join(' '));

    const id = String(songs.length + 1);
    const song = {
      id,
      title,
      authors: authorIds
    };
    songs.push(song);

    return new Song(id);
  },

  groups: (): Group[] => groups.map(group => new Group(group.id)),
  group: ({ id }: IdArgs): Group | null => (isInvalidGroupId(id) ? null : new Group(id)),
  addGroup: ({ name, memberIds, songIds }: AddGroupArgs): Group => {
    const errorMessages: string[] = [];

    name = name.trim();
    if (isEmptyString(name)) errorMessages.push(emptyStringMessage('name'));
    // A band without members is not allowed. A band without songs is allowed.
    if (memberIds.length < 1) errorMessages.push(emptyArrayMessage('memberIds'));

    memberIds = removeDuplicates(memberIds);
    songIds = removeDuplicates(songIds);

    const invalidPersonIds = findInvalidPersonIds(memberIds);
    if (invalidPersonIds.length > 0) errorMessages.push(invalidIdInArrayMessage('memberIds', invalidPersonIds));

    const invalidSongIds = findInvalidSongIds(songIds);
    if (invalidSongIds.length > 0) errorMessages.push(invalidIdInArrayMessage('songIds', invalidSongIds));

    if (errorMessages.length > 0) throw new Error(errorMessages.join(' '));

    const id = String(groups.length + 1);
    const group = {
      id,
      name,
      members: memberIds,
      songs: songIds
    };
    groups.push(group);

    return new Group(id);
  },

  songWriters: (): Person[] => {
    return people.map(songWriter => new Person(songWriter.id)).filter(songWriter => songWriter.songs().length > 0);
  },

  groupMembers: (): Person[] => {
    return people.map(groupMember => new Person(groupMember.id)).filter(groupMember => groupMember.groups().length > 0);
  }
};

export default root;
