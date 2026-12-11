import { buildModel } from './model';
import { initialDomains } from './solver';
import type { Puzzle } from './types';

/**
 * Whose room is whose. Purely decorative: a person's "own" room is chosen from
 * their job and the rooms on the map, never from where anyone stood, so it
 * gives nothing away about the solution. People with no obvious room of their
 * own (a maid could be anywhere) stay uncoloured.
 */
export const HOMES: Record<string, Record<string, string[]>> = {
  victorian: { Cook: ['kitchen', 'pantry'], Butler: ['pantry', 'dining'], Gardener: ['garden'], Vicar: ['conserv'], Governess: ['library'], Lord: ['study', 'library'], Lady: ['drawing', 'bedroom'], Countess: ['ballroom'], Heiress: ['bedroom'], 'Detective-novelist': ['library'] },
  castle: { King: ['throne', 'bedchamber', 'greathall'], Queen: ['bedchamber', 'throne', 'garden'], Knight: ['armory'], Monk: ['chapel'], Cook: ['kitchen'], Squire: ['stables'], Alchemist: ['tower'], Bard: ['greathall'], Blacksmith: ['courtyard'], 'Lady-in-waiting': ['garden'] },
  pirate: { Captain: ['cabin', 'quarter'], Cook: ['galley', 'hold'], Navigator: ['quarter'], Quartermaster: ['hold'], Lookout: ['fore'], Gunner: ['maindeck'], 'Cabin Boy': ['crew'], Stowaway: ['hold'] },
  egypt: { Pharaoh: ['throne', 'chambers'], 'High Priest': ['temple'], 'Royal Scribe': ['scribes'], Queen: ['chambers', 'throne', 'garden'], Merchant: ['market'], 'Tomb Builder': ['tomb'], 'Camel Driver': ['desert'], Vizier: ['garden'] },
  western: { Sheriff: ['sheriff', 'street'], 'Saloon Owner': ['saloon'], Banker: ['bank'], Preacher: ['church'], Rancher: ['stables'], Prospector: ['desert'], Gambler: ['saloon'], 'Telegraph Operator': ['store'] },
  cruise: { Captain: ['bridge', 'promenade'], Engineer: ['engine'], Steward: ['dining'], 'Jazz Singer': ['ballroom'], Bandleader: ['ballroom'], Honeymooner: ['stateroom'], Tycoon: ['lounge'], Heiress: ['pool'] },
  haunted: { Medium: ['seance'], Groundskeeper: ['graveyard'], Widow: ['parlour'], Antiquarian: ['library'], Occultist: ['crypt'], Housekeeper: ['bedroom'], Poet: ['attic'], Heir: ['chapel'] },
  estate: { Cook: ['kitchen'], Chauffeur: ['stables'], Gamekeeper: ['gunroom'], 'Lady of the House': ['drawing'], Major: ['gunroom'], 'Tennis Star': ['lawn'], Debutante: ['morning'], 'Racing Driver': ['boathouse'], Archaeologist: ['orangery'] },
  hotel: { 'Hotel Manager': ['lobby', 'conference'], 'Celebrity Chef': ['kitchen'], Bartender: ['bar'], 'Security Chief': ['security'], Concierge: ['lobby'], 'Pop Star': ['penthouse'], Influencer: ['rooftop'], 'Tech Founder': ['conference'], Investor: ['restaurant'] },
  casino: { 'Casino Owner': ['office', 'vault'], Croupier: ['floor'], Cashier: ['cashier'], 'Lounge Singer': ['lounge'], Showgirl: ['stage'], Magician: ['stage'], Bodyguard: ['security'], 'Card Shark': ['highroller'], 'Oil Baron': ['highroller'] },
  village: { Blacksmith: ['smithy'], Miller: ['mill'], Herbalist: ['herbalist'], 'Tavern Keeper': ['tavern'], Friar: ['church'], Shepherd: ['farm'], Baker: ['market'], Minstrel: ['green'], Reeve: ['orchard'] },
  arctic: { 'Station Chief': ['comms'], 'Radio Operator': ['comms'], Mechanic: ['garage'], Cook: ['mess'], 'Dog Handler': ['dogs'], Astronomer: ['obs'], Biologist: ['green'], Glaciologist: ['ice'], Geologist: ['lab'] },
  island: { 'Lighthouse Keeper': ['lighthouse'], Bartender: ['bar'], Diver: ['lagoon'], 'Resort Owner': ['villa'], Botanist: ['jungle'], Archaeologist: ['ruins'], 'Treasure Hunter': ['cove'], 'Movie Star': ['beach'] },
  roman: { Senator: ['tablinum', 'triclinium'], Matron: ['cubiculum'], Cook: ['culina', 'triclinium'], Charioteer: ['stables'], Augur: ['shrine'], Vestal: ['shrine'], Gladiator: ['baths'], Poet: ['peristyle'], Merchant: ['atrium'] },
  space: { Commander: ['command', 'dome'], Engineer: ['reactor'], Xenobiologist: ['hydro'], Medic: ['medbay'], 'Security Officer': ['airlock'], Navigator: ['dome'], Miner: ['cargo'], Pilot: ['command'] },
};

export interface RoomColour {
  name: string;
  hex: string;
}

/** Owner colours, each with a plain name so nothing depends on colour alone. */
export const OWNER_COLOURS: RoomColour[] = [
  { name: 'Red', hex: '#c0392b' },
  { name: 'Yellow', hex: '#e2b007' },
  { name: 'Blue', hex: '#2e78c1' },
  { name: 'Green', hex: '#2f9e4f' },
  { name: 'Purple', hex: '#8e44ad' },
  { name: 'Orange', hex: '#e07020' },
  { name: 'Teal', hex: '#139b8c' },
  { name: 'Pink', hex: '#d4588f' },
  { name: 'Sky blue', hex: '#5aa9de' },
  { name: 'Brown', hex: '#8b5a2b' },
];

/** Colours some jobs suit best: royalty and commanders red, cooks yellow, and so on. */
const ROLE_PREFER: [RegExp, string][] = [
  [/King|Queen|Pharaoh|Captain|Commander|Senator|Owner|Chief|Sheriff|Lord|Countess|Manager/, 'Red'],
  [/Cook|Chef|Baker|Bartender|Tavern/, 'Yellow'],
  [/Gardener|Botanist|Biologist|Herbalist|Groundskeeper|Shepherd|Gamekeeper/, 'Green'],
  [/Priest|Vicar|Monk|Friar|Medium|Augur|Vestal|Preacher|Occultist/, 'Purple'],
  [/Diver|Sailor|Miller|Lighthouse/, 'Blue'],
];

/** Colours some rooms suit best: kitchens yellow, throne rooms red, and so on. */
const PREFER: [RegExp, string][] = [
  [/kitchen|galley|culina|mess|restaurant|tavern|dining/, 'Yellow'],
  [/throne|command|cabin|office|bridge|sheriff|tablinum|penthouse|highroller/, 'Red'],
  [/garden|greenhouse|hydro|green|orchard|rose|peristyle|jungle|lawn|maze|conserv|orangery/, 'Green'],
  [/lagoon|nile|pool|baths|boathouse|mill|beach|cove/, 'Blue'],
  [/chapel|church|temple|shrine|seance|crypt|tomb/, 'Purple'],
];

/** Colour for people with no room of their own. */
export const NO_ROOM = '#7c746a';

export interface Homes {
  /** Owner of each room (person index), or -1. */
  roomOwner: number[];
  /** Each person's own room id, or -1. */
  home: number[];
  /** Each person's colour, or null when they have no room of their own. */
  colour: (RoomColour | null)[];
}

const cache = new WeakMap<Puzzle, Homes>();

export function homes(p: Puzzle): Homes {
  const hit = cache.get(p);
  if (hit) return hit;
  const table = HOMES[p.theme] ?? {};
  // Squares each person's own evidence allows. Built from the clue cards only,
  // which everyone can read, never from the hidden solution. A room is only
  // given to someone if their evidence leaves them at least one square in it,
  // so a colour can never seem to contradict a card (Richard on the bench but
  // "owning" a watchtower with no bench in it).
  const doms = initialDomains(buildModel(p));
  const fits = (k: number, roomId: number) => doms[k].some((c) => p.cells[c].room === roomId);
  const roomOwner = p.rooms.map(() => -1);
  const home = p.people.map(() => -1);
  const colour: (RoomColour | null)[] = p.people.map(() => null);
  p.people.forEach((pr, k) => {
    if (pr.victim) return;
    for (const type of table[pr.role] ?? []) {
      const room = p.rooms.find((r) => r.type === type && roomOwner[r.id] === -1 && fits(k, r.id));
      if (room) {
        roomOwner[room.id] = k;
        home[k] = room.id;
        break;
      }
    }
  });
  // Hand out colours: preferred ones first, then the rest in order.
  const used = new Set<string>();
  const owners = p.rooms.filter((r) => roomOwner[r.id] >= 0);
  for (const r of owners) {
    const role = p.people[roomOwner[r.id]].role;
    const want = ROLE_PREFER.find(([re]) => re.test(role))?.[1] ?? PREFER.find(([re]) => re.test(r.type))?.[1];
    const c = OWNER_COLOURS.find((x) => x.name === want);
    if (c && !used.has(c.name)) {
      colour[roomOwner[r.id]] = c;
      used.add(c.name);
    }
  }
  for (const r of owners) {
    const k = roomOwner[r.id];
    if (colour[k]) continue;
    const c = OWNER_COLOURS.find((x) => !used.has(x.name));
    if (!c) {
      roomOwner[r.id] = -1;
      home[k] = -1;
      continue;
    }
    colour[k] = c;
    used.add(c.name);
  }
  const out = { roomOwner, home, colour };
  cache.set(p, out);
  return out;
}
