/**
 * What the other suspects were hiding. Shown only after the case is solved, so
 * it can use where everyone really was. Each secret is built from three parts:
 *
 *   TIES   what this person had to do with the victim
 *   NIGHT  what they were really doing that night, in the room they were in
 *   AFTER  what their silence or lie did to the investigation (not always used)
 *
 * Placeholders: {m} the person, {v} the victim, {h} the killer, {w} another
 * suspect; {mr} {vr} {hr} {wr} their jobs; {mp} {vs} {hp} {wp} possessives;
 * {mo} {vo} object pronouns; {vs} the victim's name with 's; {here} the room this person was in; {room} the
 * room where the victim died. Sentences never use he/she/they as a subject,
 * so they read correctly for anyone.
 */

export const TIES = [
  '{m} owed {v} more money than could ever be repaid, and {v} had started asking for it in front of other people.',
  "{v} had fired {m} that morning, to take effect at first light. {m} hadn't told a soul.",
  '{m} and {v} had been lovers years ago. {v} had kept every one of the letters, and had recently started rereading them aloud.',
  '{v} knew exactly why {m} had left {mp} last position, and had been dropping hints about it all week.',
  '{m} had been quietly selling stories about {v} to a newspaper, and the latest one was due out the next morning.',
  'That afternoon {v} had changed the will, and {m} had been cut out of it entirely.',
  '{m} had gone to {vs} door that evening to beg for one more chance, and had the door shut in {mp} face.',
  '{v} had promised {m} a glowing reference and then, out of pure spite, written a damning one instead.',
  "{m} was {vs} child from an affair nobody was supposed to know about, and {v} had refused to acknowledge it one last time.",
  '{v} had been taking a little money from {m} every month for two years, in exchange for keeping quiet.',
  '{m} had stolen a ring from {v} the year before. {v} had only just noticed it was missing, and had started asking questions.',
  '{m} had been in love with {v} for years and had never said a word. That night the words finally came out, and {v} had laughed.',
  '{m} had spent the whole week following {v}, writing down where {v} went and who {v} met.',
  '{v} had seen {m} somewhere no {mr} was ever supposed to be, and had smiled about it across the supper table.',
  "{m} had sold {v} a forgery. {v} had it valued that week, and the expert's letter was on {vs} desk.",
  '{v} had been sleeping with {wp} partner, and {m} had been the one carrying their notes back and forth.',
  '{m} was due to give evidence against {v} in an old fraud case, and {v} had made it very clear what would happen to anyone who talked.',
  '{m} had written {v} a vicious letter that afternoon and slipped it under the door. It was still unopened when the body was found.',
  '{v} had lent {m} a large sum on the quiet, and the note with {mp} signature on it was in {vs} pocket.',
  "{m} had been {vs} confidant for years, and knew {v} had been afraid of someone close by. Just not of whom.",
  '{v} had humiliated {m} in front of everyone at dinner, and {m} had sworn, loudly, that {v} would regret it.',
  '{m} had nursed {v} through a long illness the winter before and had been promised something for it. The promise was not in writing.',
  "{v} had found out {m} was using a false name, and had given {mo} until the end of the week to leave.",
  '{m} had been pushed aside for promotion so that {v} could have the post, and everybody knew it.',
  "{v} had been teaching {m} to cheat at cards, and they had been splitting the winnings. The last split hadn't been fair.",
  '{m} had once covered up something {v} did. Lately {v} had been talking as if it had been {mp} idea.',
  "{m} had been reading {vs} private correspondence for months, and knew things about {v} that {vs} own family didn't.",
  '{v} had broken off an engagement with {m} by letter, and the letter had arrived that same morning.',
  "{m} had been paid by {h} to keep {v} talking late into the evening. {m} had no idea why, and didn't ask.",
  '{m} had lent {h} a key that afternoon without asking what it was for. It turned out to open the {room}.',
  '{v} had been trying to have {m} dismissed for weeks, and had finally found something that would do it.',
  "{m} and {v} were partners in a scheme that had gone wrong, and only {v} knew where the money was.",
  '{v} had caught {m} with {w} the week before and had been enjoying the power it gave {vo} ever since.',
  "{m} had watched {v} slip something into {wp} glass at dinner, and had said nothing.",
  '{m} had a debt to {h}, and {h} had told {mo} that evening that it was forgiven. {m} had wondered why.',
  '{m} was the one who had invited {v} that night, despite being warned it was a terrible idea.',
  "{v} had been planning to leave in the morning and take {m} along, willing or not.",
  "{m} had found a bottle of something in {vs} room that very afternoon, and had pocketed it out of curiosity.",
  '{v} had recognised {m} from a photograph in an old newspaper, and had asked, very sweetly, whether the case still kept anyone awake at night.',
  "{m} had threatened {v} once, years ago, in front of witnesses. Everybody there remembered it.",
];

export const NIGHT = [
  'That night {m} was in the {here}, burning papers in a grate that was never supposed to be lit.',
  'While {v} was dying in the {room}, {m} was in the {here} counting money that did not belong to {mo}.',
  '{m} spent the evening in the {here} with a bottle and later could not account for most of an hour.',
  'From the {here}, {m} heard raised voices from the direction of the {room}, and chose not to go and look.',
  '{m} was in the {here} with {w}, which neither of them could ever admit.',
  'In the confusion {m} helped {mo}self to {vs} things, and was still in the {here} with an armful of them when the alarm went up.',
  '{m} had arranged to meet {v} in the {here} and waited there for a long time. {v} never came.',
  '{m} sat in the {here} rewriting a letter already sent, trying to make it sound less like a threat.',
  'From the {here}, {m} saw {h} hurry past with something wrapped in a cloth, and told no one.',
  "{m} was in the {here} prising up a floorboard to hide something that belonged to {v}.",
  '{m} was in the {here}, sick and shaking from something taken earlier, and too frightened to call for help.',
  '{m} was in the {here} searching for a ring lost that afternoon. It was found the next morning beside the body.',
  '{m} spent the night in the {here} going through a ledger page by page, tearing out the ones that mattered.',
  "{m} was in the {here}, packing a bag nobody was meant to pack until after the will was read.",
  '{m} spent the hour in the {here} trying to open a locked box that had gone missing from {vs} room.',
  '{m} was in the {here} writing a confession to something else entirely, which went into the fire the moment the screaming started.',
  '{m} was in the {here}, listening at the wall, and heard {h} say "It has to be tonight."',
  "{m} was in the {here} watching the door of the {room} and saw {h} go in. {m} thought it was a lover's visit and looked away.",
  '{m} was in the {here}, trying to steady {mp} hands enough to forge {vs} signature.',
  '{m} spent the evening in the {here} with a pistol in {mp} lap, waiting to see if {v} would come looking for {mo}.',
  "{m} was in the {here}, pouring {vs} medicine down the drain. It hadn't been medicine for a while.",
  '{m} spent the night in the {here} trying to wash a stain out of a shirt. It was wine. Nobody believed that for days.',
  '{m} slipped into the {here} to meet a buyer for something stolen from {v}. The buyer never showed.',
  '{m} was alone in the {here}, crying, for reasons that had nothing to do with {v}.',
  '{m} was in the {here} with the door locked, reading the letters {v} had been keeping.',
  "{m} was in the {here}, sending a message to someone outside that said only: \"It's done.\" It meant something else entirely.",
  '{m} was in the {here}, making sure the one person who could expose {mo} drank enough to forget it.',
  '{m} was in the {here} and heard the scream, then a long silence, and did not move.',
  '{m} spent the evening in the {here}, making sure several people noticed how far away from {v} that was.',
  "{m} was in the {here}, quietly drinking the wine {v} had ordered for later. {m} had wondered, for a terrible hour, if it was poisoned.",
];

export const AFTER = [
  '{m} lied about all of it to the police, and the lie cost the investigation two days.',
  'The false alibi put {m} at the top of the list of suspects for a week.',
  'Under questioning {m} blamed {w}, who spent a night in the cells for nothing.',
  '{m} never told anyone, and has carried it ever since.',
  'It had nothing to do with the murder, but it made {m} look as guilty as sin.',
  'The police found out anyway. {m} lost everything except {mp} freedom.',
  '{m} only admitted it after {h} was charged, and wept with relief.',
  "If {m} had spoken up that night, {h} might have been caught before dawn.",
  '{m} still believes that one look round the door would have saved {v}.',
  "The detective worked it out in an afternoon and never told anyone. {m} still doesn't know who kept the secret.",
  '{m} told the truth eventually, but only to {w}, who has been using it ever since.',
  'It came out at the trial, in open court, with {mp} family in the gallery.',
  '{m} left the next morning before anyone thought to stop {mo}, and has not been seen since.',
  "{h}'s lawyer tried to pin the whole thing on {m} because of it, and very nearly succeeded.",
  '{m} was the first to accuse {h}, loudly and in front of everyone, mostly to stop people looking at {mo}.',
  'It cost {m} a marriage, a position and two friends. It did not cost {mo} a single night of sleep.',
];
