/**
 * Theme definitions: rooms, furnishing rules, cast, names and story text.
 * Furnishing specs use a compact syntax: "kind min-max [w|c|k] [n:kind]"
 *   w = against a wall, c = away from walls, k = in a corner, n:kind = next to kind.
 */
export interface ObjSpec {
  kind: string;
  min: number;
  max: number;
  at: 'any' | 'wall' | 'center' | 'corner';
  near?: string;
}
export interface RoomType {
  id: string;
  names: string[];
  floor: string;
  tint: string;
  tags: string[];
  objs: ObjSpec[];
  size: 'S' | 'M' | 'L';
  windows: boolean;
}
export interface RoleSpec {
  role: string;
  fem: boolean | null;
  outfit: string;
  head: string[];
  colors: string[];
  acc?: string[];
}
export interface MusicSpec {
  root: number;
  scale: number[];
  voice: 'pluck' | 'pad' | 'bell' | 'organ' | 'marimba' | 'glass';
  tempo: number;
}
export interface Theme {
  id: string;
  name: string;
  short: string;
  blurb: string;
  era: string;
  wall: string;
  wallLight: string;
  board: string;
  accent: string;
  rooms: RoomType[];
  tagNames: Record<string, string>;
  roles: RoleSpec[];
  names: { m: string[]; f: string[] };
  titles: string[];
  intros: string[];
  edgeWord: string;
  music: MusicSpec;
}

function parseObjs(spec: string): ObjSpec[] {
  if (!spec.trim()) return [];
  return spec.split(';').map((part) => {
    const toks = part.trim().split(/\s+/);
    const [a, b] = toks[1].split('-').map(Number);
    const o: ObjSpec = { kind: toks[0], min: a, max: b ?? a, at: 'any' };
    for (const t of toks.slice(2)) {
      if (t === 'w') o.at = 'wall';
      else if (t === 'c') o.at = 'center';
      else if (t === 'k') o.at = 'corner';
      else if (t.startsWith('n:')) o.near = t.slice(2);
    }
    return o;
  });
}

function rt(
  id: string,
  names: string[],
  floor: string,
  tint: string,
  tags: string[],
  objs: string,
  size: 'S' | 'M' | 'L' = 'M',
  windows = true,
): RoomType {
  return { id, names, floor, tint, tags, objs: parseObjs(objs), size, windows: windows && !tags.includes('outdoor') };
}

function role(role: string, fem: boolean | null, outfit: string, head: string[], colors: string[], acc?: string[]): RoleSpec {
  return { role, fem, outfit, head, colors, acc };
}

export const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const PHRYG = [0, 1, 3, 5, 7, 8, 10];
const HARM = [0, 2, 3, 5, 7, 8, 11];
export const PENTA = [0, 3, 5, 7, 10];
const MAJPENT = [0, 2, 4, 7, 9];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const WHOLE = [0, 2, 4, 6, 8, 10];

export const THEMES: Theme[] = [
  {
    id: 'victorian',
    name: 'Victorian Mansion',
    short: 'Mansion',
    blurb: 'Gaslight, gossip and a fortune in the family will.',
    era: '1888',
    wall: '#2b1d16',
    wallLight: '#8a6a4a',
    board: '#1d1512',
    accent: '#b8893b',
    edgeWord: 'beside an outer wall',
    rooms: [
      rt('library', ['Library', 'Reading Room'], 'parquet', '#8a5a34', ['family', 'indoor'], 'bookshelf 1-2 w; armchair 1-2; lamp 0-1; rug 0-1 c; desk 0-1', 'M'),
      rt('drawing', ['Drawing Room', 'Parlour'], 'carpet', '#7a2e33', ['family', 'indoor'], 'sofa 1-1; armchair 1-2; piano 0-1 w; fireplace 0-1 w; plant 0-1 k', 'L'),
      rt('dining', ['Dining Room'], 'wood', '#6d4528', ['family', 'indoor'], 'longtable 1-1 c; chair 2-4 n:longtable; clock 0-1 w; candelabra 0-1', 'L'),
      rt('conserv', ['Conservatory'], 'tile', '#c9c1a7', ['family', 'indoor'], 'palm 1-2; plant 1-2; bench 0-1; fountain 0-1 c', 'M'),
      rt('study', ['Study'], 'wood', '#5b3a22', ['family', 'indoor'], 'desk 1-1; chair 1-1 n:desk; bookshelf 0-1 w; clock 0-1 w', 'S'),
      rt('kitchen', ['Kitchen', 'Scullery'], 'checker', '#cfc6b0', ['service', 'indoor'], 'stove 1-1 w; table 1-1; stool 1-2; barrel 0-1 k', 'M'),
      rt('ballroom', ['Ballroom'], 'marble', '#d8d0c0', ['family', 'indoor'], 'piano 0-1 w; column 1-2; chair 1-2 w; candelabra 0-1', 'L'),
      rt('bedroom', ['Master Bedroom', 'Guest Bedroom'], 'carpet', '#3e4a6b', ['family', 'indoor'], 'bed 1-1 w; wardrobe 1-1 w; armchair 0-1; rug 0-1', 'M'),
      rt('pantry', ['Butler\'s Pantry', 'Wine Cellar'], 'stone', '#8b8377', ['service', 'indoor'], 'barrel 1-3; crate 0-2; stool 0-1', 'S'),
      rt('garden', ['Rose Garden', 'Lawn'], 'grass', '#5e8a4a', ['outdoor'], 'shrub 1-3; tree 0-2; bench 0-1; fountain 0-1 c; statue 0-1', 'L'),
    ],
    tagNames: { family: 'a family room', service: 'a servants\' room', outdoor: 'the gardens', indoor: 'the house' },
    roles: [
      role('Butler', false, 'coat', ['none'], ['#1e1e24', '#2b2a33']),
      role('Maid', true, 'apron', ['maidcap'], ['#2d2d3a', '#1f2a3a']),
      role('Heiress', true, 'gown', ['none', 'flower'], ['#6b2f4a', '#2f4a6b', '#4d6b2f'], ['pearls', 'earrings']),
      role('Lord', false, 'coat', ['tophat', 'none'], ['#2a2238', '#38222a'], ['monocle', 'none']),
      role('Lady', true, 'gown', ['bonnet', 'none'], ['#4a2238', '#22384a', '#5a4422'], ['pearls']),
      role('Physician', null, 'coat', ['bowler', 'none'], ['#333028'], ['glasses']),
      role('Governess', true, 'gown', ['none'], ['#2b3340', '#3a2f2a'], ['glasses', 'none']),
      role('Colonel', false, 'uniform', ['none'], ['#7a1f1f', '#203a5a'], ['none']),
      role('Cook', null, 'apron', ['chef'], ['#e8e2d4']),
      role('Gardener', false, 'tweed', ['flatcap'], ['#5a5236', '#3e4a30']),
      role('Solicitor', null, 'coat', ['tophat', 'bowler'], ['#1f1f1f'], ['glasses']),
      role('Vicar', false, 'robe', ['none'], ['#1c1c1c'], ['glasses', 'none']),
      role('Countess', true, 'evening', ['tiara'], ['#3f1d4e', '#13383a'], ['necklace']),
      role('Detective-novelist', null, 'tweed', ['bowler', 'none'], ['#4a3b2c'], ['pipe', 'none']),
    ],
    names: {
      m: ['Ambrose', 'Bartholomew', 'Cedric', 'Desmond', 'Edmund', 'Frederick', 'Gideon', 'Horace', 'Ignatius', 'Jasper', 'Lionel', 'Montague', 'Nigel', 'Oswald', 'Percival', 'Reginald', 'Sebastian', 'Thaddeus', 'Ulysses', 'Walter', 'Archibald', 'Barnaby', 'Kenelm', 'Quentin'],
      f: ['Adelaide', 'Beatrice', 'Clementine', 'Dorothea', 'Eugenie', 'Florence', 'Georgiana', 'Henrietta', 'Imogen', 'Josephine', 'Lavinia', 'Mathilda', 'Ottilie', 'Prudence', 'Rosalind', 'Sybil', 'Theodora', 'Victoria', 'Winifred', 'Kitty', 'Nell', 'Ursula', 'Ophelia', 'Esme'],
    },
    titles: ['Murder at {house} Hall', 'The {room} Affair', 'A Will Most Peculiar', 'Gaslight and Gunpowder Tea', 'The Last Waltz at {house}', 'Death Before Dessert', 'The Silent Bell'],
    intros: [
      'Rain lashed the windows of {house} Hall as the family gathered for the reading of the will.',
      'The {house} Hall dinner party had gone splendidly, right up until the grandfather clock struck eleven.',
      'Fog curled around {house} Hall, and every guest seemed to have a reason to be somewhere else.',
    ],
    music: { root: 50, scale: HARM, voice: 'pluck', tempo: 72 },
  },
  {
    id: 'castle',
    name: 'Medieval Castle',
    short: 'Castle',
    blurb: 'Banners, banquets and a crown too heavy to share.',
    era: '1247',
    wall: '#2a2622',
    wallLight: '#8c8274',
    board: '#191714',
    accent: '#b39045',
    edgeWord: 'beside the castle wall',
    rooms: [
      rt('greathall', ['Great Hall', 'Banquet Hall'], 'flagstone', '#7d756a', ['noble', 'indoor'], 'longtable 1-1 c; bench 1-2 n:longtable; brazier 0-1; armor 0-1 w', 'L'),
      rt('throne', ['Throne Room'], 'carpet', '#6b1e24', ['noble', 'indoor'], 'throne 1-1 w; column 1-2; armor 0-2 w; candelabra 0-1', 'M'),
      rt('armory', ['Armoury'], 'stone', '#6e6a64', ['common', 'indoor'], 'armor 1-2 w; crate 1-2; anvil 0-1; barrel 0-1', 'S'),
      rt('chapel', ['Chapel'], 'stone', '#8a8478', ['noble', 'indoor'], 'pew 1-2; altar 1-1 w; candelabra 0-1', 'M'),
      rt('kitchen', ['Castle Kitchen'], 'flagstone', '#8a7a62', ['common', 'indoor'], 'cauldron 1-1; table 1-1; stool 1-2; barrel 0-2', 'M'),
      rt('stables', ['Stables'], 'dirt', '#8a6d45', ['common', 'outdoor'], 'horse 1-3; haystack 1-2; haybale 0-1', 'M', false),
      rt('courtyard', ['Courtyard', 'Bailey'], 'cobble', '#7f7a70', ['common', 'outdoor'], 'well 0-1 c; tree 0-2; cart 0-1; horse 0-1', 'L', false),
      rt('bedchamber', ['Royal Bedchamber'], 'carpet', '#3b2c5e', ['noble', 'indoor'], 'bed 1-1 w; wardrobe 0-1 w; chest 1-1; rug 0-1', 'M'),
      rt('tower', ['Watchtower', 'Wizard\'s Tower'], 'stone', '#5f5b55', ['common', 'indoor'], 'telescope 0-1; chest 0-1 k; cauldron 0-1; stool 0-1', 'S'),
      rt('garden', ['Herb Garden'], 'grass', '#5a7d40', ['noble', 'outdoor'], 'shrub 1-3; tree 0-1; bench 0-1', 'M', false),
    ],
    tagNames: { noble: 'a noble area', common: 'a common area', outdoor: 'the open air', indoor: 'the keep' },
    roles: [
      role('King', false, 'robe', ['crown'], ['#5a1f6b', '#7a1f2a']),
      role('Queen', true, 'gown', ['crown', 'tiara'], ['#5a1f6b', '#1f3a6b'], ['necklace']),
      role('Knight', null, 'armor', ['none'], ['#8a8f98']),
      role('Squire', null, 'tunic', ['none'], ['#4a6b2f', '#6b4a2f']),
      role('Jester', null, 'tunic', ['jester'], ['#a03a2a', '#2a5aa0']),
      role('Monk', false, 'robe', ['hood'], ['#5a4632']),
      role('Bandit', null, 'cloak', ['hood'], ['#2a2a2a', '#3a2e22']),
      role('Lady-in-waiting', true, 'gown', ['coif', 'none'], ['#2f6b5a', '#6b2f4a']),
      role('Blacksmith', false, 'apron', ['none'], ['#4a3a2a']),
      role('Alchemist', null, 'robe', ['wizard', 'none'], ['#2a3a6b', '#3a2a6b']),
      role('Bard', null, 'tunic', ['feathercap'], ['#8a5a2a', '#2a6b6b']),
      role('Cook', null, 'apron', ['coif'], ['#d8cfbf']),
    ],
    names: {
      m: ['Aldric', 'Baldwin', 'Cyrus', 'Drogo', 'Edric', 'Fulk', 'Godfrey', 'Hugh', 'Ivo', 'Jocelyn', 'Lambert', 'Merek', 'Nyle', 'Osric', 'Piers', 'Rowan', 'Simon', 'Tristan', 'Ulric', 'Warin', 'Gawain', 'Kendrick', 'Ywain'],
      f: ['Alys', 'Beatrix', 'Cecily', 'Dulcie', 'Elysande', 'Felice', 'Gwendolyn', 'Hawise', 'Isolde', 'Joan', 'Liliana', 'Matilda', 'Nicola', 'Odila', 'Petronilla', 'Rohesia', 'Sabine', 'Tephania', 'Wymarc', 'Yvette', 'Ermengarde', 'Agnes'],
    },
    titles: ['Treason in the {room}', 'The Poisoned Chalice', 'A Crown of Thorns', 'The Midwinter Feast', 'Blood Moon over {house}', 'The Silent Bells of {house}'],
    intros: [
      'The great gates of Castle {house} were barred for the night, and the feast was in full swing.',
      'Snow had trapped the court inside Castle {house} for a fortnight, and tempers had grown short.',
      'A tournament had drawn knights from every corner of the realm to Castle {house}.',
    ],
    music: { root: 50, scale: DORIAN, voice: 'pluck', tempo: 66 },
  },
  {
    id: 'pirate',
    name: 'Pirate Ship',
    short: 'Pirate Ship',
    blurb: 'Salt, starlight and a treasure map torn in two.',
    era: '1715',
    wall: '#2b1c12',
    wallLight: '#9a7448',
    board: '#0f1f2a',
    accent: '#c29a46',
    edgeWord: 'beside the ship\'s rail',
    rooms: [
      rt('maindeck', ['Main Deck'], 'deck', '#9a7346', ['above'], 'cannon 1-2 w; barrel 1-2; crate 0-2', 'L', false),
      rt('quarter', ['Quarterdeck'], 'deck', '#a07a4c', ['above'], 'helm 1-1; telescope 0-1; chest 0-1', 'M', false),
      rt('cabin', ["Captain's Cabin"], 'wood', '#6a3f24', ['below'], 'desk 1-1; chair 1-1 n:desk; bed 0-1 w; chest 1-1', 'M'),
      rt('galley', ['Galley'], 'wood', '#7a5434', ['below'], 'stove 1-1 w; table 1-1; stool 1-2; barrel 0-1', 'M'),
      rt('crew', ['Crew Quarters'], 'wood', '#6e4c30', ['below'], 'hammock 1-2; chest 0-1; barrel 0-1', 'M'),
      rt('hold', ['Cargo Hold'], 'wood', '#5c3f28', ['below'], 'crate 1-3; barrel 1-2', 'M'),
      rt('fore', ['Forecastle'], 'deck', '#9a7448', ['above'], 'cannon 1-1 w; crate 0-1; barrel 0-1', 'S', false),
      rt('lagoon', ['Lagoon', 'Shallows'], 'water', '#2f6f86', ['sea'], 'boat 1-1; rock 1-2', 'L', false),
      rt('beach', ['Smuggler\'s Beach'], 'sand', '#d6bb83', ['sea'], 'palm 1-2; rock 0-1; chest 0-1; barrel 0-1', 'M', false),
    ],
    tagNames: { above: 'above deck', below: 'below deck', sea: 'off the ship' },
    roles: [
      role('Captain', null, 'pirate', ['tricorn'], ['#6b1f1f', '#1f2f6b'], ['eyepatch', 'earrings', 'none']),
      role('First Mate', null, 'pirate', ['bandana'], ['#2f4a2f', '#6b5a1f']),
      role('Navigator', null, 'coat', ['tricorn', 'none'], ['#1f3a5a'], ['glasses', 'none']),
      role('Cook', null, 'apron', ['bandana'], ['#d8cfbf']),
      role('Gunner', null, 'pirate', ['bandana', 'none'], ['#3a3a3a', '#5a2a1f'], ['eyepatch', 'none']),
      role('Stowaway', null, 'peasant', ['none'], ['#6b5a40']),
      role('Governor\'s Daughter', true, 'gown', ['none'], ['#6b2f5a', '#2f5a6b'], ['pearls']),
      role('Quartermaster', null, 'coat', ['tricorn'], ['#3a2a1a']),
      role('Cabin Boy', false, 'peasant', ['bandana'], ['#8a7a5a']),
      role('Ship\'s Surgeon', null, 'coat', ['none'], ['#2a2a2a'], ['glasses']),
      role('Lookout', null, 'pirate', ['bandana'], ['#1f4a5a']),
    ],
    names: {
      m: ['Abel', 'Bartholomew', 'Calico', 'Dirk', 'Elias', 'Fletcher', 'Gideon', 'Hector', 'Isaac', 'Jonah', 'Kidd', 'Lazarus', 'Morgan', 'Nathaniel', 'Obadiah', 'Pike', 'Quill', 'Rackham', 'Silas', 'Tobias', 'Vane', 'Wyatt'],
      f: ['Anne', 'Bonny', 'Charlotte', 'Delphine', 'Esperanza', 'Flint', 'Grace', 'Hester', 'Isabela', 'Jade', 'Kestrel', 'Lucia', 'Mary', 'Nell', 'Ophira', 'Pearl', 'Rosa', 'Scarlett', 'Tempest', 'Verity', 'Winnie'],
    },
    titles: ['Dead Men Tell No Tales', 'Mutiny on the {ship}', 'The Black Spot', 'Fog on the {ship}', 'The Captain\'s Last Map', 'Doubloons and Daggers'],
    intros: [
      'The {ship} lay at anchor in a moonlit cove, her crew drunk on rum and rumours of gold.',
      'Three days out of Port Royal, a storm had driven the {ship} into strange waters.',
      'The {ship} had just taken a Spanish prize, and nobody agreed on how to split it.',
    ],
    music: { root: 45, scale: DORIAN, voice: 'pluck', tempo: 84 },
  },
  {
    id: 'egypt',
    name: 'Egyptian Palace',
    short: 'Palace',
    blurb: 'Sandstone, secrets and a curse nobody believes in.',
    era: '1290 BC',
    wall: '#4a3620',
    wallLight: '#d8b878',
    board: '#2a2016',
    accent: '#d0a449',
    edgeWord: 'beside the palace wall',
    rooms: [
      rt('throne', ['Hall of the Pharaoh'], 'marble', '#d9c59a', ['royal'], 'throne 1-1 w; column 1-2; statue 0-1; brazier 0-1', 'L'),
      rt('temple', ['Temple of Ra', 'Temple of Thoth'], 'stone', '#c8ad7c', ['sacred'], 'altar 1-1 w; obelisk 0-1; statue 1-1; brazier 0-1', 'M'),
      rt('tomb', ['Tomb Chamber'], 'stone', '#8f7655', ['sacred'], 'sarcophagus 1-1; urn 1-2; chest 0-1', 'M'),
      rt('garden', ['Palace Gardens'], 'grass', '#6e8f45', ['royal', 'outdoor'], 'palm 1-2; fountain 0-1 c; cushion 0-1; shrub 0-1', 'L', false),
      rt('market', ['Bazaar'], 'sand', '#d5b47a', ['outdoor'], 'camel 1-1; urn 1-2; crate 0-1; cart 0-1', 'M', false),
      rt('desert', ["Pharaoh's Dunes", 'Desert Road'], 'sand', '#e0c084', ['outdoor'], 'camel 1-2; palm 0-1; rock 1-2; tent 0-1', 'L', false),
      rt('chambers', ['Royal Chambers'], 'carpet', '#6b4a8a', ['royal'], 'bed 1-1 w; cushion 1-2; urn 0-1', 'M'),
      rt('nile', ['Nile Bank'], 'water', '#3f7f8f', ['outdoor'], 'boat 1-1; palm 0-1 ; rock 0-1', 'M', false),
      rt('scribes', ['House of Scribes'], 'stone', '#b89c6a', ['sacred'], 'desk 1-1; cushion 1-2; chest 0-1', 'S'),
    ],
    tagNames: { royal: 'a royal area', sacred: 'a sacred area', outdoor: 'the open air' },
    roles: [
      role('Pharaoh', null, 'egypt', ['nemes'], ['#d4a63a']),
      role('High Priest', null, 'robe', ['none'], ['#e8e0c8'], ['necklace']),
      role('Royal Scribe', null, 'egypt', ['none'], ['#e8e0c8']),
      role('Vizier', false, 'robe', ['none'], ['#2a4a6b'], ['necklace']),
      role('Queen', true, 'egypt', ['vulture'], ['#2a6b6b'], ['necklace', 'earrings']),
      role('Merchant', null, 'robe', ['turban'], ['#8a5a2a', '#2a5a8a']),
      role('Tomb Builder', false, 'egypt', ['none'], ['#d8cfb8']),
      role('Dancer', true, 'egypt', ['none'], ['#6b2a5a'], ['earrings']),
      role('Palace Guard', null, 'egypt', ['nemes'], ['#2a3a6b']),
      role('Physician', null, 'robe', ['none'], ['#e8e0c8']),
      role('Camel Driver', false, 'robe', ['turban'], ['#a0845a']),
    ],
    names: {
      m: ['Amenhotep', 'Bakari', 'Chenzira', 'Djedi', 'Ebo', 'Funsani', 'Gyasi', 'Horemheb', 'Imhotep', 'Jabari', 'Kamuzu', 'Lateef', 'Menna', 'Nakht', 'Osei', 'Paneb', 'Ramose', 'Sethi', 'Tutu', 'Userkaf', 'Wosret', 'Yuya'],
      f: ['Amunet', 'Bastet', 'Chione', 'Dendera', 'Eshe', 'Femi', 'Hatshepsut', 'Isis', 'Jamila', 'Kiya', 'Layla', 'Meritamen', 'Nefertari', 'Oya', 'Panya', 'Rashida', 'Sanura', 'Tiye', 'Urbi', 'Zahra'],
    },
    titles: ['The Curse of the {room}', 'Death on the Nile Bank', 'The Scarab Conspiracy', 'Sand in the Hourglass', 'The Eye of Horus', 'A Feast for Anubis'],
    intros: [
      'The Festival of Opet filled the palace of Pharaoh with music, incense and suspicion.',
      'A sandstorm had sealed the palace gates, and the court waited out the night by lamplight.',
      'The new tomb was nearly finished, and the royal household had come to inspect it.',
    ],
    music: { root: 50, scale: PHRYG, voice: 'pluck', tempo: 70 },
  },
  {
    id: 'western',
    name: 'Wild West Town',
    short: 'Frontier Town',
    blurb: 'Dust, double-crosses and a stagecoach at dawn.',
    era: '1878',
    wall: '#3a2414',
    wallLight: '#b08455',
    board: '#2a1d12',
    accent: '#c99a4a',
    edgeWord: 'at the edge of town',
    rooms: [
      rt('saloon', ['Saloon'], 'wood', '#8a5a34', ['indoor'], 'bar 1-1 w; barstool 1-2 n:bar; cardtable 0-1; piano 0-1 w; chair 0-2', 'L'),
      rt('sheriff', ["Sheriff's Office"], 'wood', '#6e4a2c', ['indoor'], 'desk 1-1; chair 1-1 n:desk; crate 0-1', 'S'),
      rt('bank', ['Bank'], 'checker', '#b8a582', ['indoor'], 'desk 1-1; chair 0-1 n:desk; chest 1-1 k', 'S'),
      rt('stables', ['Livery Stable'], 'dirt', '#8a6a42', ['outdoor'], 'horse 1-3; haystack 1-2; barrel 0-1', 'M', false),
      rt('street', ['Main Street'], 'dirt', '#a07a4c', ['outdoor'], 'horse 0-2; cart 0-1; barrel 0-2; well 0-1', 'L', false),
      rt('hotel', ['Hotel Room', 'Boarding House'], 'carpet', '#6b2e2e', ['indoor'], 'bed 1-1 w; wardrobe 0-1 w; chair 0-1', 'M'),
      rt('store', ['General Store'], 'wood', '#7a5434', ['indoor'], 'crate 1-2; barrel 1-2; table 0-1', 'M'),
      rt('desert', ['Desert Outskirts', 'Canyon Trail'], 'sand', '#d4a56a', ['outdoor'], 'cactus 1-3; rock 1-2; campfire 0-1; horse 0-1', 'L', false),
      rt('church', ['Chapel'], 'wood', '#9a7a52', ['indoor'], 'pew 1-2; altar 0-1 w', 'M'),
    ],
    tagNames: { indoor: 'a building', outdoor: 'the open air' },
    roles: [
      role('Sheriff', null, 'western', ['cowboy'], ['#7a5a34', '#4a3a2a'], ['badge']),
      role('Outlaw', null, 'western', ['cowboy'], ['#2a2a2a', '#5a1f1f'], ['none']),
      role('Saloon Owner', true, 'evening', ['none', 'flower'], ['#8a1f2f', '#1f5a3a'], ['necklace']),
      role('Banker', false, 'suit', ['bowler'], ['#2a2a2a'], ['glasses']),
      role('Gambler', null, 'coat', ['cowboy', 'none'], ['#2a1f3a'], ['none']),
      role('Preacher', false, 'coat', ['cowboy'], ['#1a1a1a']),
      role('Rancher', null, 'western', ['cowboy'], ['#6b4a2a', '#4a6b8a']),
      role('Schoolteacher', true, 'gown', ['bonnet', 'none'], ['#4a5a6b'], ['glasses']),
      role('Doctor', null, 'coat', ['bowler'], ['#3a3a3a'], ['glasses']),
      role('Prospector', false, 'western', ['cowboy'], ['#8a7050']),
      role('Bounty Hunter', null, 'western', ['cowboy'], ['#3a2e22'], ['none']),
      role('Telegraph Operator', null, 'suit', ['visor'], ['#5a5a4a']),
    ],
    names: {
      m: ['Amos', 'Buck', 'Clayton', 'Duke', 'Ezra', 'Floyd', 'Gus', 'Hank', 'Ike', 'Jesse', 'Klem', 'Levi', 'Mosby', 'Nate', 'Otis', 'Pete', 'Roscoe', 'Silas', 'Tex', 'Virgil', 'Wade', 'Zeke'],
      f: ['Abigail', 'Belle', 'Clara', 'Dolly', 'Etta', 'Faye', 'Georgia', 'Hattie', 'Ida', 'June', 'Kate', 'Lottie', 'Mae', 'Nora', 'Opal', 'Pearl', 'Ruby', 'Sadie', 'Tillie', 'Vera', 'Willa'],
    },
    titles: ['High Noon at {town}', 'The Last Stagecoach', 'A Fistful of Clues', 'Dead Man\'s Hand', 'Gold Fever', 'Showdown at the {room}'],
    intros: [
      'The stagecoach to {town} was late, and the whole town had gathered on Main Street to wait.',
      'A gold strike had turned the sleepy town of {town} upside down overnight.',
      'The saloon in {town} had just reopened after the big fire, and everyone came to celebrate.',
    ],
    music: { root: 47, scale: MAJPENT, voice: 'pluck', tempo: 90 },
  },
  {
    id: 'cruise',
    name: 'Luxury Cruise Ship',
    short: 'Ocean Liner',
    blurb: 'Champagne, chandeliers and no way off until port.',
    era: '1934',
    wall: '#1e2a33',
    wallLight: '#9fb2bf',
    board: '#0f1a22',
    accent: '#c8a656',
    edgeWord: 'beside the hull',
    rooms: [
      rt('ballroom', ['Grand Ballroom'], 'marble', '#ddd5c4', ['passenger', 'inside'], 'piano 0-1 w; table 1-2; chair 1-2 n:table; column 0-1', 'L'),
      rt('pool', ['Lido Deck'], 'tile', '#9fc5c9', ['passenger', 'deck'], 'pool 1-1 c; deckchair 1-3; plant 0-1', 'L', false),
      rt('dining', ['Dining Saloon'], 'carpet', '#5a2430', ['passenger', 'inside'], 'table 1-2; chair 2-3 n:table; plant 0-1 k', 'M'),
      rt('bridge', ['Bridge'], 'metal', '#7a8792', ['crew', 'inside'], 'console 1-2 w; helm 0-1; swivel 1-1 n:console; telescope 0-1', 'M'),
      rt('stateroom', ['First-Class Stateroom', 'Bridal Suite'], 'carpet', '#2e4560', ['passenger', 'inside'], 'bed 1-1 w; wardrobe 0-1 w; armchair 0-1', 'M'),
      rt('promenade', ['Promenade Deck'], 'deck', '#b08c5e', ['passenger', 'deck'], 'deckchair 1-2; lifeboat 1-1 w; bench 0-1', 'L', false),
      rt('lounge', ['Smoking Lounge', 'Card Room'], 'carpet', '#3d2b20', ['passenger', 'inside'], 'cardtable 1-1; armchair 1-2; bar 0-1 w', 'M'),
      rt('engine', ['Engine Room'], 'metal', '#5e656b', ['crew', 'inside'], 'generator 1-2; crate 0-1; rack 0-1', 'M'),
      rt('galley', ['Ship\'s Galley'], 'tile', '#c8c8c0', ['crew', 'inside'], 'stove 1-2 w; table 1-1; stool 0-1', 'S'),
    ],
    tagNames: { passenger: 'a passenger area', crew: 'a crew-only area', deck: 'on an open deck', inside: 'indoors' },
    roles: [
      role('Captain', null, 'uniform', ['captaincap'], ['#1c2a44']),
      role('Heiress', true, 'evening', ['none', 'flower'], ['#6b1f3a', '#1f4a6b', '#2f2f2f'], ['pearls', 'necklace']),
      role('Tycoon', false, 'tux', ['tophat', 'none'], ['#1a1a1a'], ['monocle', 'none']),
      role('Steward', null, 'uniform', ['bellhop'], ['#e8e2d4']),
      role('Ship\'s Doctor', null, 'suit', ['none'], ['#e8e2d4'], ['glasses']),
      role('Jazz Singer', true, 'evening', ['flower'], ['#7a1f2f', '#3a1f5a'], ['earrings']),
      role('Novelist', null, 'tweed', ['none', 'bowler'], ['#5a4a3a'], ['glasses', 'pipe']),
      role('Engineer', null, 'jumpsuit', ['flatcap'], ['#4a5a6b']),
      role('Countess', true, 'evening', ['tiara'], ['#2f1f4a'], ['necklace']),
      role('Bandleader', false, 'tux', ['none'], ['#1a1a1a']),
      role('Art Dealer', null, 'suit', ['none'], ['#3a3a4a'], ['glasses']),
      role('Honeymooner', null, 'suit', ['none'], ['#4a3a2a']),
    ],
    names: {
      m: ['Alistair', 'Bertram', 'Clarence', 'Dashiell', 'Everett', 'Fitzgerald', 'Gatsby', 'Harold', 'Irving', 'Julian', 'Leopold', 'Maxwell', 'Nelson', 'Oscar', 'Preston', 'Raymond', 'Sterling', 'Theodore', 'Vincent', 'Winston'],
      f: ['Ava', 'Bette', 'Coco', 'Daphne', 'Evelyn', 'Fay', 'Gloria', 'Harlow', 'Iris', 'Jean', 'Kay', 'Louise', 'Marlene', 'Nancy', 'Olive', 'Pauline', 'Rita', 'Stella', 'Thelma', 'Vivian', 'Zelda'],
    },
    titles: ['Murder on the {ship}', 'The Captain\'s Table', 'Midnight in the Mid-Atlantic', 'The Missing Diamond', 'Last Call on the {room}', 'Rough Seas'],
    intros: [
      'Four nights out of Southampton, the {ship} was the most glamorous address on the Atlantic.',
      'A gala dinner aboard the {ship} was meant to celebrate the voyage\'s halfway mark.',
      'The {ship} steamed through thick fog while the band played on in the ballroom.',
    ],
    music: { root: 53, scale: DORIAN, voice: 'marimba', tempo: 96 },
  },
  {
    id: 'haunted',
    name: 'Haunted Manor',
    short: 'Haunted Manor',
    blurb: 'Candlelight, cobwebs and a séance gone very wrong.',
    era: '1901',
    wall: '#17141c',
    wallLight: '#6b6280',
    board: '#0d0b11',
    accent: '#a08bc0',
    edgeWord: 'beside an outer wall',
    rooms: [
      rt('crypt', ['Crypt'], 'stone', '#4f4b55', ['below', 'indoor'], 'coffin 1-2; candelabra 0-1; statue 0-1', 'M'),
      rt('chapel', ['Old Chapel'], 'stone', '#5d5866', ['ground', 'indoor'], 'pew 1-2; altar 1-1 w; candelabra 0-1', 'M'),
      rt('graveyard', ['Graveyard'], 'grass', '#3d4a3a', ['outdoor'], 'gravestone 2-4; tree 0-1; statue 0-1', 'L', false),
      rt('library', ['Forbidden Library'], 'parquet', '#4a3326', ['ground', 'indoor'], 'bookshelf 1-2 w; armchair 1-1; candelabra 0-1', 'M'),
      rt('parlour', ['Parlour'], 'carpet', '#3d1f2a', ['ground', 'indoor'], 'sofa 1-1; fireplace 0-1 w; clock 0-1 w; armchair 0-1', 'M'),
      rt('attic', ['Attic'], 'wood', '#5a4533', ['upstairs', 'indoor'], 'crate 1-2; wardrobe 0-1 w; chair 0-1; rug 0-1', 'M'),
      rt('seance', ['Séance Room'], 'carpet', '#2a1d3a', ['ground', 'indoor'], 'table 1-1 c; chair 2-3 n:table; candelabra 0-1', 'M'),
      rt('greenhouse', ['Withered Greenhouse'], 'tile', '#6a7466', ['ground', 'indoor'], 'plant 1-2; cauldron 0-1; bench 0-1', 'S'),
      rt('bedroom', ['Nursery', 'Master Bedroom'], 'carpet', '#33303d', ['upstairs', 'indoor'], 'bed 1-1 w; wardrobe 0-1 w; rug 0-1', 'M'),
    ],
    tagNames: { upstairs: 'upstairs', below: 'below ground', ground: 'the ground floor', outdoor: 'the grounds', indoor: 'the manor' },
    roles: [
      role('Medium', true, 'cloak', ['veil', 'none'], ['#3a1f4a', '#1f1f2a'], ['earrings', 'necklace']),
      role('Skeptic', null, 'coat', ['tophat', 'none'], ['#2a2a2a'], ['monocle', 'glasses']),
      role('Groundskeeper', false, 'tweed', ['flatcap'], ['#3a3a2a']),
      role('Widow', true, 'gown', ['veil'], ['#151515']),
      role('Heir', null, 'coat', ['none'], ['#2a2a3a']),
      role('Housekeeper', true, 'apron', ['maidcap', 'none'], ['#2a2a2a']),
      role('Ghost Hunter', null, 'tweed', ['bowler'], ['#4a3a2a'], ['glasses']),
      role('Butler', false, 'coat', ['none'], ['#141414']),
      role('Occultist', null, 'robe', ['hood'], ['#2a1a3a']),
      role('Poet', null, 'cloak', ['none'], ['#3a2a3a']),
      role('Antiquarian', null, 'tweed', ['none'], ['#4a4030'], ['glasses']),
    ],
    names: {
      m: ['Alaric', 'Basil', 'Corvin', 'Damien', 'Edgar', 'Fenwick', 'Grimsby', 'Hollis', 'Ichabod', 'Jarvis', 'Lucian', 'Mortimer', 'Neville', 'Orrin', 'Poe', 'Rupert', 'Silas', 'Thorne', 'Vlad', 'Wendell'],
      f: ['Agatha', 'Bellatrix', 'Cordelia', 'Drusilla', 'Elvira', 'Fern', 'Griselda', 'Hester', 'Isadora', 'Jessamine', 'Lenore', 'Morticia', 'Nyx', 'Ophelia', 'Perpetua', 'Raven', 'Seraphina', 'Tabitha', 'Vesper', 'Wilhelmina'],
    },
    titles: ['The Séance at {house}', 'Whispers in the {room}', 'The Thirteenth Chime', 'A Ghost of a Chance', 'The Cold Spot', 'Midnight at {house} Manor'],
    intros: [
      'A medium had promised to contact the late master of {house} Manor at the stroke of midnight.',
      'Thunder rolled over {house} Manor as the heirs gathered to divide the cursed estate.',
      'Nobody had lived at {house} Manor for forty years, until tonight.',
    ],
    music: { root: 45, scale: HARM, voice: 'glass', tempo: 54 },
  },
  {
    id: 'estate',
    name: 'Country Estate',
    short: 'Country Estate',
    blurb: 'Tweed, tennis and a hunting party with a hidden motive.',
    era: '1926',
    wall: '#2d2618',
    wallLight: '#a89a72',
    board: '#1a1811',
    accent: '#b9a052',
    edgeWord: 'at the edge of the estate',
    rooms: [
      rt('drawing', ['Drawing Room'], 'carpet', '#5a3a2a', ['house'], 'sofa 1-1; armchair 1-2; piano 0-1 w; fireplace 0-1 w', 'L'),
      rt('morning', ['Morning Room'], 'parquet', '#9a7448', ['house'], 'table 1-1; chair 1-2 n:table; plant 0-1 k', 'M'),
      rt('gunroom', ['Gun Room'], 'wood', '#5a3a22', ['house'], 'crate 0-1; armchair 0-1; bookshelf 0-1 w; desk 0-1', 'S'),
      rt('stables', ['Stables'], 'dirt', '#8a6a42', ['grounds'], 'horse 1-3; haystack 0-1; haybale 0-1', 'M', false),
      rt('rose', ['Rose Garden'], 'grass', '#5e8a4a', ['grounds'], 'shrub 1-3; fountain 0-1 c; bench 0-1; statue 0-1', 'L', false),
      rt('orangery', ['Orangery'], 'tile', '#d0c7ae', ['house'], 'palm 1-2; plant 0-2; armchair 0-1', 'M'),
      rt('maze', ['Hedge Maze'], 'grass', '#4f7a3e', ['grounds'], 'shrub 2-4; statue 0-1 c', 'L', false),
      rt('boathouse', ['Boathouse', 'Lake'], 'water', '#4a7a86', ['grounds'], 'boat 1-1; crate 0-1', 'M', false),
      rt('lawn', ['Croquet Lawn', 'Tea Lawn'], 'grass', '#6a9a52', ['grounds'], 'table 0-1; chair 0-2; tree 1-2', 'L', false),
      rt('kitchen', ['Kitchen'], 'checker', '#cfc8b2', ['house'], 'stove 1-1 w; table 1-1; stool 0-1', 'M'),
    ],
    tagNames: { house: 'the house', grounds: 'the grounds' },
    roles: [
      role('Major', false, 'tweed', ['flatcap', 'none'], ['#5a5236'], ['monocle', 'none']),
      role('Lady of the House', true, 'gown', ['none'], ['#3a4a5a'], ['pearls']),
      role('Debutante', true, 'evening', ['flower', 'none'], ['#c8a0a8', '#a0c8b8'], ['pearls']),
      role('Chauffeur', false, 'uniform', ['captaincap'], ['#2a2a2a']),
      role('Gamekeeper', false, 'tweed', ['flatcap'], ['#4a5030']),
      role('Cook', true, 'apron', ['maidcap'], ['#e8e2d4']),
      role('Tennis Star', null, 'suit', ['none'], ['#e8e4dc']),
      role('Racing Driver', null, 'jumpsuit', ['none'], ['#6b1f1f']),
      role('Archaeologist', null, 'tweed', ['sunhat'], ['#8a7a5a'], ['glasses']),
      role('Butler', false, 'coat', ['none'], ['#1e1e24']),
      role('Bright Young Thing', null, 'suit', ['none'], ['#4a3a6b']),
    ],
    names: {
      m: ['Algernon', 'Bertie', 'Cuthbert', 'Digby', 'Evelyn', 'Freddie', 'Gerald', 'Hugo', 'Ivor', 'Jeeves', 'Kit', 'Lancelot', 'Monty', 'Neville', 'Oliver', 'Peregrine', 'Rollo', 'Stanley', 'Tarquin', 'Wilfred'],
      f: ['Agatha', 'Bunty', 'Cressida', 'Daisy', 'Edith', 'Felicity', 'Gwendolen', 'Hermione', 'Isobel', 'Jemima', 'Lettice', 'Marjorie', 'Nancy', 'Olivia', 'Phyllida', 'Rosamund', 'Sylvia', 'Tuppence', 'Violet', 'Wilhelmina'],
    },
    titles: ['Murder at {house} Park', 'The Shooting Party', 'A Weekend in the Country', 'The Croquet Mallet Mystery', 'Tea, Then Treachery', 'The {room} Incident'],
    intros: [
      'The annual shooting weekend at {house} Park had drawn the usual crowd of relatives and rivals.',
      'A summer fête at {house} Park ended abruptly when the bell for dinner went unanswered.',
      'Rain kept the house party at {house} Park indoors, and old grudges came out to play.',
    ],
    music: { root: 55, scale: [0, 2, 4, 5, 7, 9, 11], voice: 'pluck', tempo: 80 },
  },
  {
    id: 'hotel',
    name: 'Modern Hotel',
    short: 'Hotel',
    blurb: 'Room service, rooftop views and a guest who never checked out.',
    era: 'Today',
    wall: '#1c1f24',
    wallLight: '#9aa3ad',
    board: '#101216',
    accent: '#c7a35a',
    edgeWord: 'beside an outer wall',
    rooms: [
      rt('lobby', ['Lobby'], 'marble', '#d8d4cc', ['guest'], 'desk 1-1; sofa 0-1; plant 1-2; luggage 0-1', 'L'),
      rt('penthouse', ['Penthouse Suite'], 'carpet', '#47506b', ['guest'], 'bed 1-1 w; sofa 0-1; plant 0-1 k; lamp 0-1', 'L'),
      rt('rooftop', ['Rooftop Pool'], 'tile', '#a8cfd2', ['guest', 'outdoor'], 'pool 1-1 c; deckchair 1-3; plant 0-1', 'L', false),
      rt('restaurant', ['Restaurant'], 'wood', '#7a5434', ['guest'], 'table 1-3; chair 1-3 n:table', 'M'),
      rt('bar', ['Cocktail Bar'], 'wood', '#3a2a22', ['guest'], 'bar 1-1 w; barstool 1-2 n:bar; armchair 0-1', 'M'),
      rt('spa', ['Spa'], 'tile', '#c9d6cf', ['guest'], 'bathtub 1-1; cushion 0-2; plant 0-1', 'S'),
      rt('conference', ['Conference Room'], 'carpet', '#3a4048', ['staff'], 'longtable 1-1 c; swivel 1-3 n:longtable', 'M'),
      rt('kitchen', ['Hotel Kitchen'], 'tile', '#bcbcb4', ['staff'], 'stove 1-2 w; table 1-1; stool 0-1', 'M'),
      rt('security', ['Security Office'], 'metal', '#5a6068', ['staff'], 'console 1-1 w; swivel 1-1 n:console; rack 0-1', 'S'),
    ],
    tagNames: { guest: 'a guest area', staff: 'a staff-only area', outdoor: 'the open air' },
    roles: [
      role('Hotel Manager', null, 'suit', ['none'], ['#1f2a3a']),
      role('Celebrity Chef', null, 'apron', ['chef'], ['#f0ece4']),
      role('Influencer', null, 'evening', ['none'], ['#c84a6b', '#4a8ac8'], ['earrings', 'glasses']),
      role('Concierge', null, 'uniform', ['bellhop', 'none'], ['#5a1f2a']),
      role('Tech Founder', null, 'suit', ['none'], ['#2a2a2a'], ['glasses']),
      role('Bellhop', null, 'uniform', ['bellhop'], ['#8a1f2a']),
      role('Bartender', null, 'suit', ['none'], ['#1a1a1a']),
      role('Film Director', null, 'suit', ['beret', 'none'], ['#3a3a3a'], ['glasses']),
      role('Security Chief', null, 'suit', ['headset'], ['#1a1a1a']),
      role('Pop Star', null, 'evening', ['none'], ['#6b2fa0', '#c8a028'], ['earrings']),
      role('Investor', null, 'suit', ['none'], ['#2a3a4a']),
      role('Housekeeper', null, 'apron', ['none'], ['#4a5a6b']),
    ],
    names: {
      m: ['Aiden', 'Blake', 'Caleb', 'Dev', 'Ethan', 'Felix', 'Gabriel', 'Hiro', 'Idris', 'Jonah', 'Kai', 'Luca', 'Marcus', 'Nico', 'Omar', 'Rafael', 'Sami', 'Theo', 'Vikram', 'Wes', 'Yusuf', 'Zane'],
      f: ['Aisha', 'Bianca', 'Chloe', 'Dani', 'Elena', 'Freya', 'Gemma', 'Hana', 'Ines', 'Jade', 'Keiko', 'Lena', 'Maya', 'Nadia', 'Olivia', 'Priya', 'Rosa', 'Sofia', 'Tara', 'Valentina', 'Yara', 'Zoe'],
    },
    titles: ['Do Not Disturb', 'Checkout Time', 'Room Service', 'The Penthouse Problem', 'Five-Star Fatality', 'Late Check-In'],
    intros: [
      'The Grand {house} Hotel was hosting a glittering launch party on its rooftop.',
      'A film festival had filled every suite of the {house} Hotel with stars and their entourages.',
      'The {house} Hotel\'s power flickered during a storm, and the lifts stopped for an hour.',
    ],
    music: { root: 48, scale: DORIAN, voice: 'pad', tempo: 88 },
  },
  {
    id: 'casino',
    name: 'Grand Casino',
    short: 'Casino',
    blurb: 'High stakes, low lights and a jackpot worth killing for.',
    era: '1962',
    wall: '#1d1416',
    wallLight: '#a0705a',
    board: '#110b0c',
    accent: '#d0aa52',
    edgeWord: 'beside an outer wall',
    rooms: [
      rt('floor', ['Gaming Floor'], 'carpet', '#6b1f26', ['public'], 'slots 1-3 w; roulette 0-1 c; barstool 0-2', 'L'),
      rt('highroller', ['High-Roller Room'], 'carpet', '#2a3d2e', ['public'], 'cardtable 1-2; armchair 1-2; bar 0-1 w', 'M'),
      rt('cashier', ['Cashier\'s Cage'], 'tile', '#b8b0a0', ['restricted'], 'desk 1-1; swivel 1-1 n:desk; chest 0-1 k', 'S'),
      rt('stage', ['Showroom'], 'wood', '#5a3a2a', ['public'], 'piano 1-1 w; chair 1-3; lamp 0-1', 'L'),
      rt('lounge', ['Velvet Lounge'], 'carpet', '#3a1f3a', ['public'], 'bar 1-1 w; barstool 1-2 n:bar; sofa 0-1', 'M'),
      rt('vault', ['Vault'], 'metal', '#6a6a6a', ['restricted'], 'chest 1-2; crate 0-2', 'S'),
      rt('security', ['Eye in the Sky'], 'metal', '#4a5058', ['restricted'], 'console 1-2 w; swivel 1-1 n:console; rack 0-1', 'S'),
      rt('office', ['Owner\'s Office'], 'parquet', '#6a4428', ['restricted'], 'desk 1-1; chair 1-1 n:desk; bookshelf 0-1 w; plant 0-1 k', 'M'),
      rt('terrace', ['Garden Terrace'], 'tile', '#bfb59a', ['public', 'outdoor'], 'fountain 0-1 c; palm 1-2; bench 0-1', 'M', false),
    ],
    tagNames: { public: 'a public area', restricted: 'a restricted area', outdoor: 'the open air' },
    roles: [
      role('Casino Owner', null, 'tux', ['none'], ['#1a1a1a'], ['monocle', 'none']),
      role('Croupier', null, 'tux', ['visor', 'none'], ['#1a1a1a']),
      role('Card Shark', null, 'suit', ['none', 'bowler'], ['#2a2a3a'], ['glasses']),
      role('Lounge Singer', true, 'evening', ['flower'], ['#a01f3a', '#1f3a6b'], ['earrings', 'necklace']),
      role('Heiress', true, 'evening', ['tiara', 'none'], ['#2a2a2a', '#c8a028'], ['pearls']),
      role('Bodyguard', null, 'suit', ['none'], ['#141414'], ['glasses']),
      role('Cashier', null, 'uniform', ['visor'], ['#3a4a3a']),
      role('Magician', null, 'tux', ['tophat'], ['#1a1a1a']),
      role('Detective', null, 'coat', ['bowler'], ['#4a4030']),
      role('Showgirl', true, 'evening', ['feathercap'], ['#c8a0d8', '#d84a6b']),
      role('Oil Baron', false, 'suit', ['cowboy'], ['#5a4a3a']),
    ],
    names: {
      m: ['Ace', 'Benny', 'Carlo', 'Dino', 'Enzo', 'Frankie', 'Gino', 'Harvey', 'Ike', 'Johnny', 'Lucky', 'Mickey', 'Nicky', 'Ozzie', 'Rocco', 'Sammy', 'Tony', 'Vito', 'Walt'],
      f: ['Audrey', 'Bunny', 'Candy', 'Dolores', 'Eva', 'Fifi', 'Gina', 'Honey', 'Ivy', 'Josie', 'Kitty', 'Lola', 'Mimi', 'Nina', 'Peggy', 'Roxie', 'Sophia', 'Trixie', 'Velma'],
    },
    titles: ['All In', 'The House Always Wins', 'Snake Eyes', 'Double or Nothing', 'Last Spin of the Wheel', 'The Jackpot Job'],
    intros: [
      'The {house} Casino was celebrating its grand reopening, and the tables never stopped.',
      'A record jackpot at the {house} Casino had everyone talking, and someone scheming.',
      'At three in the morning, the {house} Casino was at its busiest and least observant.',
    ],
    music: { root: 46, scale: [0, 3, 5, 6, 7, 10], voice: 'pad', tempo: 92 },
  },
  {
    id: 'village',
    name: 'Medieval Village',
    short: 'Village',
    blurb: 'Market day, mischief and a well with something at the bottom.',
    era: '1320',
    wall: '#2e2418',
    wallLight: '#9a8460',
    board: '#1a160f',
    accent: '#ae8f4a',
    edgeWord: 'at the edge of the village',
    rooms: [
      rt('green', ['Village Green'], 'grass', '#6a8a48', ['outdoor'], 'well 1-1 c; tree 0-2; bench 0-1', 'L', false),
      rt('smithy', ['Smithy'], 'dirt', '#7a6248', ['indoor'], 'anvil 1-1; brazier 1-1; barrel 0-1', 'S'),
      rt('tavern', ['The Crooked Tankard'], 'wood', '#7a5434', ['indoor'], 'longtable 1-1; bench 1-2 n:longtable; barrel 0-2; fireplace 0-1 w', 'L'),
      rt('farm', ['Farmstead'], 'dirt', '#94744a', ['outdoor'], 'haystack 1-2; haybale 0-1; cart 0-1; horse 0-1', 'L', false),
      rt('market', ['Market Square'], 'cobble', '#8a8478', ['outdoor'], 'cart 1-1; crate 1-2; barrel 0-1', 'M', false),
      rt('church', ['Parish Church'], 'stone', '#8a8478', ['indoor'], 'pew 1-2; altar 1-1 w', 'M'),
      rt('herbalist', ["Herbalist's Hut"], 'wood', '#6a5032', ['indoor'], 'cauldron 1-1; table 0-1; plant 1-2', 'S'),
      rt('orchard', ['Orchard'], 'grass', '#5a7f40', ['outdoor'], 'tree 2-3; haybale 0-1', 'M', false),
      rt('mill', ['Watermill', 'Millpond'], 'water', '#4a7a80', ['outdoor'], 'boat 0-1; rock 1-2', 'M', false),
    ],
    tagNames: { indoor: 'a building', outdoor: 'the open air' },
    roles: [
      role('Reeve', false, 'tunic', ['coif', 'none'], ['#5a4a2a']),
      role('Blacksmith', null, 'apron', ['none'], ['#3a2a1a']),
      role('Miller', null, 'peasant', ['coif'], ['#b8a888']),
      role('Herbalist', true, 'cloak', ['hood', 'none'], ['#3a5a3a']),
      role('Tavern Keeper', null, 'apron', ['none'], ['#6b4a2a']),
      role('Friar', false, 'robe', ['hood', 'none'], ['#6b5034']),
      role('Shepherd', null, 'peasant', ['feathercap', 'none'], ['#8a8a6a']),
      role('Tax Collector', false, 'robe', ['feathercap'], ['#3a2a5a']),
      role('Minstrel', null, 'tunic', ['feathercap'], ['#a05a2a', '#2a6b5a']),
      role('Weaver', true, 'peasant', ['coif'], ['#6b5a8a']),
      role('Baker', null, 'apron', ['coif'], ['#e8dcc4']),
      role('Squire', null, 'tunic', ['none'], ['#2f4a6b']),
    ],
    names: {
      m: ['Adam', 'Bartram', 'Colin', 'Dunstan', 'Elric', 'Fendrel', 'Gilbert', 'Hamon', 'Ivo', 'Jordan', 'Lucas', 'Martin', 'Nob', 'Odo', 'Peter', 'Ralf', 'Stephen', 'Thomas', 'Walter', 'Wat'],
      f: ['Alice', 'Bertha', 'Clarice', 'Denise', 'Emma', 'Frideswide', 'Gillian', 'Helewise', 'Isabel', 'Juliana', 'Lettice', 'Margery', 'Nesta', 'Orabel', 'Parnel', 'Rose', 'Sarra', 'Tiffany', 'Wenna', 'Avelina'],
    },
    titles: ['Market Day Mischief', 'The Miller\'s Tale', 'A Pinch of Nightshade', 'Harvest Moon', 'Trouble at {village}', 'The Well of Whispers'],
    intros: [
      'Market day in {village} had brought pedlars, pilgrims and a fair share of pickpockets.',
      'The harvest festival in {village} was the merriest in memory, until the bell tolled.',
      'A travelling minstrel arrived in {village} with a song that named a secret.',
    ],
    music: { root: 52, scale: DORIAN, voice: 'pluck', tempo: 100 },
  },
  {
    id: 'arctic',
    name: 'Arctic Research Station',
    short: 'Polar Station',
    blurb: 'Whiteout, isolation and a sample that should not exist.',
    era: '1984',
    wall: '#1d2830',
    wallLight: '#b8cad6',
    board: '#0d151b',
    accent: '#c9a85a',
    edgeWord: 'beside the outer hull',
    rooms: [
      rt('lab', ['Laboratory'], 'tile', '#cfd6da', ['inside'], 'console 1-1 w; desk 1-1; swivel 1-1 n:desk; rack 0-1', 'M'),
      rt('mess', ['Mess Hall'], 'metal', '#8a9298', ['inside'], 'table 1-2; chair 1-3 n:table; stove 0-1 w', 'L'),
      rt('bunks', ['Bunk Room'], 'metal', '#6e7880', ['inside'], 'bunk 1-2 w; chest 0-1', 'M'),
      rt('garage', ['Vehicle Bay'], 'metal', '#5a6268', ['inside'], 'snowmobile 1-2; crate 0-2; generator 0-1', 'M'),
      rt('ice', ['Ice Field', 'Glacier Edge'], 'snow', '#e4eef3', ['outdoor'], 'rock 1-2; sled 0-1; dish 0-1; pine 0-1', 'L', false),
      rt('comms', ['Radio Room'], 'metal', '#4f5a62', ['inside'], 'console 1-2 w; swivel 1-1 n:console; rack 0-1', 'S'),
      rt('green', ['Hydroponics'], 'tile', '#b7c9b8', ['inside'], 'pod 1-3; plant 0-1', 'M'),
      rt('obs', ['Observatory'], 'metal', '#3d4852', ['inside'], 'telescope 1-1 c; swivel 0-1; desk 0-1', 'S'),
      rt('dogs', ['Dog Kennels'], 'snow', '#d8e2e6', ['outdoor'], 'sled 1-2; crate 0-1; haybale 0-1', 'M', false),
    ],
    tagNames: { inside: 'inside the station', outdoor: 'out on the ice' },
    roles: [
      role('Station Chief', null, 'parka', ['none'], ['#a03a2a']),
      role('Glaciologist', null, 'parka', ['ushanka', 'none'], ['#2a5a8a'], ['glasses']),
      role('Biologist', null, 'labcoat', ['none'], ['#f0f0ec'], ['glasses']),
      role('Pilot', null, 'jumpsuit', ['headset', 'none'], ['#5a6b3a']),
      role('Radio Operator', null, 'jumpsuit', ['headset'], ['#4a4a5a']),
      role('Mechanic', null, 'jumpsuit', ['beanie'], ['#c86a2a']),
      role('Cook', null, 'apron', ['beanie'], ['#e8e2d4']),
      role('Doctor', null, 'labcoat', ['none'], ['#f0f0ec'], ['glasses']),
      role('Geologist', null, 'parka', ['beanie'], ['#6b5a2a']),
      role('Dog Handler', null, 'parka', ['ushanka'], ['#3a4a2a']),
      role('Astronomer', null, 'parka', ['none'], ['#2a2a4a'], ['glasses']),
      role('Journalist', null, 'parka', ['beanie'], ['#7a2a4a']),
    ],
    names: {
      m: ['Anders', 'Bjorn', 'Callum', 'Dmitri', 'Erik', 'Finn', 'Gunnar', 'Hamish', 'Ivan', 'Jakob', 'Kristof', 'Lars', 'Magnus', 'Nils', 'Oskar', 'Pavel', 'Rune', 'Sven', 'Tomas', 'Viktor'],
      f: ['Astrid', 'Brita', 'Cora', 'Dagny', 'Elin', 'Frida', 'Greta', 'Helga', 'Ingrid', 'Johanna', 'Kaja', 'Liv', 'Maren', 'Nadia', 'Oksana', 'Petra', 'Rina', 'Sigrid', 'Tove', 'Vera'],
    },
    titles: ['Whiteout', 'The Long Night', 'Sample 47', 'Frozen Signal', 'Minus Forty', 'The Last Supply Drop'],
    intros: [
      'A six-day blizzard had cut {station} Station off from the world, and the radio had gone quiet.',
      'The last supply plane of the season had just left {station} Station.',
      'The crew of {station} Station were celebrating midwinter, the darkest night of the year.',
    ],
    music: { root: 48, scale: LYDIAN, voice: 'glass', tempo: 58 },
  },
  {
    id: 'island',
    name: 'Tropical Island',
    short: 'Island',
    blurb: 'Palm trees, sunburn and a treasure hunt turned deadly.',
    era: '1958',
    wall: '#2a2216',
    wallLight: '#c8b07a',
    board: '#0c2a30',
    accent: '#d6ac52',
    edgeWord: 'on the shoreline',
    rooms: [
      rt('beach', ['White Beach', 'Sunset Beach'], 'sand', '#e6d09a', ['shore'], 'palm 1-2; deckchair 0-2; rock 0-1', 'L', false),
      rt('lagoon', ['Blue Lagoon'], 'water', '#3fa0a8', ['shore'], 'boat 1-1; rock 1-2', 'L', false),
      rt('jungle', ['Jungle', 'Rainforest Trail'], 'grass', '#3f6f3a', ['inland'], 'tree 1-2; shrub 1-2; palm 0-1', 'L', false),
      rt('bar', ['Tiki Bar'], 'wood', '#9a7448', ['shore'], 'bar 1-1; barstool 1-2 n:bar; hammock 0-1', 'M', false),
      rt('camp', ['Explorers\' Camp'], 'dirt', '#8a6a46', ['inland'], 'tent 0-1; campfire 1-1; crate 1-2', 'M', false),
      rt('lighthouse', ['Lighthouse'], 'stone', '#9a948a', ['shore'], 'telescope 1-1; crate 0-1; chair 0-1', 'S'),
      rt('cove', ['Smugglers\' Cove'], 'sand', '#d8bf88', ['shore'], 'chest 1-1; rock 1-2; barrel 0-1', 'M', false),
      rt('villa', ['Beach Villa'], 'wood', '#a07a50', ['inland'], 'bed 1-1 w; sofa 0-1; plant 0-1', 'M'),
      rt('ruins', ['Temple Ruins'], 'stone', '#8a8a76', ['inland'], 'statue 1-1; column 1-2; altar 0-1', 'M', false),
    ],
    tagNames: { shore: 'on the shore', inland: 'inland' },
    roles: [
      role('Treasure Hunter', null, 'hawaiian', ['sunhat'], ['#c84a2a', '#2a8a6b']),
      role('Movie Star', null, 'evening', ['sunhat', 'none'], ['#e86b8a', '#2a6bc8'], ['glasses']),
      role('Pilot', null, 'jumpsuit', ['none'], ['#8a7a4a'], ['glasses']),
      role('Resort Owner', null, 'suit', ['none'], ['#e8e2d4']),
      role('Diver', null, 'hawaiian', ['none'], ['#2a6b8a']),
      role('Botanist', null, 'hawaiian', ['sunhat'], ['#5a8a3a'], ['glasses']),
      role('Lighthouse Keeper', false, 'pirate', ['captaincap'], ['#2a3a5a']),
      role('Bartender', null, 'hawaiian', ['none'], ['#c8a02a', '#c83a5a']),
      role('Honeymooner', null, 'hawaiian', ['none'], ['#e88a5a']),
      role('Archaeologist', null, 'tweed', ['sunhat'], ['#8a7a5a'], ['glasses']),
      role('Sailor', null, 'uniform', ['captaincap'], ['#e8e8e8']),
    ],
    names: {
      m: ['Akoni', 'Bruno', 'Carlos', 'Dante', 'Emilio', 'Finn', 'Gil', 'Hugo', 'Ike', 'Jack', 'Keanu', 'Leo', 'Mateo', 'Nalu', 'Orlando', 'Pablo', 'Rafe', 'Sandy', 'Tiago', 'Wiremu'],
      f: ['Alana', 'Bonita', 'Coral', 'Delia', 'Esme', 'Flora', 'Gia', 'Hina', 'Iolana', 'Jasmine', 'Kalea', 'Luana', 'Marina', 'Noelani', 'Opal', 'Pua', 'Rosita', 'Sol', 'Tallulah', 'Valeria'],
    },
    titles: ['Paradise Lost', 'The Coconut Conspiracy', 'X Marks the Spot', 'Low Tide', 'The Castaway Code', 'Sun, Sea and Suspects'],
    intros: [
      'A seaplane had dropped a party of treasure hunters on the beach of {isle} Island.',
      'The resort on {isle} Island was closed for the season, apart from a few very private guests.',
      'A tropical storm stranded everyone on {isle} Island for one very long night.',
    ],
    music: { root: 53, scale: MAJPENT, voice: 'marimba', tempo: 104 },
  },
  {
    id: 'roman',
    name: 'Roman Villa',
    short: 'Roman Villa',
    blurb: 'Marble, mosaics and a senator with too many enemies.',
    era: '44 BC',
    wall: '#3a2a20',
    wallLight: '#d0b490',
    board: '#21180f',
    accent: '#c99e4c',
    edgeWord: 'beside the outer wall',
    rooms: [
      rt('atrium', ['Atrium'], 'mosaic', '#c9b08a', ['public'], 'fountain 1-1 c; column 1-2; statue 0-1; plant 0-1', 'L'),
      rt('triclinium', ['Triclinium'], 'mosaic', '#a06a48', ['public'], 'couch 1-2; table 1-1 c', 'M'),
      rt('baths', ['Bathhouse'], 'marble', '#d8d8d0', ['public'], 'pool 1-1 c; column 0-1; bench 0-1', 'L'),
      rt('peristyle', ['Peristyle Garden'], 'grass', '#6a8a4a', ['private', 'outdoor'], 'fountain 0-1 c; shrub 1-2; statue 0-1; bench 0-1', 'L', false),
      rt('culina', ['Kitchen'], 'stone', '#8a7a62', ['private'], 'stove 1-1 w; urn 1-2; table 0-1; stool 0-1', 'S'),
      rt('tablinum', ['Tablinum'], 'marble', '#cfc4b0', ['private'], 'desk 1-1; chair 0-1 n:desk; chest 0-1; statue 0-1', 'M'),
      rt('cubiculum', ['Cubiculum'], 'mosaic', '#8a5a6a', ['private'], 'bed 1-1 w; chest 0-1; urn 0-1', 'S'),
      rt('stables', ['Stables'], 'dirt', '#8a6a42', ['private', 'outdoor'], 'horse 1-2; cart 0-1; haystack 0-1', 'M', false),
      rt('shrine', ['Lararium'], 'marble', '#bfa98a', ['public'], 'altar 1-1 w; brazier 0-1; statue 0-1', 'S'),
    ],
    tagNames: { public: 'a public room', private: 'a private area', outdoor: 'the open air' },
    roles: [
      role('Senator', false, 'toga', ['laurel', 'none'], ['#e8e2d4']),
      role('Matron', true, 'toga', ['none'], ['#6b2f4a', '#2f4a6b'], ['earrings', 'necklace']),
      role('Gladiator', null, 'armor', ['none'], ['#8a6a3a']),
      role('Centurion', null, 'armor', ['helmetroman'], ['#8a2a2a']),
      role('Vestal', true, 'toga', ['veil'], ['#f0ece4']),
      role('Merchant', null, 'toga', ['none'], ['#8a6a2a']),
      role('Poet', null, 'toga', ['laurel'], ['#4a6b5a']),
      role('Augur', null, 'robe', ['hood'], ['#5a3a6b']),
      role('Physician', null, 'toga', ['none'], ['#d8d0c0']),
      role('Charioteer', null, 'tunic', ['none'], ['#2a5a8a', '#2a8a4a']),
      role('Cook', null, 'apron', ['none'], ['#d8cfbf']),
    ],
    names: {
      m: ['Aulus', 'Brutus', 'Cassius', 'Decimus', 'Felix', 'Gaius', 'Horatius', 'Julius', 'Lucius', 'Marcus', 'Nero', 'Octavius', 'Publius', 'Quintus', 'Rufus', 'Septimus', 'Titus', 'Valerius'],
      f: ['Agrippina', 'Claudia', 'Drusilla', 'Fabia', 'Galla', 'Helvia', 'Julia', 'Livia', 'Marcia', 'Nonia', 'Octavia', 'Porcia', 'Quintilla', 'Sabina', 'Tullia', 'Valeria', 'Aurelia', 'Cornelia'],
    },
    titles: ['Beware the Ides', 'Et Tu?', 'The Senator\'s Feast', 'Ashes of Vesuvius', 'Bread and Circuses', 'The Poisoned Amphora'],
    intros: [
      'The senator had invited Rome\'s finest to his villa at {villa} for a lavish banquet.',
      'The festival of Saturnalia turned the villa at {villa} upside down, masters serving slaves.',
      'Smoke rose from the distant mountain as the guests gathered at the villa at {villa}.',
    ],
    music: { root: 50, scale: PHRYG, voice: 'pluck', tempo: 76 },
  },
  {
    id: 'space',
    name: 'Space Station',
    short: 'Space Station',
    blurb: 'Zero gravity, zero witnesses and one very quiet airlock.',
    era: '2187',
    wall: '#141a24',
    wallLight: '#7aa0c8',
    board: '#06090f',
    accent: '#d0ae5a',
    edgeWord: 'beside the outer hull',
    rooms: [
      rt('command', ['Command Deck'], 'metal', '#4a5a70', ['habitat'], 'console 1-2 w; swivel 1-2 n:console', 'L'),
      rt('hydro', ['Hydroponics Bay'], 'metal', '#4a6a5a', ['habitat'], 'pod 1-3; plant 0-1', 'M'),
      rt('quarters', ['Crew Quarters'], 'metal', '#5a5470', ['habitat'], 'bunk 1-2 w; chest 0-1', 'M'),
      rt('galley', ['Galley'], 'metal', '#6a6a72', ['habitat'], 'table 1-1; stool 1-2 n:table; stove 0-1 w', 'M'),
      rt('reactor', ['Reactor Core'], 'metal', '#5a4a3a', ['engineering'], 'generator 1-2; rack 0-1', 'M'),
      rt('dome', ['Observation Dome'], 'metal', '#2a3a5a', ['habitat'], 'telescope 1-1; sofa 0-1', 'M'),
      rt('airlock', ['Airlock'], 'metal', '#5a5a5a', ['engineering'], 'crate 1-2; rack 0-1', 'S'),
      rt('medbay', ['Medical Bay'], 'tile', '#c8d4dc', ['habitat'], 'bed 1-1 w; console 0-1 w', 'S'),
      rt('cargo', ['Cargo Bay'], 'metal', '#4f4a44', ['engineering'], 'crate 1-3; generator 0-1', 'L'),
    ],
    tagNames: { habitat: 'a habitat module', engineering: 'an engineering module' },
    roles: [
      role('Commander', null, 'jumpsuit', ['none'], ['#2a3a6b']),
      role('Pilot', null, 'jumpsuit', ['headset'], ['#6b2a2a']),
      role('Engineer', null, 'jumpsuit', ['none'], ['#c87a2a']),
      role('Xenobiologist', null, 'labcoat', ['none'], ['#e8ecf0'], ['glasses']),
      role('Android', null, 'jumpsuit', ['none'], ['#d8dce0']),
      role('Medic', null, 'labcoat', ['none'], ['#e8ecf0']),
      role('Security Officer', null, 'uniform', ['headset'], ['#1a1a24']),
      role('Diplomat', null, 'suit', ['none'], ['#3a2a5a']),
      role('Miner', null, 'jumpsuit', ['beanie'], ['#6b5a2a']),
      role('Navigator', null, 'jumpsuit', ['headset'], ['#2a6b6b']),
      role('Stowaway', null, 'parka', ['none'], ['#4a4a4a']),
      role('Corporate Auditor', null, 'suit', ['none'], ['#2a2a2a'], ['glasses']),
    ],
    names: {
      m: ['Atlas', 'Bastian', 'Cass', 'Dax', 'Elio', 'Flint', 'Gage', 'Holt', 'Ira', 'Jett', 'Kael', 'Lazlo', 'Milo', 'Nash', 'Orion', 'Pax', 'Rex', 'Sol', 'Tycho', 'Zed'],
      f: ['Andromeda', 'Bex', 'Cassia', 'Dara', 'Elara', 'Faye', 'Gaia', 'Halley', 'Io', 'Juno', 'Kira', 'Lyra', 'Mira', 'Nova', 'Ophira', 'Ripley', 'Stella', 'Tess', 'Vega', 'Zara'],
    },
    titles: ['Dead Air', 'Orbital Decay', 'Silent Running', 'Low Oxygen', 'The Airlock Incident', 'Event Horizon Protocol'],
    intros: [
      '{station} Station was three weeks from resupply when the main computer logged an anomaly.',
      'A solar storm forced the crew of {station} Station into lockdown for twelve hours.',
      'A diplomatic delegation had just docked at {station} Station for sensitive negotiations.',
    ],
    music: { root: 45, scale: WHOLE, voice: 'glass', tempo: 60 },
  },
];

export const PLACE_NAMES = {
  house: ['Ravenscroft', 'Blackwood', 'Ashcombe', 'Thornfield', 'Wexley', 'Larkspur', 'Greythorne', 'Hollowmere', 'Fairhaven', 'Dunmore', 'Pembrook', 'Whitlock'],
  ship: ['Black Gull', 'Salty Maiden', 'Crimson Tide', 'Wandering Star', 'Queen Ophelia', 'Northern Grace', 'Silver Heron', 'Atlantic Jewel'],
  town: ['Dry Gulch', 'Copper Creek', 'Tombstone Flats', 'Rattlesnake Ridge', 'Dusty Springs', 'Coyote Bend', 'Silver Mesa'],
  village: ['Little Wickham', 'Oakmere', 'Thistledown', 'Briarwood', 'Ashford-on-Stour', 'Hollyfield'],
  station: ['Aurora', 'Borealis', 'Polaris', 'Kestrel', 'Halcyon', 'Meridian', 'Erebus', 'Vanguard'],
  isle: ['Coral Key', 'Saint Mara', 'Palmetto', 'Mango Cay', 'Isla Serena', 'Gull Rock'],
  villa: ['Herculaneum', 'Pompeii', 'Tivoli', 'Baiae', 'Capri', 'Ostia'],
};

export function theme(id: string): Theme {
  const t = THEMES.find((x) => x.id === id);
  if (!t) throw new Error('Unknown theme ' + id);
  return t;
}
