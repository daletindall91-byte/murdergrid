import type { ObjectKind } from './types';

function k(
  id: string,
  name: string,
  occupiable: boolean,
  verb: string,
  w = 1,
  h = 1,
  opts: Partial<ObjectKind> = {},
): ObjectKind {
  const article = /^[aeiou]/i.test(name) ? 'an' : 'a';
  const plural = name.endsWith('s') || name.endsWith('sh') || name.endsWith('ch') ? name + 'es' : name.endsWith('y') && !/[aeiou]y$/.test(name) ? name.slice(0, -1) + 'ies' : name + 's';
  return { id, name, plural, article, occupiable, verb, w, h, art: id, ...opts };
}

/** Every object kind used anywhere in the game. Occupiable objects can hold a character. */
export const KINDS: Record<string, ObjectKind> = Object.fromEntries(
  [
    // ---- occupiable ----
    k('chair', 'chair', true, 'sitting in'),
    k('armchair', 'armchair', true, 'sitting in'),
    k('stool', 'stool', true, 'sitting on'),
    k('bench', 'bench', true, 'sitting on', 2, 1),
    k('sofa', 'sofa', true, 'sitting on', 2, 1),
    k('bed', 'bed', true, 'lying on', 1, 2),
    k('bunk', 'bunk', true, 'lying in', 1, 2),
    k('horse', 'horse', true, 'riding'),
    k('camel', 'camel', true, 'riding'),
    k('throne', 'throne', true, 'sitting on'),
    k('hammock', 'hammock', true, 'lying in', 2, 1),
    k('deckchair', 'deck chair', true, 'lying in'),
    k('rug', 'rug', true, 'standing on', 2, 2),
    k('cushion', 'cushion', true, 'sitting on'),
    k('couch', 'dining couch', true, 'reclining on', 2, 1),
    k('swivel', 'swivel chair', true, 'sitting in'),
    k('barstool', 'bar stool', true, 'sitting on'),
    k('boat', 'rowboat', true, 'sitting in', 2, 1),
    k('sled', 'sled', true, 'sitting on'),
    k('snowmobile', 'snowmobile', true, 'riding'),
    k('pew', 'pew', true, 'sitting on', 2, 1),
    k('haybale', 'hay bale', true, 'sitting on'),
    k('cart', 'cart', true, 'sitting in', 2, 1),
    // ---- blocking ----
    k('table', 'table', false, 'at'),
    k('longtable', 'long table', false, 'at', 2, 1),
    k('desk', 'desk', false, 'at', 2, 1),
    k('bookshelf', 'bookshelf', false, 'at', 2, 1, { plural: 'bookshelves' }),
    k('piano', 'piano', false, 'at', 2, 1),
    k('fireplace', 'fireplace', false, 'at', 2, 1),
    k('wardrobe', 'wardrobe', false, 'at'),
    k('plant', 'potted plant', false, 'at'),
    k('tree', 'tree', false, 'at'),
    k('palm', 'palm tree', false, 'at'),
    k('pine', 'pine tree', false, 'at'),
    k('shrub', 'shrub', false, 'at'),
    k('rock', 'rock', false, 'at'),
    k('crate', 'crate', false, 'at'),
    k('barrel', 'barrel', false, 'at'),
    k('cannon', 'cannon', false, 'at'),
    k('helm', "ship's wheel", false, 'at'),
    k('chest', 'treasure chest', false, 'at', 1, 1, { plural: 'treasure chests' }),
    k('statue', 'statue', false, 'at'),
    k('column', 'column', false, 'at'),
    k('fountain', 'fountain', false, 'at'),
    k('stove', 'stove', false, 'at'),
    k('bathtub', 'bathtub', false, 'at', 1, 2),
    k('sarcophagus', 'sarcophagus', false, 'at', 1, 2, { plural: 'sarcophagi' }),
    k('altar', 'altar', false, 'at'),
    k('brazier', 'brazier', false, 'at'),
    k('campfire', 'campfire', false, 'at'),
    k('well', 'well', false, 'at'),
    k('haystack', 'haystack', false, 'at'),
    k('slots', 'slot machine', false, 'at'),
    k('roulette', 'roulette table', false, 'at', 2, 1),
    k('cardtable', 'card table', false, 'at'),
    k('bar', 'bar counter', false, 'at', 2, 1),
    k('console', 'console', false, 'at'),
    k('rack', 'server rack', false, 'at'),
    k('lifeboat', 'lifeboat', false, 'at', 2, 1),
    k('pool', 'pool', false, 'at', 2, 2),
    k('clock', 'grandfather clock', false, 'at'),
    k('armor', 'suit of armour', false, 'at', 1, 1, { plural: 'suits of armour' }),
    k('candelabra', 'candelabra', false, 'at'),
    k('gravestone', 'gravestone', false, 'at'),
    k('coffin', 'coffin', false, 'at', 1, 2),
    k('telescope', 'telescope', false, 'at'),
    k('urn', 'urn', false, 'at'),
    k('obelisk', 'obelisk', false, 'at'),
    k('anvil', 'anvil', false, 'at'),
    k('cauldron', 'cauldron', false, 'at'),
    k('generator', 'generator', false, 'at'),
    k('luggage', 'luggage trolley', false, 'at'),
    k('lamp', 'floor lamp', false, 'at'),
    k('tent', 'tent', false, 'at', 2, 2),
    k('dish', 'satellite dish', false, 'at'),
    k('pod', 'hydroponic pod', false, 'at'),
    k('cactus', 'cactus', false, 'at', 1, 1, { plural: 'cacti' }),
  ].map((o) => [o.id, o]),
);

export function kind(id: string): ObjectKind {
  const o = KINDS[id];
  if (!o) throw new Error('Unknown object kind ' + id);
  return o;
}
