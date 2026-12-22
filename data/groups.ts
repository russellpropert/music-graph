export interface GroupData {
  id: string;
  name: string;
  members: string[];
  songs: string[];
}

const groups: GroupData[] = [
  {
    id: '1',
    name: 'Tried and True',
    members: ['2', '3'],
    songs: ['1']
  },
  {
    id: '2',
    name: 'Velvet Static',
    members: ['3', '4', '5', '6'],
    songs: ['3', '17', '26', '40', '50', '12', '1']
  },
  {
    id: '3',
    name: 'The Paper Lanterns',
    members: ['7', '8', '9', '14', '22'],
    songs: ['2', '13', '25', '33', '42', '38']
  },
  {
    id: '4',
    name: 'Copper Satellites',
    members: ['5', '10', '11', '12', '1', '17'],
    songs: ['4', '14', '24', '32', '35', '3']
  },
  {
    id: '5',
    name: 'Midnight Orchard',
    members: ['13', '14'],
    songs: ['5', '15', '28', '34', '46', '47']
  },
  {
    id: '6',
    name: 'Hollow Pines',
    members: ['2', '15', '16', '4', '21'],
    songs: ['6', '21', '27', '31', '41', '12']
  },
  {
    id: '7',
    name: 'Neon Tide',
    members: ['17', '18', '5'],
    songs: ['7', '20', '37', '45', '47', '14']
  },
  {
    id: '8',
    name: 'The Rusty Compass',
    members: ['19', '8', '15', '11'],
    songs: ['8', '18', '39', '51', '43', '29']
  },
  {
    id: '9',
    name: 'Glass Harbor',
    members: ['21', '13', '16', '6', '7', '19'],
    songs: ['9', '19', '30', '48', '31', '5']
  },
  {
    id: '10',
    name: 'Lowland Echo',
    members: ['22', '10'],
    songs: ['10', '16', '36', '44']
  },
  {
    id: '11',
    name: 'Saint Marigold',
    members: ['1', '10', '3'],
    songs: ['11', '22', '23', '49', '41', '1']
  }
];

export default groups;
