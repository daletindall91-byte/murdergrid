// The story told when a case is solved: why it happened, how, with what,
// and what gave the killer away. Built from the solved puzzle with its own
// seeded RNG, so it never changes the puzzle itself and is the same every
// time the same case is solved.
import { obj, poss } from './clues';
import { Rng } from './rng';
import type { Puzzle } from './types';

interface Weapon {
  /** Short name shown on the evidence tag. */
  name: string;
  /** What the killer did. {v} = victim's name, {vo} = him/her/them, {vp} = his/her/their. */
  act: string;
  /** Where it turned up afterwards. */
  found: string;
}

const W = (name: string, act: string, found: string): Weapon => ({ name, act, found });

const COMMON: Weapon[] = [
  W('A length of curtain cord', 'pulled a length of cord tight before {v} could cry out', 'stuffed behind a loose skirting board'),
  W('A vial of sleeping draught', 'emptied a whole vial of sleeping draught into {vp} drink', 'rinsed out and left among the clean glasses'),
];

const WEAPONS: Record<string, Weapon[]> = {
  victorian: [
    W('A brass candlestick', 'struck {vo} once with a heavy brass candlestick', 'wiped clean and put back on the mantelpiece, slightly crooked'),
    W('Arsenic in the sherry', 'stirred arsenic into {vp} evening sherry', 'in a twist of paper hidden in a sewing box'),
    W('A silver letter opener', 'used the silver letter opener from the writing desk', 'pushed down between the sofa cushions'),
  ],
  castle: [
    W('A crossbow bolt', 'loosed a single crossbow bolt from the shadows', 'tucked among the spent bolts in the armoury'),
    W('A poisoned goblet', 'handed {vo} a goblet of wine laced with hemlock', 'scrubbed and hung back on its hook in the kitchens'),
    W('An iron poker', 'took the iron poker from the great hearth', 'propped back by the fire as if nothing had happened'),
  ],
  pirate: [
    W('A belaying pin', 'swung a belaying pin from the rail', 'dropped back into its slot on the pin rail'),
    W('Poisoned rum', 'poured {vo} a tot of rum laced with something far worse', 'in a stoppered bottle wedged behind the water casks'),
    W('A boarding cutlass', 'drew a boarding cutlass from the rack', 'thrown overboard, though not quite far enough'),
  ],
  egypt: [
    W('Asp venom', 'let a basket with an asp inside it be carried into the room', 'An empty basket with a loose lid turned up behind a pillar.'),
    W('A ceremonial dagger', 'took the gilded ceremonial dagger from the shrine', 'returned to the shrine with the wrong side facing out'),
    W('Poisoned dates', 'offered {vo} a dish of dates, three of them poisoned', 'The dish turned up with exactly three dates missing.'),
  ],
  western: [
    W('A Colt revolver', 'fired a single shot from an old Colt revolver', 'hidden in a flour sack at the general store'),
    W('A lasso', 'looped a lasso around {vo} from behind', 'coiled neatly on a saddle that was not its owner\'s'),
    W('Strychnine in the whiskey', 'slipped strychnine into {vp} whiskey', 'A rat poison tin turned up with its lid pressed back on far too firmly.'),
  ],
  cruise: [
    W('A champagne bottle', 'swung a full champagne bottle', 'tossed into an ice bucket at the bar, still unopened'),
    W('Poison in the cocktail', 'added a few drops of poison to {vp} cocktail', 'The tiny perfume bottle that held it turned up in a lifejacket locker.'),
    W('A shove over the rail', 'gave {vo} a hard shove at the rail', 'Nobody ever found a thing, which was rather the point.'),
  ],
  haunted: [
    W('A heavy candelabra', 'brought a heavy candelabra down in the dark', 'standing on the stairs, its candles still warm'),
    W('Laudanum', 'measured out far too much laudanum into {vp} tea', 'An empty brown bottle turned up under a loose floorboard.'),
    W('A bell rope', 'used the old servants\' bell rope', 'rehung on its hook, one knot tighter than before'),
  ],
  estate: [
    W('A shotgun from the gun room', 'took a shotgun from the gun room', 'cleaned and put back, one cartridge short'),
    W('Foxglove tea', 'brewed a pot of tea with foxglove from the garden', 'The teapot had been rinsed, but the leaves were still on the compost heap.'),
    W('A croquet mallet', 'swung a croquet mallet', 'leaning in the boot room with fresh grass on the head'),
  ],
  hotel: [
    W('A marble bookend', 'swung a marble bookend from the lounge shelf', 'replaced on the wrong shelf, its partner missing'),
    W('Pills in the nightcap', 'crushed a bottle of pills into {vp} nightcap', 'The empty pill bottle turned up on a room service tray.'),
    W('A silk tie', 'pulled a silk tie tight', 'folded in the lost property box'),
  ],
  casino: [
    W('A loaded cane', 'swung a walking cane weighted with lead', 'left at the coat check under a false name'),
    W('Cyanide in the martini', 'dropped cyanide into {vp} martini', 'A hollow poker chip turned up, unscrewed and empty.'),
    W('A brass roulette ball', 'threw a heavy brass ball from a broken wheel', 'back in the spares drawer behind the croupier\'s stand'),
  ],
  village: [
    W('A blacksmith\'s hammer', 'took the hammer from the smithy', 'back on the anvil, cooled in the water trough'),
    W('Poisoned pie', 'baked {vo} a pie with something extra in the filling', 'The pie dish had been washed and left drying by the bakery window.'),
    W('A pitchfork', 'snatched up a pitchfork from the barn', 'buried in a haystack, handle first'),
  ],
  arctic: [
    W('An ice axe', 'swung an ice axe from the equipment rack', 'returned to the rack, still wet from melting ice'),
    W('A cut heater line', 'quietly cut {vp} heater line while {v} slept', 'A pair of wire cutters turned up in the wrong toolbox.'),
    W('A locked cold store', 'locked {vo} inside the cold store', 'The key was back on its hook, still frosted from the cold store door.'),
  ],
  island: [
    W('A coconut', 'brought a hard coconut down from behind', 'tossed among the fallen coconuts under the palms'),
    W('Pufferfish in the stew', 'served {vo} a stew made with pufferfish', 'The scraps had been buried in the sand behind the hut.'),
    W('A canoe paddle', 'swung a canoe paddle', 'back in the canoe, freshly rinsed in the lagoon'),
  ],
  roman: [
    W('Poisoned wine', 'mixed hemlock into {vp} wine', 'The amphora had been rinsed out in the fountain.'),
    W('A bronze statuette', 'struck {vo} with a bronze statuette of Mercury', 'set back in its niche, facing the wall'),
    W('A dagger from the atrium', 'took the dagger from the household shrine', 'dropped down the well, where it was fished out by morning'),
  ],
  space: [
    W('A depressurised airlock', 'sealed {vo} in the airlock and opened the outer door', 'The airlock log showed the override code had been entered from the wrong console.'),
    W('A wrench', 'swung a heavy torque wrench', 'clipped back in the tool wall, one slot over'),
    W('Tampered medication', 'swapped {vp} medication for something deadly', 'The real pills had gone down the recycling chute.'),
  ],
};

interface Motive {
  /** Headline on the motive tag. */
  short: string;
  /** Backstory. {m} murderer, {v} victim, {mr}/{vr} roles (lower case), {mp}/{vp} possessives, {mo}/{vo} objects. */
  past: string;
  /** What happened that night to push them over the edge. */
  spark: string;
}

const MOTIVES: Motive[] = [
  {
    short: 'Blackmail',
    past: 'For two years {v} had been quietly bleeding {m} dry. {v} knew something about {mp} past, something that would have finished {mo} if it ever got out, and the price of silence had gone up every month.',
    spark: 'That evening {v} asked for more than {m} could ever pay, and smiled while asking.',
  },
  {
    short: 'An inheritance',
    past: '{m} had been promised a share of the family fortune since childhood. Then {v} arrived, charming and attentive, and the will was quietly rewritten.',
    spark: 'Earlier that night {m} saw the new will lying open on a desk. {mp} own name had been crossed out.',
  },
  {
    short: 'A stolen life',
    past: 'Years ago {v} took credit for work that {m} had really done. Everything {v} had built since, the reputation and the money, had started with that theft.',
    spark: 'Tonight {v} told the story again in front of everyone, as a funny anecdote, and looked straight at {m} while telling it.',
  },
  {
    short: 'Jealousy',
    past: '{m} and {v} had once been inseparable. Then {v} fell for someone {m} had loved first and never quite stopped loving.',
    spark: 'That night {m} overheard {v} laughing about it.',
  },
  {
    short: 'A secret identity',
    past: '{m} is not who everyone thinks. The name, the history, even the accent were borrowed years ago to escape something much worse.',
    spark: 'Over dinner {v} let slip a single detail that only someone from {mp} old life could know, then asked to talk in private.',
  },
  {
    short: 'Money',
    past: '{m} had been helping {mo}self to {v}\'s money for months, a little at a time, always meaning to put it back.',
    spark: 'That afternoon {v} announced the accounts would be checked in the morning.',
  },
  {
    short: 'Revenge',
    past: 'Long ago, {v} ruined someone {m} loved: a sister, a father, it hardly matters now. {v} had forgotten all about it. {m} never had.',
    spark: 'Tonight was the first time in years they were under the same roof. {m} had planned for this.',
  },
  {
    short: 'A broken promise',
    past: '{v} once swore to {m} that a certain secret would die with {vo}. {m} believed it, and built a whole life on it.',
    spark: 'That night {v} said {m} should probably hear it first: the secret was going to be told after all.',
  },
  {
    short: 'A rival claim',
    past: '{m} and {v} had spent years chasing the same position, and only one of them could have it. Quietly, behind closed doors, {v} had already been chosen.',
    spark: 'When {v} let the news slip, almost kindly, {m} realised there would be no second chance.',
  },
  {
    short: 'A cover-up',
    past: '{m} had done something terrible once and got away with it. {v} had been quietly gathering proof.',
    spark: 'That evening {m} found a letter in {v}\'s handwriting, addressed to the police and ready to post.',
  },
];

/**
 * Gruesome detail for each weapon (shown unless the player picks mild crime
 * details), and a line the killer says about it. {v} victim, {vp}/{vo} their
 * possessive/object pronoun, {m} murderer, {room} the scene.
 */
const DETAIL: Record<string, [gore: string, quote: string]> = {
  'A length of curtain cord': ['{v} clawed at the cord until {vp} fingernails tore, eyes bulging and bloodshot, tongue swollen and blue. It took far longer than {m} expected.', 'I didn\'t know it took that long. Nobody tells you it takes that long.'],
  'A vial of sleeping draught': ['{v} drifted off mid-sentence, then began to choke. Vomit and foam bubbled at {vp} lips and the breathing slowed to a wet rattle, then stopped.', 'One vial. I measured it twice. I wanted to be sure.'],
  'A brass candlestick': ['The first blow split {vp} scalp to the bone. The second caved in the skull with a sound like a dropped melon. Blood sprayed up the wallpaper and soaked into the carpet in a dark, spreading pool.', 'I wiped that candlestick three times and I can still feel it in my hand.'],
  'Arsenic in the sherry': ['The cramps came within the hour. {v} vomited blood across the floor of the {room}, clutching {vp} stomach and sweating through {vp} clothes, and died curled on the boards like a beaten dog.', 'A little in each glass, for weeks. Tonight I just stopped being patient.'],
  'A silver letter opener': ['The blade went in under the ribs four times. Blood pumped out over {m}\'s hands, hot and sticky, and {v} sank to the floor gurgling, red bubbles on {vp} lips.', 'It was right there on the desk. Who leaves a blade lying about like that?'],
  'A crossbow bolt': ['The bolt punched clean through {vp} throat and pinned {vo} to the wooden panelling, where {v} hung twitching, blood gushing down {vp} chest.', 'I used to practise on the straw targets. I was always a good shot.'],
  'A poisoned goblet': ['{v} drained the goblet, then dropped it. {vp} face turned grey, {vp} limbs went numb and stiff, and {v} died slowly on the cold flagstones, unable to scream.', 'I even raised a toast. To your health, I said.'],
  'An iron poker': ['The poker came down again and again. By the time {m} stopped, {v}\'s face was unrecognisable, and blood and teeth were scattered across the hearth.', 'I only meant to hit once. Then I couldn\'t stop.'],
  'A belaying pin': ['The pin cracked {vp} skull open like an egg. {v} dropped to the deck, blood and something worse leaking from the wound and running with the sea spray into the scuppers.', 'Every sailor knows what a belaying pin is for. Not just rope.'],
  'Poisoned rum': ['{v} doubled over, retching black bile, then fell into fits that cracked {vp} head against the timbers until the blood ran down {vp} face.', 'A pirate who won\'t drink with a shipmate is no pirate. So we drank.'],
  'A boarding cutlass': ['The cutlass opened {v} from shoulder to hip. {v} stared down at the gaping wound, tried to hold it closed with both hands, and died in a spreading lake of blood.', 'One swing. Just like they taught us for boarding.'],
  'Asp venom': ['The asp struck twice. {vp} arm swelled black and purple, {vp} eyelids drooped, and {v} died gasping, drooling, paralysed, staring at the ceiling.', 'The asp did the work. I only carried the basket.'],
  'A ceremonial dagger': ['The gilded dagger went in to the hilt, just below the collarbone. Blood spurted across the painted gods on the wall, and {v} sank to {vp} knees before the shrine.', 'The gods watched me do it. They didn\'t say a word.'],
  'Poisoned dates': ['Three dates. {v} ate them one after another, then began convulsing on the cushions, foaming, back arching until the spine seemed about to snap.', 'Sweet things for a sweet friend. Three of them.'],
  'A Colt revolver': ['The shot took {v} in the gut. {v} crawled across the floor of the {room}, leaving a long red smear, and died at the doorway, {vp} hand still reaching for the handle.', 'Six chambers. I only needed one.'],
  'A lasso': ['The lasso snapped tight around {vp} neck. {v} kicked until {vp} boots scraped the floorboards raw, face purple, eyes red with burst blood vessels.', 'I\'ve roped a thousand steers. It\'s no different.'],
  'Strychnine in the whiskey': ['The spasms bent {v} backwards like a bow until only {vp} heels and head touched the floor. {vp} face was frozen in a hideous grin when the end came.', 'One last whiskey, partner. On me.'],
  'A champagne bottle': ['The bottle didn\'t break. {v}\'s skull did. {v} collapsed into the glass tables, blood mingling with spilt champagne, glass shards everywhere.', 'I always said that vintage was wasted on you.'],
  'Poison in the cocktail': ['{v} clutched {vp} throat, lips turning blue, and fell across the bar stools. Froth and blood dripped from {vp} mouth onto the polished floor.', 'Shaken, not stirred. With a little something extra.'],
  'A shove over the rail': ['{v} hit the side of the hull on the way down. Those who saw it said the water turned red before the wake swallowed what was left.', 'One push. The ocean did the rest.'],
  'A heavy candelabra': ['The candelabra smashed into {vp} temple. Burning candles tumbled into {vp} hair, and the smell of scorched flesh and blood hung in the {room} for days.', 'In the dark, everyone looks like a ghost. Even me.'],
  'Laudanum': ['{v}\'s pupils shrank to pinpricks, {vp} skin went cold and waxy, and {v} slid from the chair to the floor, snoring wetly, until the snoring stopped.', 'I just helped them sleep. A long, long sleep.'],
  'A bell rope': ['The old bell rope bit deep into {vp} neck. {v} thrashed, the servants\' bells jangling madly somewhere below, until the face went black and the jangling stopped.', 'The bells kept ringing. Nobody came. Nobody ever comes.'],
  'A shotgun from the gun room': ['Both barrels at close range. What was left of {v}\'s chest was spattered across the far wall of the {room}, and the smell of powder and blood hung for hours.', 'I\'ve been shooting grouse since I was eight. A grouse is harder to hit.'],
  'Foxglove tea': ['{v}\'s heart stuttered and raced, vomit soaking {vp} clothes, vision turning yellow, and finally gave out, leaving {vo} slumped and soiled in the armchair.', 'From the garden. I grew it myself, you know.'],
  'A croquet mallet': ['The mallet crushed {vp} skull on the third swing. Blood and hair stuck to the head of it, and {v} lay twitching in the grass for a long minute after.', 'Croquet was never really my game. Until tonight.'],
  'A marble bookend': ['The bookend split {vp} forehead open, then again, and again. The carpet of the {room} was soaked through and blood had splashed the books on the lowest shelf.', 'Books were the only thing that pompous fool ever loved. Fitting, isn\'t it?'],
  'Pills in the nightcap': ['{v} went to bed and never woke. By morning the sheets were soaked with sweat and vomit, and {vp} lips were blue and cracked.', 'Sleep well, I said. And I meant it, in a way.'],
  'A silk tie': ['The silk bit deep into the soft skin of {vp} throat. {v} wet {vo}self as the struggle faded, red spots blooming in {vp} staring eyes.', 'Hand-stitched silk. Only the best for you.'],
  'A loaded cane': ['The lead-weighted cane shattered {vp} cheekbone, then {vp} jaw. {v} spat teeth and blood onto the green baize before slumping across the table.', 'The house always wins. Tonight, I was the house.'],
  'Cyanide in the martini': ['{v} gasped, smelling of bitter almonds, face flushing cherry red, and slid to the casino floor convulsing among scattered chips.', 'You always ordered a martini. I counted on it.'],
  'A brass roulette ball': ['The heavy brass ball hit {vp} temple with a crack heard across the {room}. Blood ran from {vp} ear onto the roulette table, pooling on red 19.', 'Red or black? I said red. I was right.'],
  'A blacksmith\'s hammer': ['The hammer came down like it was forging iron. {v}\'s skull caved in, and blood spattered across the anvil and hissed on the hot coals.', 'Strike while the iron\'s hot. My father taught me that.'],
  'Poisoned pie': ['Within an hour {v} was screaming with stomach cramps, rolling on the floor in a mess of vomit and blood, until the screaming died away to whimpers and then nothing.', 'Best pie I ever baked. Nobody else got a slice.'],
  'A pitchfork': ['The pitchfork went straight through {vp} belly and out the other side. {v} hung on it for a moment, blood dripping off the tines into the straw.', 'Seemed only right. I\'ve mucked out pigs with more decency.'],
  'An ice axe': ['The ice axe split {v}\'s skull open. Blood froze in pink crystals on the floor of the {room} before anyone found the body.', 'Out here, everyone carries an axe. Nobody looks twice.'],
  'A cut heater line': ['{v} froze in {vp} sleep. When they found {vo}, frost rimed {vp} eyelashes, {vp} fingers were black with frostbite, and {vp} last breath was a crystal on {vp} lips.', 'The cold does the work. You just have to let it in.'],
  'A locked cold store': ['{v} beat on the door until {vp} knuckles split and bled. Bloody handprints streaked the inside of the door, and the body was frozen solid, mouth open in a scream.', 'I heard the knocking for an hour. Then it stopped.'],
  'A coconut': ['The coconut cracked. So did {v}\'s skull. {v} lay face down in the sand while the tide washed the blood away in pink ripples.', 'Coconuts kill more people than sharks. Everyone knows that.'],
  'Pufferfish in the stew': ['{v}\'s lips went numb, then {vp} tongue, then everything. {v} lay paralysed, fully awake, drowning in {vp} own saliva while {m} watched.', 'One wrong cut and the fish is deadly. I made several wrong cuts.'],
  'A canoe paddle': ['The paddle broke {vp} neck with a wet crack. {v} fell into the shallows and the water around {vo} turned cloudy and red.', 'I paddled out alone. I paddled back alone.'],
  'Poisoned wine': ['{v} retched and convulsed on the couch, the hemlock creeping up from {vp} feet until {vp} lungs stopped and {vp} eyes rolled back white.', 'Socrates drank it too. You\'re in good company.'],
  'A bronze statuette': ['Mercury\'s bronze wings caved in {vp} skull. Brains and blood spattered the mosaic floor, ruining the beautiful dolphins forever.', 'The messenger of the gods. He delivered my message.'],
  'A dagger from the atrium': ['Twenty-three stab wounds, like Caesar. {v} crawled across the atrium tiles leaving a long wet trail before dying beside the fountain.', 'Et tu? Yes. Me too.'],
  'A depressurised airlock': ['The decompression was violent. {v}\'s eyes and lungs burst and {vp} blood boiled before {vp} body tumbled out into the black, still spinning.', 'Space doesn\'t care who you are. Neither did I.'],
  'A wrench': ['The torque wrench crushed {vp} skull against the bulkhead. Blood drifted in perfect round droplets through the low gravity, splashing every surface.', 'Calibrated to forty newton metres. I went well past that.'],
  'Tampered medication': ['{v}\'s heart raced, then fluttered, then seized. The med-bay monitors screamed for a full minute while {v} thrashed, then flatlined.', 'I only switched the labels. The rest was chemistry.'],
};

/** Lines the killer says about why. */
const MOTIVE_QUOTES: Record<string, string[]> = {
  Blackmail: ['Two years of paying for {v}\'s silence. This was cheaper.', 'Every month {v} wanted more. Well, now {v} has nothing.', 'You don\'t know what {v} had on me. And now you never will.'],
  'An inheritance': ['That money was promised to me. Promised!', 'The will is still a will. Let\'s see who it favours now.', '{v} charmed {vp} way into my inheritance. I found a quicker way out.'],
  'A stolen life': ['Every success {v} ever had was mine first.', 'Tell everyone the truth now. Tell them it was MY work.', '{v} laughed about it. Laughed. In front of everyone.'],
  Jealousy: ['If I couldn\'t have them, {v} wasn\'t going to either.', 'I loved them first. I loved them better.', '{v} took the only thing I ever wanted.'],
  'A secret identity': ['{v} knew who I really am. Nobody else can know.', 'I buried that name years ago. {v} dug it up.', 'You can call me by my real name now. It doesn\'t matter anymore.'],
  Money: ['I was going to pay it all back. Eventually.', 'The accounts would have shown everything. So {v} had to go.', 'It was only money. Was it worth dying for? {v} seemed to think so.'],
  Revenge: ['{v} didn\'t even remember. That was the worst part.', 'I waited fifteen years for this night.', 'This was for everything {v} took from my family.'],
  'A broken promise': ['{v} swore the secret would die with {vo}. I just held {vo} to it.', 'A promise is a promise. I kept mine.', '{v} broke the only promise that mattered.'],
  'A rival claim': ['Only one of us could have it. Now that\'s me.', '{v} was chosen? Funny how that works out.', 'I earned that position. {v} merely inherited it.'],
  'A cover-up': ['{v} had the letter ready to post. I couldn\'t let it go.', 'One terrible thing deserves another, apparently.', 'The police will never read that letter now. I burned it.'],
};

const SLIPS = [
  'In the end it was simple. Everyone else could account for where they stood, and once they were all in place, {m} was the only person left who could have been alone with {v}.',
  'The alibi was good, but it depended on nobody checking where everyone else had been. Put the others in their places and there was only one square left for {m}: right beside the victim.',
  '{m} had been careful about the weapon. Not so careful about where {mp} own feet were, and the statements put {mo} alone with {v} and nobody else.',
];

export interface Confession {
  weapon: string;
  weaponFound: string;
  motive: string;
  paragraphs: string[];
  quote: string;
}

export function buildConfession(p: Puzzle, gruesome = true): Confession {
  const rng = new Rng((p.seed ^ 0x0c0ffee) >>> 0);
  const m = p.people[p.murderer];
  const v = p.people[p.victim];
  const room = p.rooms[p.cells[p.solution[p.victim]].room].name;
  const weapon = rng.pick([...(WEAPONS[p.theme] ?? []), ...(WEAPONS[p.theme] ?? []), ...COMMON]);
  const motive = rng.pick(MOTIVES);
  const fill = (s: string) =>
    s
      .replace(/\{m\}/g, m.name)
      .replace(/\{v\}/g, v.name)
      .replace(/\{mr\}/g, m.role.toLowerCase())
      .replace(/\{vr\}/g, v.role.toLowerCase())
      .replace(/\{mp\}/g, poss(m.pronoun))
      .replace(/\{vp\}/g, poss(v.pronoun))
      .replace(/\{room\}/g, room)
      .replace(/\{vo\}self/g, v.pronoun === 'they' ? 'themselves' : obj(v.pronoun) === 'him' ? 'himself' : 'herself')
      .replace(/\{mo\}self/g, m.pronoun === 'they' ? 'themselves' : obj(m.pronoun) === 'him' ? 'himself' : 'herself')
      .replace(/\{mo\}/g, obj(m.pronoun))
      .replace(/\{vo\}/g, obj(v.pronoun))
      .replace(/(^|[.!?]\s+)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
  const [gore, weaponQuote] = DETAIL[weapon.name] ?? ['', ''];
  const night = fill(
    gruesome && gore
      ? `${m.name} waited until ${v.name} was alone in the ${room}, made sure nobody else was about, then slipped in after ${v.name}. ${m.name} ${weapon.act}. ${gore}`
      : `${m.name} waited until ${v.name} was alone in the ${room}, made sure nobody else was about, then slipped in after ${v.name}. There was no struggle to speak of. ${m.name} ${weapon.act}, and it was over in moments.`,
  );
  const itemName = /^(A|An) /.test(weapon.name) ? weapon.name.replace(/^(A|An) /, 'The ') : 'The ' + weapon.name[0].toLowerCase() + weapon.name.slice(1);
  const found = /^[A-Z]/.test(weapon.found) ? weapon.found : `${itemName} turned up later, ${weapon.found}.`;
  const after = fill(`${found} ${rng.pick(SLIPS)}`);
  return {
    weapon: weapon.name,
    weaponFound: weapon.found,
    motive: motive.short,
    paragraphs: [fill(motive.past), fill(motive.spark) + ' ' + night, after],
    // what the killer says comes from this case's own motive and weapon
    quote: fill(rng.pick([...(MOTIVE_QUOTES[motive.short] ?? []), ...(weaponQuote ? [weaponQuote, weaponQuote] : [])])),
  };
}
