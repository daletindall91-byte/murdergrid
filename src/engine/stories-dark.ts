import type { Motive } from './stories';

/**
 * Darker, adult motives (18+). Same rules as stories.ts: names as sentence
 * subjects, placeholders only, and never say where anyone other than the killer
 * and the victim was. Relationships are between adults and nothing is explicit.
 */
export const DARK_MOTIVES: Motive[] = [
  {
    short: 'Obsession',
    past: [
      "{m} had been in love with {v} for years, the kind of love that keeps a drawer full of things that were never given. Hair from a brush. A stolen glove. Every letter {v} had ever thrown away.",
      "It started with {m} learning {vp} timetable. Then {vp} friends. Then the names of the people {v} slept with. {m} called it devotion. Anyone else would have called the police.",
      "{v} had spent one careless night with {m} and forgotten it by breakfast. {m} never forgot it. {m} wrote about it every night for two years, in a diary that ran to four volumes.",
      "{m} had photographs of {v} that {v} never knew were taken: asleep, undressing, laughing with other people. Hundreds of them, pinned in rows on a bedroom wall.",
      "Everyone thought {m} was {vp} closest friend. {m} thought so too, right up until {v} started seeing someone, and the friendship curdled into something with teeth.",
    ],
    spark: [
      "That evening {v} finally said it to {mp} face: \"You frighten me. Stay the fuck away from me.\" {m} smiled and said of course. {m} had already decided.",
      "Tonight {v} told everyone at dinner about an engagement. {m} went very white, excused {mo}self, and spent twenty minutes alone staring at nothing.",
      "Tonight {v} found the photographs. {v} didn't scream. {v} just said, quietly, \"You sick bastard,\" and promised the police would see every one of them by morning.",
      "That night {v} laughed when {m} confessed everything. Not cruelly, which was worse. Just the easy laugh of someone who had never once thought about {mo} at all.",
      "Tonight {v} changed the locks, burned the letters in front of {mo} and said {m} had never meant anything. {m} kept very calm. {m} had rehearsed this.",
    ],
    quotes: [
      "If I couldn't have {vo}, I made damn sure nobody else would.",
      "I was the only one who ever really saw {v}. I was the last one too.",
      "Now {v} will never leave me.",
    ],
  },
  {
    short: 'Organised crime',
    past: [
      "{m} owed money to people who don't send reminders. {v} was the one they sent to collect, and {v} enjoyed it: the visits, the broken fingers, the way {v} always smiled while doing it.",
      "{v} ran a little empire of unpaid debts, stolen goods and frightened people. {m} had been one of {vp} runners for six years and knew exactly where the bodies were, because {m} had helped bury two of them.",
      "{m} had tried to get out of the firm once. {v} had answered by sending {mo} a box with a finger in it, belonging to someone {m} loved.",
      "{v} had built a respectable life on top of a very dirty one. {m} was the only person still alive who remembered the dirty one in detail.",
      "{m} was a bookkeeper for a business that didn't officially exist. {v} was the business. The ledgers {m} kept would have hanged a dozen people, {v} first.",
    ],
    spark: [
      "That evening {v} took {mo} aside and said, very pleasantly, that the firm was cleaning house and {m} was on the list. \"Nothing personal. Say goodbye to anyone you like.\"",
      "Tonight {v} put a pistol on the table during dinner, just to rest it there, and asked {m} how {mp} family was keeping. {m} understood the question perfectly.",
      "That night {m} learned the debt had been sold on to {v}, with interest that would never, ever be paid off. There was only one way to close the account.",
      "Tonight {v} gave {m} a choice: do one last job, the kind nobody comes back from, or watch someone else pay for {mp} refusal. {m} chose a third option.",
      "That evening {m} overheard {v} on the telephone arranging an accident. The name {v} gave was {mp} own.",
    ],
    quotes: [
      "It was business. {v} would have done exactly the same to me, and slower.",
      "In my line of work you don't get to resign.",
      "Tell the others there's a vacancy.",
    ],
  },
  {
    short: 'An informer',
    past: [
      "Three of {mp} oldest friends had gone to prison in one night, and somebody had talked. {m} spent two years finding out who. It was {v}.",
      "{v} had been passing names to the police for money for years, and some of those names had ended up dead in custody. {m} had buried a brother because of {vo}.",
      "{m} and {v} had done a job together once and sworn never to speak of it. {m} kept that promise. {v} sold it for a reduced sentence and a new name.",
      "{v} had a second, secret salary: paid by the police, by the hour, for every rumour {v} could carry. {m} had been one of the rumours.",
      "{m} had covered for {v} through two trials and a beating. Then {m} saw the court papers, and {vp} name was at the bottom of the witness statement.",
    ],
    spark: [
      "That evening {m} found a police notebook in {vp} coat, and {mp} own name was on the latest page, underlined twice.",
      "Tonight {v} got careless with drink and bragged about the money the police paid. {m} was sitting close enough to hear every word.",
      "That night a message arrived for {m} from prison: \"It was {v}. Do it or I will.\"",
      "Tonight {v} tried to recruit {m} as a second informer, smiling, as if it were a favour. {m} said yes, of course. Let's talk somewhere quiet.",
      "That evening {m} learned a raid was coming at dawn, and only one person could have told the police when.",
    ],
    quotes: [
      "Rats die in the dark. Everyone knows that.",
      "{v} sold my brother for a few quid. I gave {vo} away for nothing.",
      "Go on, write it all down. You lot love a confession.",
    ],
  },
  {
    short: 'Addiction',
    past: [
      "{v} supplied the laudanum, the powders and the little brown bottles, and {m} had been buying for three years. Every penny, every ring, every favour {m} had left had gone to {v}.",
      "{m} had been sober for eleven months. {v} knew it, and kept leaving full bottles where {m} would find them, just to watch {mo} fight.",
      "{v} had got {m} hooked on purpose, slowly and kindly, and then used the need like a leash for years.",
      "{m} drank to forget something {v} had done to {mo} long ago. {v} poured the drinks and never let {mo} forget it either.",
      "{v} had turned {mp} sister into an addict and then into a corpse. {m} identified the body. {v} sent flowers.",
    ],
    spark: [
      "That evening {v} cut {mo} off: no more, not until {m} did something unspeakable in return. {m} had been shaking since lunch.",
      "Tonight {v} raised the price again and laughed at {mp} trembling hands. \"Look at the state of you. What are you going to do about it?\"",
      "That night {m} found {v} offering the same little bottle to someone new, with the same kind smile.",
      "Tonight {m} hadn't slept for two days and couldn't think past the need. {v} had the key to the cabinet on a chain around {vp} neck.",
      "That evening {v} threatened to tell everyone what {m} really was: a liar, a thief, a fucking junkie. {m} had nothing left to lose but that.",
    ],
    quotes: [
      "I'd have done anything for one more dose. In the end I did.",
      "{v} made me into this. I just finished what {v} started.",
      "I was clean for eleven months. I was clean for {v} too, right up until tonight.",
    ],
  },
  {
    short: 'Manipulation',
    past: [
      "For years {v} had told {m} that {m} was forgetful, unstable, imagining things. Doors left open that {m} had locked. Letters {m} had never written. Slowly, carefully, {v} had taken {mp} mind apart.",
      "{v} chose people who were lonely, made them feel loved, then made them pay for it. {m} had signed over a house before realising none of it had been real.",
      "{v} had been whispering to {m} for years: about who could be trusted, who was laughing behind {mp} back, who deserved to suffer. {m} had believed every word.",
      "Everyone thought {v} was charming. Only {m} knew about the rules, the silences, the punishments, and the way {v} cried afterwards and said it was all {mp} fault.",
      "{v} had pushed {mp} closest friend to suicide with nothing but words and patience. {m} found the letter the friend left behind. It named {v}.",
    ],
    spark: [
      "That evening {m} found the diary where {v} had planned it all: every lie, every moved object, every staged accident, with notes on how {m} had reacted.",
      "Tonight {v} told {m}, very gently, that nobody would ever believe a word {m} said. \"They all think you're mad, darling. I made sure of it.\"",
      "That night {v} started the same game with someone new, and {m} recognised every move.",
      "Tonight {v} told {m} to do something, and {m} realised {m} had been about to obey, and that {m} could never stop obeying while {v} was breathing.",
      "That evening {v} turned to {m} in front of everyone and said, \"You're imagining things again.\" {m} wasn't.",
    ],
    quotes: [
      "For once, I'm sure I didn't imagine it.",
      "{v} spent years telling me I was mad. Well. Here we are.",
      "I'm not sorry. I'm not even sure I'm awake.",
    ],
  },
  {
    short: 'Corruption',
    past: [
      "{v} took bribes from everyone and gave nothing back but silence. {m} had paid for years, and the silence had just gone up in price.",
      "{m} had made a man's murder disappear for {v} once. A file lost, a witness who suddenly remembered nothing. {m} had never slept well since.",
      "{v} owned a judge, two magistrates and half the constables in the district. {m} had been bought so long ago that {m} had forgotten what {mp} own conscience sounded like.",
      "{v} had built a fortune on rotten contracts and dead workmen. {m} signed the inspections that said everything was safe.",
      "{v} kept a ledger of every official {v} had ever paid. {m} was in it, on almost every page.",
    ],
    spark: [
      "That evening {v} told {m} the ledger was going to the newspapers. Somebody had to fall, and {v} had decided it wouldn't be {vo}.",
      "Tonight {v} demanded one more favour: a signature that would put an innocent man on the gallows. {m} finally refused, and saw in {vp} eyes that refusing was fatal.",
      "That night a building {m} had passed as safe collapsed with forty people inside, and {v} laughed about the insurance.",
      "Tonight {v} explained, over brandy, exactly how {m} would be blamed for everything. {v} had the paperwork ready.",
      "That evening {m} learned {v} had sold them all out to save {vo}self, and the arrests would start on Monday.",
    ],
    quotes: [
      "Everybody in this town has a price. {v}'s just turned out to be higher.",
      "I've buried worse things than {v} in a filing cabinet.",
      "Arrest me if you like. Half your superiors are in that ledger.",
    ],
  },
  {
    short: 'A second family',
    past: [
      "{v} had two homes in two towns, two names, and two spouses who had never heard of each other. {m} had been living in one of them without knowing the other existed.",
      "{m} had spent twenty years married to {v} and had just learned that half of those nights {v} had been somewhere else, with someone else, raising another family.",
      "{v} had promised {m} marriage for nine years. The reason it never happened turned up in a photograph: {v}, smiling, with a spouse and a ring.",
      "{m} had found out {v} was paying for a second house, a second life and a second lover, all with money {m} had earned.",
      "{v} had married {m} for money and kept the real love affair going throughout, in letters {m} was never meant to read.",
    ],
    spark: [
      "That evening the other spouse arrived at the door, and {v} pretended not to know them. {m} watched {v} lie to both of them without blinking.",
      "Tonight {v} told {m} it was over: {v} was leaving for the other life, and taking everything with {vo}.",
      "That night {m} read the letters. {v} wrote to the other one with a tenderness {m} had never once been given.",
      "Tonight {v} laughed and said {m} had always known, really, and should be grateful for the half {m} got.",
      "That evening {m} learned the other family would inherit everything, and {m} would get the bill for the funeral.",
    ],
    quotes: [
      "I gave {v} twenty years. {v} gave me half a husband.",
      "Let the other one bury {vo}. I've done my share.",
      "Funny. I'm the one who'll be in the papers, and nobody knew I existed.",
    ],
  },
  {
    short: 'Compromising photographs',
    past: [
      "{v} had a camera, a darkroom and a nose for people's private lives. {m} had spent one reckless night with someone who was very much married, and {v} had the pictures.",
      "{v} made a quiet living from photographs taken through keyholes and hotel windows. {m} was in a thick envelope in {vp} safe, along with half the guests.",
      "{m} and {v} had been lovers once. When it ended, {v} kept the photographs, and every few months reminded {m} of exactly what was in them.",
      "{v} had photographed {m} in bed with someone who wasn't {mp} spouse, and had been bleeding {mo} dry ever since, one envelope at a time.",
      "{m} had paid {v} off three times for the same set of negatives. Each time, somehow, there was another copy.",
    ],
    spark: [
      "That evening {v} slid a single photograph across the table to {m}: a new one. \"The price has gone up, sweetheart.\"",
      "Tonight {v} said the pictures were going to {mp} spouse at breakfast, unless {m} paid a sum {m} could never raise.",
      "That night {v} showed the photographs around after dinner as a joke, without the faces. Then winked at {m}.",
      "Tonight {m} broke into {vp} darkroom and found the negatives gone. {v} had them on {vo}.",
      "That evening {v} offered to forget the photographs in exchange for something {m} would never agree to. {m} smiled and said yes, later, somewhere private.",
    ],
    quotes: [
      "{v} always said the camera never lies. Neither do I. I did it.",
      "Develop that.",
      "Burn the negatives. Then you can hang me.",
    ],
  },
  {
    short: 'A family secret',
    past: [
      "{m} had always been told {mp} mother died in childbirth. {v} knew the truth: an asylum, a locked ward, and the family money that paid to keep her there until she died.",
      "{v} was {mp} real parent, or near enough to it that the family had spent forty years making sure nobody asked. {m} had just started asking.",
      "There was a grave in the family plot with no name on it. {v} knew whose it was, and who had put them there.",
      "{v} had helped {mp} parents bury something terrible long before {m} was old enough to remember it. {m} had found the letters in the attic.",
      "{m} and {v} were cousins on paper. The truth was uglier, and {v} had been dangling it over {mo} for years.",
    ],
    spark: [
      "That evening {v} told {m} the truth at last, drunk and cruel, and laughed at {mp} face.",
      "Tonight {v} threatened to tell the whole family what had really happened, unless {m} gave up {mp} share of the estate.",
      "That night {m} found the asylum records with {vp} signature on every one.",
      "Tonight {v} said, \"Your whole life is a lie we told to keep you quiet,\" and poured {vo}self another drink.",
      "That evening {m} finally understood why {v} had always watched {mo} the way {v} did: not with love, but with guilt.",
    ],
    quotes: [
      "Every family has a skeleton. Ours just got a new one.",
      "{v} kept the family secret for forty years. I kept it for one night.",
      "Ask my mother. Oh, that's right. You can't.",
    ],
  },
  {
    short: 'Betrayal',
    past: [
      "{m} and {v} had built everything together: the business, the money, the lies they told to get there. Then {v} quietly moved the money and left {m} holding the lies.",
      "{m} had gone to prison for something {v} did and kept {mp} mouth shut for five years. {v} never visited once, and spent the money.",
      "{v} had been {mp} best friend for thirty years, and had spent ten of them sleeping with {mp} spouse.",
      "{m} took the blame for {v} once, a hit-and-run on a wet road, and paid for it with {mp} whole career. {v} got promoted.",
      "{v} swore to look after {mp} family while {m} was away. When {m} came back, there was no family left to look after.",
    ],
    spark: [
      "That evening {v} didn't even recognise {mo} at first. Then {v} did, and looked frightened, and then, worse, bored.",
      "Tonight {m} found the bank papers: everything moved, everything signed, and {mp} name forged on every page.",
      "That night {v} raised a glass to friendship, looking {m} straight in the eye.",
      "Tonight {v} told {m}, \"You were always the stupid one. That's why it worked.\"",
      "That evening {m} learned {v} had already sold {mo} out again, this time to the police.",
    ],
    quotes: [
      "Thirty years. That's how long it takes to really know someone.",
      "I took the fall for {v} once. This time {v} can take it.",
      "Friends forgive each other. I'm not a friend any more.",
    ],
  },
  {
    short: 'Extortion',
    past: [
      "{v} ran a protection racket: pay, or have your windows smashed, your stock burned, your workers beaten. {m} had paid every week for four years.",
      "{v} took a cut of everything {m} earned. Called it insurance. Collected it in person, with a smile and a man with a cosh.",
      "{v} had a gift for finding people's weak spots and leaning on them until something broke. {m} had broken twice already.",
      "{m} had borrowed a small sum from {v} once. The interest had swallowed {mp} business, {mp} savings and, last spring, {mp} marriage.",
      "{v} had a list of every person who owed {vo}, and what would happen to each of them if they stopped paying. {m} was near the top.",
    ],
    spark: [
      "That evening {v} doubled the payment and mentioned, casually, the street where {mp} sister lived and what time she walked home.",
      "Tonight {v} sent a message: pay by morning, or someone {m} loved would have an accident on the stairs.",
      "That night {m} found the man who'd been beaten for being a day late. He wasn't going to wake up.",
      "Tonight {v} put a hand on {mp} shoulder and said, \"You know I'd hate for anything to happen to you.\" {m} believed it was the last warning {m} would get.",
      "That evening {v} came to collect early and found {m} had nothing left. {v} said that was fine. They'd talk about it later, alone.",
    ],
    quotes: [
      "Consider this my last payment.",
      "{v} said I'd regret it if I stopped paying. I don't regret a thing.",
      "Somebody had to stop paying.",
    ],
  },
];
