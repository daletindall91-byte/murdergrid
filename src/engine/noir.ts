// The 18+ layer around each case: the crime scene, forensic notes, what each
// suspect says, and the ending's secrets and fallout.
//
// Rules this text keeps, so it can never undermine the puzzle:
//  - Before the case is solved, nothing names the victim's room, the weapon or
//    the murderer, and nothing says where anyone was.
//  - Suspect statements are opinions, grudges and lies. They never claim a place
//    or a position, and the murderer speaks from the same pool as everyone else.
//  - The evidence cards stay the only verified facts.
// Everything is picked by its own seeded generator, so a case code always gives
// the same text and the puzzle itself is untouched.

import { cardSegs } from './clues';
import { caseWeapon, makeFill, type WeaponKind } from './confession';
import { Rng } from './rng';
import { soften } from './soften';
export { soften };
import type { Puzzle } from './types';

type Person = Puzzle['people'][number];

function noirRng(p: Puzzle, salt: number): Rng {
  let h = 0x5eed1e5 ^ salt;
  for (const ch of p.theme) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return new Rng((p.seed ^ h) >>> 0);
}

// ---------------------------------------------------------------- the scene

const SCENE: Record<WeaponKind, string[]> = {
  blunt: [
    "The back of {vp} skull had been staved in, and the blood had soaked outwards in a dark halo that was already going tacky by the time anyone came.",
    "Blood had sprayed in long, low arcs, one after another. {vp} face was so swollen and broken that the first person to see {vo} didn't recognise {vo} at first.",
    "There were teeth on the floor. That was the detail nobody could stop repeating afterwards. {v} had been beaten until {vp} jaw gave way, and then, by the look of it, a few more times for good measure.",
  ],
  blade: [
    "There was so much blood that it had a skin on it. {v} had grabbed for the blade, and two of {vp} fingers were cut to the bone.",
    "A bloody handprint was pressed against the nearest wall at the height of someone trying to stand. {vp} clothes were soaked black from collar to waist.",
    "{vp} eyes were still open. The wounds were deep, and there were more of them than anyone wanted to count.",
  ],
  shot: [
    "The shot had been fired at close range. Scorch marks on the fabric, a ragged wound, and a fan of blood and worse spattered across everything behind.",
    "Close enough to blacken the skin. {vp} eyes were open and fixed, and the smell of powder still hung in the air.",
    "The bullet had done terrible things on the way through. Somebody had been sick in the corner, and it wasn't {v}.",
  ],
  poison: [
    "{v} had died badly. {vp} lips were cracked and blue, and there was vomit and froth down {vp} chin.",
    "{vp} fingernails were torn from clawing at something, and {vp} back was still arched as if pulled by wires. A sticky ring was drying where a glass had stood.",
    "{vp} face was locked in a grin that wasn't a grin, jaw clenched so hard two teeth had cracked. {v} had died conscious, the doctor said quietly. Probably for quite a while.",
  ],
  strangled: [
    "{vp} eyes were bloodshot to the point of being solid red, and there was a deep purple groove around {vp} throat. {v} had torn {vp} own nails off clawing at it.",
    "{vp} tongue was swollen and dark between {vp} teeth, and {vp} heels had scraped long marks into the floor.",
    "{vp} fingers were still hooked, as if {v} had died trying to pull something away from {vp} throat that was no longer there.",
  ],
  cold: [
    "{v} was rimed with frost, eyelashes white, fingertips black. The skin of {vp} hands was torn where {v} had beaten at the door until the cold took the strength away.",
    "{vp} lips were split and {vp} mouth hung open. There were scratch marks on the inside of the door. Long ones. Desperate ones.",
    "There was frozen blood at {vp} nose and ears, and {vp} knuckles were raw from pounding.",
  ],
  fall: [
    "One leg was bent the wrong way at the knee, and blood from {vp} head had run in a thin dark line along the boards.",
    "{vp} neck was at an angle that made the first person to see it turn away and retch.",
    "{v} had broken almost everything that could break. Somebody had to close {vp} eyes, and nobody wanted to.",
  ],
};

const MILD_SCENE: Record<WeaponKind, string> = {
  blunt: '{v} had been struck hard from behind and lay where {v} fell.',
  blade: '{v} had been stabbed and had tried to crawl for help.',
  shot: '{v} had been shot at close range.',
  poison: '{v} had been poisoned and had died slowly, alone.',
  strangled: '{v} had been strangled and had fought hard against it.',
  cold: '{v} had been left to freeze and had beaten at the door until the end.',
  fall: '{v} had fallen, or been made to, and never got up again.',
};

const LIGHT = [
  'The only light came from a lamp knocked onto its side, throwing long, tilted shadows up the walls.',
  'A single candle had burned down to a puddle of wax by the time anyone came, guttering in a draught nobody could find.',
  'The lamps had been turned down low, as if someone had wanted the dark, and the shadows sat thick in every corner.',
  'Moonlight came through the window in a hard white bar that lay across the body like a sheet nobody had bothered to straighten.',
  'Somebody had smashed the lamp. Glass crunched underfoot and the room was lit only by what crept in from outside.',
  'A clock was still ticking somewhere, far too loud in the silence, and the lamp flickered as if it were losing its nerve.',
];

const STRUGGLE = [
  'A chair lay on its back with one leg snapped clean off.',
  'Drawers had been yanked out and their contents kicked across the floor.',
  'A mirror was cracked from corner to corner, a smear of blood at the centre of the star.',
  'The curtain had been torn half off its rail, as if someone had grabbed at it falling.',
  'There were drag marks on the floor, going nowhere in particular.',
  'Somebody had wiped the door handle, badly. The smear was still visible.',
];

const BELONGINGS = [
  'a single earring with its hook bent straight',
  'a glass with a lipstick print on the rim and a finger of whisky left in it',
  'a cigarette that had burned itself out on the edge of a table, leaving a black scar',
  'a wedding ring, flung hard enough into a corner to chip the paint',
  'a torn photograph, one face scratched out with something sharp',
  'a shoe with the heel snapped off',
  'a bundle of letters tied with ribbon, the top one unfinished',
  'a man\'s glove, still damp',
  'a pocket watch, its glass smashed and its hands stopped',
  'a handkerchief stiff with dried blood and embroidered with initials that matched nobody present',
  'a little brown bottle with the label scraped off',
  'a page torn from a diary, the words "I know what you are" underlined twice',
  'a key nobody would admit to recognising',
  'a lock of hair tied with black thread',
];

const MESSAGES = [
  'LIAR',
  'YOU KNEW',
  'ONE OF YOU',
  'NOT THE LAST',
  'I SAW WHAT YOU DID',
  'PAID IN FULL',
  'FORGIVE ME',
  'WHO\'S NEXT',
  'NOBODY IS INNOCENT HERE',
  'ASK THEM WHAT THEY DID',
  'SMILE',
  'NOW WE\'RE EVEN',
  'I TOLD YOU I WOULD',
];

const MESSAGE_HOW = [
  'smeared across the wall in blood, the letters running',
  'scrawled on the mirror in {vp} own lipstick',
  'scratched deep into the floorboards with a knife',
  'written in ink across the palm of {vp} left hand',
  'pinned to {vp} chest on a scrap of paper',
  'traced in the dust on the window, still visible when the frost came',
  'written on the back of a photograph and left face down beside {vo}',
];

const FORENSIC: Record<WeaponKind, string[]> = {
  blunt: [
    'Three blows at least, from above and behind. The first one would have been enough.',
    'Fragments of bone and hair were found more than a yard from the body.',
    'Bruising on the forearms: {v} had tried to shield {vp} head.',
  ],
  blade: [
    'Defensive cuts across both palms. {v} saw it coming and grabbed for the blade.',
    'One wound reached the heart. The other six were done after that, which tells you something about the killer.',
    'A blood trail of roughly four yards, getting thinner. {v} was alive for several minutes.',
  ],
  shot: [
    'Powder burns on the clothing: the shot was fired from less than an arm\'s length away.',
    'The angle of the wound says the shot came from slightly above, and from very close.',
    'No second shot. Whoever fired knew they wouldn\'t need one.',
  ],
  poison: [
    'Vomit, dilated pupils and a clenched jaw. Something fast and very cruel.',
    'Traces of a bitter residue at the bottom of a glass. It had been rinsed, carelessly.',
    'The victim had tried to make themselves sick. It hadn\'t worked.',
  ],
  strangled: [
    'Tiny burst blood vessels in the eyes and face. Pressure held for well over a minute.',
    'Skin and blood under {vp} fingernails. Not {vp} own.',
    'The ligature mark rises towards the back: {v} was strangled from behind, by someone standing.',
  ],
  cold: [
    'Hypothermia. Raw knuckles and torn nails: {v} was conscious and fighting for a long time.',
    'The temperature had been turned down deliberately. The dial was found at its lowest mark.',
    'Frostbite to the fingers, but no sign of a struggle with anyone else. {v} was left alone to die.',
  ],
  fall: [
    'A fractured skull and a broken neck, consistent with a hard fall.',
    'Bruises on the upper arms shaped like fingers. Someone gripped {vo} hard, just beforehand.',
    'Scuff marks on the heels: {v} was pushed, not tripped.',
  ],
};

const FORENSIC_ANY = [
  'Time of death: between eleven and one, by the temperature of the body and the stiffness in the jaw.',
  'Lividity shows the body wasn\'t moved after death. {v} died where {v} was found.',
  '{vp} purse was untouched and full. This wasn\'t a robbery.',
  'Alcohol on the breath, and a lot of it. {v} had been drinking heavily that evening.',
  'An old scar on {vp} wrist, long healed. {v} had tried to end things once before, years ago.',
  'A fresh bruise on {vp} cheek, a day or two older than everything else. Someone had hit {vo} before tonight.',
  'Traces of a sedative in the blood. Not enough to kill. Enough to slow {vo} down.',
  'Nails bitten to the quick, and track marks on the inside of the left arm.',
];

// ---------------------------------------------------------------- statements

export interface Statement {
  person: number;
  mood: string;
  text: string;
}

/** How each person takes it. The murderer draws from the same moods and lines as everyone else. */
const MOODS: { mood: string; lines: string[] }[] = [
  {
    mood: 'Hostile',
    lines: [
      "Am I sorry {v} is dead? Fuck no. Am I the one who did it? Also no. Are we finished?",
      "You want my opinion of {v}? A vicious, grasping piece of shit, and half this room is relieved. Ask {w} if you don't believe me.",
      "I've answered your questions. Now get out of my face before I say something I regret.",
      "{v} had enemies. I was one of them. I'd have done it to {vp} face, not in the dark.",
    ],
  },
  {
    mood: 'Grieving',
    lines: [
      "I keep thinking I'll hear {vp} laugh in the next room. I don't know how to stop thinking it.",
      "{v} wasn't a good person. I loved {vo} anyway. Does that make me a fool? Don't answer that.",
      "We had a row this morning. The last thing I said to {v} was something unforgivable, and now I can never take it back.",
      "Please, just find who did it. Before I find them first.",
    ],
  },
  {
    mood: 'Terrified',
    lines: [
      "Someone in this building did that to {v}, and they're still here. They're watching us. How can you sit there so calm?",
      "I'm not saying anything else. Whoever did this knows I talked to you. Please don't make me say anything else.",
      "I heard something. I don't know what. I told myself it was the wind. I'll hear it every night for the rest of my life.",
      "Ask {w}. No, don't. Don't tell anyone I said that. Please.",
    ],
  },
  {
    mood: 'Smug',
    lines: [
      "Darling, if I'd killed {v}, I'd have done it far more elegantly. And I'd have worn gloves.",
      "Everybody here had a reason. I simply had the best manners about it.",
      "You look tired, detective. Long night? Not as long as {vp}, I suppose.",
      "I'd love to help, truly. But I find I'm enjoying watching all of you squirm.",
    ],
  },
  {
    mood: 'Evasive',
    lines: [
      "I don't remember. I'd had a few. Does it matter? Everyone's lying to you anyway.",
      "Why does everyone keep asking me about {v}? Ask {w}. Ask anyone. Leave me out of it.",
      "That's a personal question, and I don't see that it's relevant. Next.",
      "I barely knew {vo}. Well. I knew {vo} a bit. Look, it was complicated.",
    ],
  },
  {
    mood: 'Drunk',
    lines: [
      "Here's to {v}, the bastard. No, I mean it. Here's to {vo}. Somebody pour me another.",
      "I'm perfectly sober, officer. Detective. Whatever you are. I'm perfectly sober and I didn't like {vo} one bit.",
      "Everyone's so sad. Nobody was sad yesterday. Yesterday {w} wanted {vo} dead, you know. Everybody did.",
      "Am I crying? I'm not crying. Fuck. Give me that bottle.",
    ],
  },
  {
    mood: 'Cold',
    lines: [
      "{v} is dead. Grief would be a performance, and I don't perform. Ask your questions.",
      "I'll be honest with you, since nobody else will be: I won't miss {vo}, and I won't pretend to.",
      "I've seen bodies before. This one is no different.",
      "If you're waiting for me to cry, you'll be waiting a very long time.",
    ],
  },
  {
    mood: 'Nervous',
    lines: [
      "Sorry, sorry, I can't keep my hands still. It's the shock. It's just the shock. Isn't it?",
      "I didn't, I wouldn't, I mean, why would anyone think, sorry. What was the question?",
      "I owed {v} a little money. Hardly anything. Nothing worth killing for. Why are you writing that down?",
      "Can I go? I'd like to go. I'm not feeling very well.",
    ],
  },
  {
    mood: 'Bitter',
    lines: [
      "{v} ruined my life, and now {v} gets to be a tragedy. Everyone will say what a loss. What a fucking joke.",
      "I gave {vo} everything. I got nothing. Write that in your little book.",
      "You want to know who hated {vo} most? Take a number. I'm near the front.",
      "{w} is pretending to cry. I've seen {wp} real crying. That's not it.",
    ],
  },
  {
    mood: 'Manipulative',
    lines: [
      "I'd never point fingers, detective. But you might want to ask {w} about the money. Just a thought.",
      "Poor {v}. I tried to warn {vo}, you know, about certain people here. I won't name them. You're clever, you'll work it out.",
      "Between us, I think we both know who did this. I'd just hate to be the one who said it.",
      "Of course I'll help. I want to help. I'm the only one here who does, really.",
    ],
  },
];

// ---------------------------------------------------------------- the ending

const VICTIM_SECRETS = [
  '{v} had been blackmailing at least three people in the building. The ledger was found in a hollowed-out book.',
  '{v} was dying anyway. A specialist\'s letter in {vp} pocket gave {vo} six months at most. {v} had told nobody.',
  '{v} wasn\'t {vp} real name. The real one belonged to a fraud wanted in two countries.',
  '{v} had been sleeping with two people under the same roof, and each thought they were the only one.',
  '{v} had a habit no one suspected: a little silver box of powder, and a debt to very dangerous people.',
  '{v} had written a full confession to an old crime and locked it in a drawer. It was addressed to the police and never posted.',
  '{v} had changed {vp} will that very afternoon. The new one left everything to a stranger.',
  '{v} had a child given away at birth, now grown, who had come looking. {v} had paid them to go away.',
  '{v} had been informing on everyone here for years, for money, to anyone who asked.',
  '{v} kept a drawer full of photographs of people in compromising situations, each labelled with a price.',
  '{v} had already tried to have the killer dealt with once, a year ago. It hadn\'t worked.',
  '{v} was ruined. The money was long gone, and the creditors were due at the end of the week.',
  '{v} had been drinking a bottle a day for years and hiding it in perfume bottles.',
  '{v} had pushed someone to their death years ago and called it an accident. It wasn\'t.',
  '{v} was planning to disappear: a ticket, a false passport and a bag of cash were found packed under the bed.',
];

const OTHER_SECRETS = [
  '{m} had been stealing from the accounts for years and had spent the night terrified the police would look at the books.',
  '{m} had been in bed with {w} that night, and both lied about it to protect a marriage.',
  '{m} had a criminal record under another name, and was more afraid of being recognised than of being accused.',
  '{m} had come to steal from {v}, and had the stolen item sewn into the lining of a coat the whole time.',
  '{m} was carrying a loaded pistol all evening, and had meant to use it on {v} before someone else got there first.',
  '{m} had been sleeping with {v} for months, and had burned the letters within an hour of the body being found.',
  '{m} was an addict, and spent the investigation sweating and lying to hide it.',
  '{m} had already been paid by someone to keep quiet about {v}, and had been quietly hoping {v} would die.',
  '{m} had forged a document in {vp} name that morning, and was terrified it would surface.',
  '{m} was a police informer, and had been feeding names to the authorities all along.',
  '{m} had hit {v} two days earlier, hard enough to leave a mark. That bruise had nothing to do with the murder.',
  '{m} wasn\'t who {m} claimed to be at all: the real {mr} had died abroad, and {m} had taken their place.',
  '{m} had written an anonymous threat to {v} the week before. It meant nothing, but it was in {mp} handwriting.',
  '{m} had been planning to run away with {w}, and the bags were already packed.',
  '{m} owed {v} a fortune, and the debt died with {vo}. {m} had been trying very hard not to look relieved.',
  '{m} had poisoned {v} slightly, weeks before, out of spite. Not enough to kill. Just to make {vo} ill.',
  '{m} had searched the body before raising the alarm, and taken a letter that has never been found.',
  '{m} had a second family in another town, and was desperate that nobody look too closely at where the money went.',
];

const ENDINGS: { tone: 'Tragic' | 'Shocking' | 'Unsettling' | 'Bleak'; text: string }[] = [
  { tone: 'Tragic', text: "{m} didn't run. {m} sat on the edge of a chair and cried, and kept saying {vp} name, over and over, long after the handcuffs were on." },
  { tone: 'Tragic', text: '{w} had loved {v} more than anyone knew, and had loved {m} too. {w} never spoke to anyone about either of them again.' },
  { tone: 'Tragic', text: 'The letter that would have changed everything was found a week later, unopened. If {m} had read it, {v} would still be alive.' },
  { tone: 'Tragic', text: '{m} hanged {mo}self in the cell before the trial, leaving a note that just said "{v} started it." Nobody believed it, and nobody could prove otherwise.' },
  { tone: 'Shocking', text: 'At the trial it came out that {v} had been planning to kill {m} the very same night. The poison was found in {vp} coat pocket.' },
  { tone: 'Shocking', text: '{m} smiled at the verdict and thanked the judge. Two weeks later, {w} received a letter in {mp} handwriting, posted the morning before the murder. It said: "You\'re next."' },
  { tone: 'Shocking', text: '{w} had known all along and said nothing, because {w} had wanted {v} dead too. {w} still sends flowers to the grave every year. White lilies. Always on the wrong date.' },
  { tone: 'Shocking', text: 'When they searched {mp} rooms they found a list of five names. {v} was the first. Two of the others were sitting in the same building that night.' },
  { tone: 'Unsettling', text: '{m} never once showed remorse. {m} asked whether {v} had suffered, and when told yes, nodded, as if satisfied with a job well done.' },
  { tone: 'Unsettling', text: 'The scrawled message at the scene was never explained. {m} swore {m} hadn\'t written it, and the handwriting didn\'t match anyone present.' },
  { tone: 'Unsettling', text: '{m} still writes to {w} from prison every week. The letters are polite, chatty, and always end the same way: "See you soon."' },
  { tone: 'Unsettling', text: 'The night after the arrest, {w} woke to find the same words scratched into the bedroom door. {m} was locked in a cell four miles away.' },
  { tone: 'Bleak', text: 'Nobody came to {vp} funeral except the gravediggers and a creditor checking {v} was really dead.' },
  { tone: 'Bleak', text: 'Everyone went home. Everyone went back to their lies. {w} took the money {v} left behind and never mentioned {vo} again.' },
  { tone: 'Bleak', text: '{m} got a clever lawyer and a lenient judge and will be out in six years. {w} has already started counting.' },
];

// ---------------------------------------------------------------- builders

export interface Scene {
  scene: string;
  forensics: string[];
  message: string;
  messageHow: string;
  belongings: string[];
  statements: Statement[];
}

/** The crime scene and statements shown in the briefing. Never names the victim's room, the weapon or the killer. */
export function buildScene(p: Puzzle, graphic = true): Scene {
  const rng = noirRng(p, 1);
  const v = p.people[p.victim];
  const { kind } = caseWeapon(p);
  const people = p.people.map((_, i) => i).filter((i) => i !== p.victim);
  const fillFor = (m: Person, w: Person) => makeFill({ m, v, w, h: w }, 'room');
  const f = fillFor(v, v);
  const tidy = graphic ? (s: string) => s : soften;
  const scene = [graphic ? rng.pick(SCENE[kind]) : MILD_SCENE[kind], rng.pick(LIGHT), rng.pick(STRUGGLE)].join(' ');
  const forensics = [rng.pick(FORENSIC[kind]), ...rng.shuffle([...FORENSIC_ANY]).slice(0, 2)];
  const belongings = rng.shuffle([...BELONGINGS]).slice(0, 2);
  const message = rng.pick(MESSAGES);
  const messageHow = graphic ? rng.pick(MESSAGE_HOW) : 'written on a scrap of paper and left beside {vo}';
  // each person gets a mood, spread out so a case has a mix of reactions
  const moods = rng.shuffle(MOODS.map((_, i) => i));
  const statements = people.map((i, k) => {
    const md = MOODS[moods[k % moods.length]];
    const others = people.filter((j) => j !== i);
    const w = p.people[others.length ? rng.pick(others) : i];
    return { person: i, mood: md.mood, text: tidy(fillFor(p.people[i], w)(rng.pick(md.lines))) };
  });
  return {
    scene: tidy(f(scene)),
    forensics: forensics.map((s) => tidy(f(s))),
    message,
    messageHow: f(messageHow).replace(/^./, (c) => c.toLowerCase()),
    belongings,
    statements,
  };
}

export interface Ending {
  victimSecret: string;
  secrets: { person: number; text: string }[];
  connects: string[];
  tone: string;
  ending: string;
}

const segText = (p: Puzzle, i: number) => {
  const card = p.cards.find((c) => c.person === i);
  return card ? cardSegs(p, p.people[i], card.atoms).map((s) => s.t).join('') : '';
};

/** What the other people were hiding, how the evidence fits, and how it all ended. Shown only after the case is solved. */
export function buildEnding(p: Puzzle, graphic = true): Ending {
  const rng = noirRng(p, 2);
  const m = p.people[p.murderer];
  const v = p.people[p.victim];
  const room = p.rooms[p.cells[p.solution[p.victim]].room].name;
  const others = p.people.map((_, i) => i).filter((i) => i !== p.murderer && i !== p.victim);
  const tidy = graphic ? (s: string) => s : soften;
  const pickOther = (not: number) => {
    const pool = others.filter((i) => i !== not);
    return p.people[pool.length ? rng.pick(pool) : p.murderer];
  };
  const victimSecret = tidy(makeFill({ m, v, w: m, h: m }, room)(rng.pick(VICTIM_SECRETS)));
  const keepers = rng.shuffle([...others]).slice(0, Math.min(3, others.length));
  const lines = rng.shuffle([...OTHER_SECRETS]);
  const secrets = keepers.map((i, k) => {
    const who = p.people[i];
    const w = pickOther(i);
    let text = lines[k % lines.length];
    // a secret that needs a second person only works with someone else to name
    if (text.includes('{w}') && w === m && others.length < 2) text = lines.find((t) => !t.includes('{w}'))!;
    return { person: i, text: tidy(makeFill({ m: who, v, w, h: w }, room)(text)) };
  });
  const mCard = segText(p, p.murderer);
  const vCard = segText(p, p.victim);
  const connects = [
    vCard && `The verified evidence about ${v.name}: "${vCard}"`,
    mCard && `The verified evidence about ${m.name}: "${mCard}"`,
    `Every statement could be a lie, so none of them counted. Taken with everyone else's evidence, each person had exactly one possible square, and only two of those squares were in the ${room}: ${v.name}'s and ${m.name}'s. Nobody else was with ${v.name}, so it could only have been ${m.name}.`,
  ].filter(Boolean) as string[];
  const end = rng.pick(ENDINGS);
  const w = pickOther(-1);
  return {
    victimSecret,
    secrets,
    connects,
    tone: end.tone,
    ending: tidy(makeFill({ m, v, w, h: w }, room)(end.text)),
  };
}
