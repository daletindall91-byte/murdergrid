import { DARK_MOTIVES } from './stories-dark';
// Story text for the confession shown when a case is solved.
//
// Placeholders (filled in by confession.ts):
//   {m} murderer, {v} victim, {w} a witness, {h} a red herring (always other people in the case)
//   {mr} {vr} {wr} {hr} their roles, lower case ("the cook")
//   {mp} {vp} {wp} {hp} possessives (his/her/their), {mo} {vo} objects (him/her/them), {mo}self {vo}self
//   {room} the room where the victim died
// Rules for writers: use names, not pronouns, as the subject of a sentence (so "they" never
// needs a different verb). Never say where anyone other than the killer and victim was:
// the evidence cards decide that, and the story must not contradict them.

export interface Motive {
  /** Headline on the motive tag. */
  short: string;
  /** Only told in these settings. Missing means any setting. */
  themes?: string[];
  /** Backstories: one is picked. */
  past: string[];
  /** What happened that night to push the killer over the edge: one is picked. */
  spark: string[];
  /** The killer's handwritten line. Must fit every backstory and spark above. */
  quotes: string[];
}

export const MOTIVES: Motive[] = [
  // ------------------------------------------------------------------ any setting
  {
    short: 'Blackmail',
    past: [
      "For two years {v} had been quietly bleeding {m} dry. {v} knew something about {mp} past, something that would have finished {mo} if it ever got out, and the price of silence had gone up every month.",
      "{v} had found an old photograph, and the photograph proved exactly where {m} had been on a night {m} had sworn to forget. Since then there had been envelopes: small at first, then not small at all.",
      "Nobody else knew why {m} had sold off everything of value, or why {mp} savings had vanished. {v} knew. {v} had been the one collecting.",
      "As the {vr}, {v} heard every secret worth hearing, and {m} had one of the worst. {v} had been charging for it ever since.",
      "It began with a friendly remark from {v}, a hint that {v} knew. It became a weekly payment, then a twice-weekly one, and {m} had nothing left to sell.",
    ],
    spark: [
      "That evening {v} asked for more than {m} could ever pay, and smiled while asking.",
      "Tonight {v} stopped asking for money and started hinting at telling everyone anyway, just for the fun of watching.",
      "Over drinks {v} mentioned, very casually, that a copy of everything had been put somewhere safe. Then {v} named a price that would take the rest of {mp} life to pay.",
      "This evening {v} told {m} that the price had doubled, and that there would be no more warnings.",
      "At dinner {v} started telling a story that came very close to the truth, then stopped, winked at {m}, and changed the subject.",
    ],
    quotes: ["Every month {v} wanted more. Well, now {v} has nothing.", "You don't know what {v} had on me. And now you never will.", "I paid and I paid. This was the last payment."],
  },
  {
    short: 'An inheritance',
    past: [
      "{m} had been promised a share of the family fortune since childhood. Then {v} arrived, charming and attentive, and the will was quietly rewritten.",
      "Old money has a long memory. {m} had spent twenty years being patient, dutiful and polite, waiting for what was owed. {v} was the only thing standing between {mo} and all of it.",
      "{v} was next in line, and {m} came straight after. Everyone said so, usually as a joke. {m} had stopped finding it funny a long time ago.",
      "A distant uncle had died rich and childless, and the lawyers were still arguing over who came first. If {v} were out of the way, there would be nothing left to argue about.",
      "{m} had nursed an elderly relative for six long years. {v} had visited twice. Guess which of them the old fool left everything to.",
    ],
    spark: [
      "Earlier that night {m} saw the new will lying open on a desk. {mp} own name had been crossed out.",
      "At dinner {v} announced plans to give the whole fortune away to charity, and raised a glass to it.",
      "That afternoon a solicitor arrived, and left with a fresh signature and {m}'s future in his briefcase.",
      "Tonight {v} mentioned, almost in passing, that the money had already been spent.",
      "This evening {v} thanked {m} for years of loyal service, and offered {mo} a small pension. It was meant kindly. It landed like a slap.",
    ],
    quotes: ["That money was promised to me. Promised!", "The will is still a will. Let's see who it favours now.", "{v} would have given it all away. I just got there first."],
  },
  {
    short: 'A stolen life',
    past: [
      "Years ago {v} took credit for work that {m} had really done. Everything {v} had built since, the reputation and the money, had started with that theft.",
      "{m} had written the plan, drawn the maps and done the dangerous part. {v} had signed the papers, collected the reward and never once looked back.",
      "Once, {m} had been the one everybody talked about. Then {v} came along with the same ideas, a better smile and none of the scruples.",
      "Every clever thing the {vr} was famous for had started as {m}'s idea, whispered in confidence over a late supper years ago.",
      "{m} had invented it, built it and tested it alone. {v} had simply been the first to put a name on it.",
    ],
    spark: [
      "Tonight {v} told the story again in front of everyone, as a funny anecdote, and looked straight at {m} while telling it.",
      "That evening {v} was given an award for it. {m} was asked to fetch the drinks.",
      "When {m} finally asked for some credit, {v} laughed and said nobody would ever believe it.",
      "Tonight {v} announced the next great idea. {m} recognised it at once: it came straight out of {mp} own notebook.",
      "This evening {v} asked {m}, in front of everyone, whether {m} had ever done anything worth remembering.",
    ],
    quotes: ["Every success {v} ever had was mine first.", "Tell everyone the truth now. Tell them it was MY work.", "{v} laughed about it. Laughed. In front of everyone."],
  },
  {
    short: 'Jealousy',
    past: [
      "{m} and {v} had once been inseparable. Then {v} fell for someone {m} had loved first and never quite stopped loving.",
      "Everyone adored {v}: the easy charm, the luck, the way rooms lit up. {m} had spent years standing in that light and quietly hating it.",
      "{m} had been engaged once. The engagement ended the week {v} came to stay, and nobody ever explained why.",
      "Whatever {m} wanted, {v} seemed to get first, and without even trying. It had been that way since they were children.",
      "{m} had watched {v} take the best seat, the best room and the best of everyone's attention for years, and had smiled through all of it.",
    ],
    spark: [
      "That night {m} overheard {v} laughing about it.",
      "This evening {m} saw a ring on {v}'s finger that {m} recognised at once.",
      "Tonight, in front of everyone, {v} took the seat {m} had been saving, and then the hand {m} had hoped to hold.",
      "At dinner {v} was toasted three times. Nobody so much as glanced at {m}.",
      "This evening {v} told {m}, kindly, that it was time to stop pretending they were equals.",
    ],
    quotes: ["If I couldn't have them, {v} wasn't going to either.", "I loved them first. I loved them better.", "{v} took the only thing I ever wanted."],
  },
  {
    short: 'A secret identity',
    past: [
      "{m} is not who everyone thinks. The name, the history, even the accent were borrowed years ago to escape something much worse.",
      "The real {m} died a long time ago, far from here. The person everyone knows as {m} simply picked up the name and walked into the life.",
      "There is a warrant, somewhere, with a different name on it and a face that looks a great deal like {m}'s.",
      "Nobody here had ever asked where the {mr} came from, and {m} had made very sure they never would.",
      "{m} had built a whole respectable life on top of a lie, brick by careful brick.",
    ],
    spark: [
      "Over dinner {v} let slip a single detail that only someone from {mp} old life could know, then asked to talk in private.",
      "That evening {v} called {m} by a name {m} had not heard in fifteen years.",
      "Tonight {v} showed {m} an old newspaper cutting, folded small, and said nothing at all. {v} didn't need to.",
      "This evening {v} mentioned writing to an old friend in the town where {m} claimed to have grown up.",
      "At dinner {v} looked at {m} for a long moment and said, quite quietly, \"I know your face.\"",
    ],
    quotes: ["{v} knew who I really am. Nobody else can know.", "I buried that name years ago. {v} dug it up.", "You can call me by my real name now. It doesn't matter anymore."],
  },
  {
    short: 'Money',
    past: [
      "{m} had been helping {mo}self to {v}'s money for months, a little at a time, always meaning to put it back.",
      "{m} owed money to the kind of people who do not send reminders. {v} had money, and had refused, twice, to lend a penny of it.",
      "The investment {m} had talked {v} into was a fraud. {m} knew it from the start. {v} was only just beginning to suspect.",
      "As the {mr}, {m} handled the accounts, and the accounts had not added up for a very long time.",
      "{v} had lent {m} a great deal of money, and had started asking, in front of other people, when it was coming back.",
    ],
    spark: [
      "That afternoon {v} announced the accounts would be checked in the morning.",
      "Tonight {v} said, loudly and in front of witnesses, that the lawyers would be sent for first thing.",
      "At dinner {v} mentioned a new will, and that {m} would not be getting a thing.",
      "This evening {v} asked to see the ledgers. Tonight, not tomorrow.",
      "Tonight {v} gave {m} until morning to pay back every penny.",
    ],
    quotes: ["I was going to pay it all back. Eventually.", "It was only money. Was it worth dying for? {v} seemed to think so.", "Morning would have ruined me. So morning never came for {v}."],
  },
  {
    short: 'Revenge',
    past: [
      "Long ago, {v} ruined someone {m} loved: a sister, a father, it hardly matters now. {v} had forgotten all about it. {m} never had.",
      "There had been a fire, years ago, and someone had locked a door that should have been left open. {m} had always known whose hand it was.",
      "{v} once sent an innocent person to prison with a few well-chosen lies. That person was {m}'s brother, and he did not come home.",
      "{v} had once taken everything {m}'s family owned in a single afternoon, with a pen and a smile.",
      "{m} took this position for one reason only: to get close to {v}. It had taken years.",
    ],
    spark: [
      "Tonight was the first time in years they were under the same roof. {m} had planned for this.",
      "This evening {v} told the old story as a joke, with no idea who was listening.",
      "When they were introduced tonight, {v} shook {m}'s hand and did not recognise {mo} at all.",
      "Tonight {v} raised a glass to old times, and named the very day it had all happened.",
      "At dinner {v} mentioned leaving in the morning. It was now or never.",
    ],
    quotes: ["{v} didn't even remember. That was the worst part.", "I waited fifteen years for this night.", "This was for everything {v} took from my family."],
  },
  {
    short: 'A broken promise',
    past: [
      "{v} once swore to {m} that a certain secret would die with {vo}. {m} believed it, and built a whole life on it.",
      "Years ago {m} took the blame for something {v} had done, on one condition: that {v} would look after {mp} family. {v} had not kept a single part of the bargain.",
      "{m} and {v} had made a pact as children, sealed in blood the way children do. {m} had kept it ever since.",
      "{v} promised {m} a share of everything, once. A handshake, nothing written down. Between friends, it seemed enough.",
      "{m} had given up a whole future on {v}'s word that it would be worth it.",
    ],
    spark: [
      "That night {v} said {m} should probably hear it first: the secret was going to be told after all.",
      "This evening {m} learned that {v} had already broken it, months ago, and simply never mentioned it.",
      "Tonight {v} laughed and said nobody keeps a promise like that forever.",
      "This evening {v} claimed not to remember any promise at all.",
      "At dinner {v} made the same promise to somebody else.",
    ],
    quotes: ["A promise is a promise. I kept mine.", "{v} broke the only promise that mattered.", "I kept my word for years. {v} couldn't keep it for one night."],
  },
  {
    short: 'A rival claim',
    past: [
      "{m} and {v} had spent years chasing the same position, and only one of them could have it. Quietly, behind closed doors, {v} had already been chosen.",
      "There was one title, one prize and one place at the top. {m} had sacrificed everything for it. {v} barely seemed to want it.",
      "{v} had been promoted over {m} three times, each time for reasons nobody would put in writing.",
      "The {vr} and the {mr} had been rivals for as long as anyone could remember, and only one of them could ever come out on top.",
      "{m} had been told, privately, that the post was as good as {mp}. Then {v} arrived.",
    ],
    spark: [
      "When {v} let the news slip, almost kindly, {m} realised there would be no second chance.",
      "Tonight the announcement was made over dinner. Everybody clapped. {m} clapped too.",
      "This evening {v} offered {m} a job as {vp} assistant, and meant it as a kindness.",
      "Tonight {v} asked {m} to help with the celebrations.",
      "This evening {v} confided that it was all a formality now, and asked {m} for advice.",
    ],
    quotes: ["Only one of us could have it. Now that's me.", "{v} was chosen? Funny how that works out.", "I earned that position. {v} merely inherited it."],
  },
  {
    short: 'A cover-up',
    past: [
      "{m} had done something terrible once and got away with it. {v} had been quietly gathering proof.",
      "There was a body, years ago, that was never found. {m} knew exactly where it was, and lately {v} had been asking the wrong sort of questions.",
      "An accident, everyone had said at the time. {m} had made very sure everyone said that. {v} had never quite believed it.",
      "There was a fire, a long time ago, that was never properly explained. {v} had finally found the person who could explain it.",
      "{m} had once let someone else hang for a crime {m} committed. {v} had just found the letter that proved it.",
    ],
    spark: [
      "That evening {m} found a letter in {v}'s handwriting, addressed to the police and ready to post.",
      "Tonight {v} mentioned, as if in passing, that an old friend from the police would be visiting tomorrow.",
      "This afternoon {m} found {v} going through {mp} things, holding something that should have been destroyed long ago.",
      "Tonight {v} told {m}, quite calmly, that there would be no more secrets after tomorrow.",
      "At dinner {v} asked {m} a question that only the killer could answer, and waited.",
    ],
    quotes: ["{v} was never going to let it go. So I didn't either.", "One terrible thing deserves another, apparently.", "The truth stays buried. {v} can keep it company."],
  },
  {
    short: 'An affair',
    past: [
      "{m} and {v} had been meeting in secret for almost a year, in borrowed rooms and stolen hours. {m} had risked everything for it.",
      "{v} had been seeing someone {m} was married to, and had not been especially careful about hiding it.",
      "Nobody knew about the letters between {m} and {v}. That was the whole point of them.",
      "The {mr} and the {vr} were not supposed to speak to one another at all, which made the secret meetings all the sweeter, and all the more dangerous.",
      "{m} had left everything for {v}: a home, a name and a perfectly good marriage.",
    ],
    spark: [
      "Tonight {v} ended it, quite casually, between the soup and the fish.",
      "That evening {v} threatened to tell everyone unless {m} made a choice by morning.",
      "This afternoon {m} found a new set of letters, in the same hand, written to somebody else.",
      "Tonight {v} said it had all been a game, and that {m} should have known it.",
      "This evening {v} introduced {m} to a new sweetheart, and asked {m} to be happy for them both.",
    ],
    quotes: ["{v} said it meant nothing. It meant everything to me.", "Some secrets are worth keeping at any price.", "I gave up everything for {v}. {v} gave up nothing for me."],
  },
  {
    short: 'Protecting someone',
    past: [
      "{m} would do anything for {mp} child. Everyone knew that. Nobody imagined what \"anything\" might mean.",
      "{v} had a hold over someone {m} loved, and was squeezing tighter every week.",
      "{m} had spent a lifetime keeping a younger sister safe from the world. {v} was the first threat {m} could not simply stand in front of.",
      "Someone {m} loved had done something foolish, and {v} was the only person who knew.",
      "{m} had promised a dying friend to look after the friend's son. {v} was about to destroy him.",
    ],
    spark: [
      "Tonight {v} said that the truth about {m}'s family would be in every newspaper by the weekend.",
      "This evening {m} found out what {v} had really been doing to the person {m} loved most.",
      "At dinner {v} made a joke about it. Only {m} understood the threat underneath.",
      "Tonight {v} said the police would hear everything in the morning.",
      "This evening {v} asked for a private word, and named a price that {m}'s family could never pay.",
    ],
    quotes: ["I did it for them. I would do it again.", "Nobody threatens my family. Nobody.", "Write down that I did it alone. They knew nothing."],
  },
  {
    short: 'A gambling debt',
    past: [
      "{m} had lost at cards to {v}: badly, publicly and more than once. The debt had grown teeth.",
      "{v} held a stack of signed IOUs in {m}'s handwriting, enough to ruin {mo} several times over.",
      "It started as a friendly game. By the end of the season {m} owed {v} nearly everything {m} had.",
      "{m} had borrowed from {v} to win it back. Then borrowed again. Then stopped counting.",
      "Every week, the {mr} swore it was the last game. Every week, {v} was there to deal.",
    ],
    spark: [
      "Tonight {v} called in every debt at once, with a smile and a deadline of midnight.",
      "This evening {v} began reading the IOUs aloud to the other guests, as after-dinner entertainment.",
      "That night {v} offered to forget the whole thing in exchange for something {m} would never give.",
      "Tonight {v} sold the debt on to people far less patient.",
      "This evening {v} won one last hand, and with it the only thing {m} had left.",
    ],
    quotes: ["The house always wins. Not tonight.", "I settled my debts. All of them.", "{v} wanted paying. I paid in full."],
  },
  {
    short: 'A rejected love',
    past: [
      "{m} had loved {v} for years, quietly and patiently, in all the small ways {v} never noticed.",
      "Once, long ago, {v} had made promises to {m}. {m} had planned an entire life around them.",
      "{m} had written {v} a hundred letters over the years and sent exactly none of them, until last week.",
      "{m} had followed {v} from place to place for years, always near, never quite noticed.",
      "Every kindness {v} ever showed {m} had been taken as a sign. None of them was.",
    ],
    spark: [
      "Tonight {m} finally said so. {v} laughed, and not unkindly, which somehow made it worse.",
      "That evening {v} handed the letter back unopened and said they could still be friends.",
      "This evening {v} announced an engagement to somebody else, and asked {m} to be the first to raise a glass.",
      "Tonight {v} could not even remember {m}'s name.",
      "This evening {v} asked {m}, of all people, for advice on winning somebody else.",
    ],
    quotes: ["If I couldn't have {v}, then nobody could.", "{v} never even saw me. Not once.", "I only ever wanted {v} to look at me."],
  },

  // ------------------------------------------------------------ setting-specific
  {
    short: 'Mutiny',
    themes: ['pirate'],
    past: [
      "Half the crew had already pledged themselves to {m}. The plan was simple: wait for a dark night, take the ship, and set {v} adrift.",
      "{m} had sailed under {v} for three hard years, on short rations and shorter tempers, and had been quietly counting the crew who felt the same.",
      "The articles promised every hand a fair share. {v} had been keeping two sets of books, and {m} had seen both.",
    ],
    spark: [
      "Tonight {v} found the list of names, and {m}'s was at the top.",
      "This evening {v} promised to hang the ringleader from the yardarm at dawn, and looked straight at {m} while saying it.",
      "At supper {v} cut the rum ration again, and the crew looked to {m} to do something about it.",
    ],
    quotes: ["The crew wanted a new captain. I gave them one.", "Fair shares for every hand. That's the code.", "{v} would have hanged me at dawn. I didn't wait for dawn."],
  },
  {
    short: 'A treasure map',
    themes: ['pirate', 'island'],
    past: [
      "There was a map, torn in two, and {m} and {v} each held one half. Neither half was any use alone.",
      "{m} had spent twenty years and every penny chasing one chest of gold. {v} had just found it by accident.",
      "{v} had won the map from {m} in a game of chance that {m} was certain had been rigged.",
    ],
    spark: [
      "Tonight {v} let slip that the other half was no longer needed.",
      "This evening {m} found {v} copying the map by candlelight, with a ship's passage booked for the morning.",
      "At supper {v} boasted of the gold, then looked at {m} and said there was only enough for one.",
    ],
    quotes: ["Half a map is worth nothing. A whole one is worth killing for.", "X marks the spot. So does this.", "That gold has waited two hundred years. It can wait for me."],
  },
  {
    short: 'Smuggling',
    themes: ['pirate', 'island', 'cruise'],
    past: [
      "Every crossing, something extra travelled in the hold that no customs man ever saw. {m} arranged it. {v} had started asking questions.",
      "{m} and {v} had run contraband together for years. Then {v} began talking about going straight.",
      "Nobody ever looked in the {mr}'s crates. That was the whole idea, until {v} did.",
    ],
    spark: [
      "Tonight {v} said the authorities would be waiting at the next port.",
      "This evening {m} found {v} counting the cargo, with a list in {vp} hand and a very thoughtful expression.",
      "At dinner {v} joked that some cargo would sink a person faster than an anchor.",
    ],
    quotes: ["What's in the hold stays in the hold.", "{v} wanted to go straight. Straight down, as it turned out.", "No customs man will ever find it now. Nor {v}."],
  },
  {
    short: 'A forged deed',
    themes: ['western', 'estate', 'village'],
    past: [
      "The deed to the land had {m}'s signature on it, but not {m}'s handwriting. {v} had been comparing the two.",
      "{m} had taken the land by forgery years ago, and built a whole life on it. {v} was the rightful owner's last living relation.",
      "Half the valley had changed hands on a single sheet of paper that {m} had written out personally. {v} had found the original.",
    ],
    spark: [
      "Tonight {v} said a lawyer from the city would arrive by Friday.",
      "This evening {v} held the two signatures up side by side, and smiled.",
      "At dinner {v} asked, quite innocently, who had witnessed the signing of the deed.",
    ],
    quotes: ["That land is mine. I wrote it so.", "A signature is only ink. {v} was only flesh.", "Paper burns. So do secrets."],
  },
  {
    short: 'A gold strike',
    themes: ['western'],
    past: [
      "{v} had struck gold on a claim that {m} had been working, and abandoned, only a month before.",
      "{m} and {v} had staked the claim together and sworn to share whatever came out of it. Then the gold came out.",
      "There was a seam of gold under the old creek, and only two people knew about it: {m} and {v}.",
    ],
    spark: [
      "Tonight {v} filed the claim in {vp} name alone.",
      "This evening {v} came back from the assay office, grinning, and would not say what the assayer had said.",
      "At supper {v} bought drinks for the whole town, and none for {m}.",
    ],
    quotes: ["That gold had my name on it.", "Partners share. {v} forgot.", "There's enough gold in that creek for one. Now there's one."],
  },
  {
    short: 'A cursed tomb',
    themes: ['egypt'],
    past: [
      "Everyone said the tomb was cursed. {m} knew better: the only curse was what {v} had found inside, and what it proved.",
      "{m} had robbed the tomb years ago and sold its treasures quietly abroad. {v} had just recognised one of them.",
      "{v} meant to open the sealed chamber at dawn. {m} knew exactly what was missing from it.",
    ],
    spark: [
      "Tonight {v} announced that the inventory would be checked against the old records in the morning.",
      "This evening {v} came back from the tomb pale and silent, and would only speak to {m}.",
      "At dinner {v} laughed at the curse and said that only thieves need fear the dead.",
    ],
    quotes: ["Let them blame the curse. Everybody else does.", "The dead keep their secrets. So do I.", "{v} wanted to open the chamber. Now {v} can join it."],
  },
  {
    short: 'Stolen relics',
    themes: ['egypt', 'roman', 'castle'],
    past: [
      "One by one, the old treasures had been replaced with copies. {m} had made the copies. {v} had begun to notice.",
      "The sacred relic was worth a kingdom. {m} had already sold it once, to a buyer who did not like to be disappointed.",
      "{v} was keeper of the treasury. {m} had been emptying it, slowly, for years.",
    ],
    spark: [
      "Tonight {v} held the relic up to the light and frowned.",
      "This evening {v} sent for an expert to value the collection.",
      "At dinner {v} mentioned that a certain jewel looked a little dull lately.",
    ],
    quotes: ["The copy was perfect. {v} was too clever by half.", "Old treasures, old secrets. Both stay buried.", "Who would miss one little relic? {v}, apparently."],
  },
  {
    short: 'A crown',
    themes: ['castle', 'roman', 'egypt'],
    past: [
      "Only one life stood between {m} and the throne, and it was {v}'s.",
      "{m} had served the crown loyally for twenty years, and had been promised a great deal in return. {v} had other plans for the succession.",
      "{v} had been chosen as heir by a dying ruler with a weak hand and a weaker mind. {m} intended to correct the mistake.",
    ],
    spark: [
      "Tonight the succession was announced, and {m}'s name was not on it.",
      "This evening {v} spoke of reforms that would strip {m} of everything.",
      "At the feast {v} was toasted as the future ruler. {m} raised a glass with everyone else.",
    ],
    quotes: ["The crown fits better on my head.", "Long live the new ruler. That's me.", "Thrones are not inherited. They are taken."],
  },
  {
    short: 'A séance',
    themes: ['haunted', 'victorian'],
    past: [
      "{m} had faked the spirits for years, rapping on tables and whispering through the walls. {v} had seen how it was done.",
      "At the last séance a voice from beyond had named a murderer. {m} had been the one doing the voice, and {v} had started to ask why.",
      "{v} had paid {m} a great deal to speak to the dead. Now {v} wanted the money back, and an explanation.",
    ],
    spark: [
      "Tonight, during the séance, {v} lit a lamp at exactly the wrong moment.",
      "This evening {v} promised to expose the whole thing in the newspapers.",
      "At dinner {v} asked the spirits a question that only {m} could answer.",
    ],
    quotes: ["The spirits told me to do it. Ask them.", "{v} wanted to talk to the dead. Now {v} can.", "Every séance needs a ghost."],
  },
  {
    short: 'A staged haunting',
    themes: ['haunted'],
    past: [
      "The house was meant to be worthless: haunted, cursed and impossible to sell. {m} had made very sure of that, until {v} decided to stay.",
      "Every creak, every cold draught and every face at the window had been {m}'s work. {v} had found the hidden passages.",
      "{m} needed the house empty, for reasons buried in the cellar. {v} was not frightened of ghosts.",
    ],
    spark: [
      "Tonight {v} laughed at the ghost and announced plans to stay for good.",
      "This evening {v} found the speaking tube behind the panelling.",
      "At supper {v} announced plans to have the cellar dug out.",
    ],
    quotes: ["Now the house really is haunted.", "{v} wasn't afraid of ghosts. {v} should have been afraid of me.", "Every old house needs a ghost. Now it has one."],
  },
  {
    short: 'A rigged game',
    themes: ['casino'],
    past: [
      "The tables had been rigged for years, and {m} took a slice of every rigged hand. {v} had worked out how.",
      "{m} had been marking cards since before {v} learned to shuffle. {v} had learned fast.",
      "Every night the house quietly won a little more than it should. {m} knew why. {v} had started counting.",
    ],
    spark: [
      "Tonight {v} turned over a card at exactly the wrong moment.",
      "This evening {v} said the gaming inspectors would be in by morning.",
      "At the high-stakes table {v} won six hands in a row, and smiled at {m} the whole time.",
    ],
    quotes: ["The house always wins. I made sure of it.", "{v} wanted to call my bluff. Wrong game.", "Everyone cheats. {v} just got caught noticing."],
  },
  {
    short: 'A loan shark',
    themes: ['casino', 'hotel'],
    past: [
      "{v} lent money to desperate people at terrible rates, and {m} had been desperate for a very long time.",
      "{m} had borrowed from {v} to cover one bad night, and three years later still owed more than at the start.",
      "{v} kept a little book of names and debts. {m}'s name took up a whole page.",
    ],
    spark: [
      "Tonight {v} sent word that the interest had doubled.",
      "This evening {v} mentioned that some of {vp} associates would be visiting {m}'s family.",
      "Tonight {v} tore a page from the little book and handed it to {m}. It was a final bill.",
    ],
    quotes: ["I paid off my debt. In full.", "{v} lent me money. I gave {vo} what was owed.", "The little book is in the fire now."],
  },
  {
    short: 'Sabotage',
    themes: ['space', 'arctic'],
    past: [
      "The accident that killed two crew members last winter was no accident. {m} had caused it. {v} had been reviewing the logs.",
      "{m} was being paid by a rival outfit to make sure the mission failed. {v} had begun to wonder why everything kept breaking.",
      "Every fault in the systems had been {m}'s doing, small and deniable. {v} had finally spotted the pattern.",
    ],
    spark: [
      "Tonight {v} said the full logs would be sent home with the next transmission.",
      "This evening {v} found a tool exactly where it should not have been.",
      "At the evening briefing {v} said there was a saboteur aboard, and looked at no one in particular.",
    ],
    quotes: ["Accidents happen. Especially out here.", "{v} read the logs. Now nobody will.", "The mission was always going to fail. I made sure of it."],
  },
  {
    short: 'Stolen research',
    themes: ['arctic', 'space'],
    past: [
      "Two years of data, and every finding in it was {v}'s. {m} had already published half of it under {mp} own name.",
      "{m} had been selling the station's research to anyone who would pay. {v} had found the transmissions.",
      "The discovery would make someone famous. {m} had decided it would be {mo}.",
    ],
    spark: [
      "Tonight {v} said the findings would be sent home under {vp} own name.",
      "This evening {v} caught {m} copying the data at an hour when everyone should have been asleep.",
      "At the evening meal {v} said a full audit of the data was coming.",
    ],
    quotes: ["Science needs a name on it. Now it's mine.", "{v} did the work. I'll take the credit. Fair's fair.", "Out here, nobody hears you change the records."],
  },
  {
    short: 'The last supplies',
    themes: ['arctic', 'island'],
    past: [
      "The relief ship was weeks late, and the stores were running low. {m} had done the sums, and the sums did not include {v}.",
      "{v} had been taking more than a fair share of the rations, and {m} was the only one who had noticed.",
      "{m} had hidden a private store of food and fuel. {v} had found it.",
    ],
    spark: [
      "Tonight {v} announced that rations would be cut again, except for {vo}self.",
      "This evening {v} threatened to tell the others about {m}'s hidden store.",
      "At supper {v} took the last of the coffee, and smiled at {m} while drinking it.",
    ],
    quotes: ["One less mouth to feed.", "Out here you look after yourself. I did.", "{v} took more than a fair share. I took the rest."],
  },
  {
    short: 'Stolen jewels',
    themes: ['victorian', 'cruise', 'hotel', 'estate'],
    past: [
      "The famous necklace in the safe was paste. {m} had swapped it months ago. {v} had just had it valued.",
      "{m} was a jewel thief with a very respectable face. {v} had seen that face once before, at a robbery in another city.",
      "{v} owned the finest diamonds anyone had ever seen, and wore them carelessly. {m} had wanted them from the first night.",
    ],
    spark: [
      "Tonight {v} announced the jewels would be valued in the morning.",
      "This evening {v} found an empty velvet box, and looked straight at {m}.",
      "At dinner {v} wore the diamonds, and remarked that they felt oddly light.",
    ],
    quotes: ["Diamonds are forever. {v} wasn't.", "Paste or real, who can tell? {v} could.", "Every jewel has a price. That was {v}'s."],
  },
  {
    short: 'Insurance',
    themes: ['hotel', 'cruise', 'estate'],
    past: [
      "{m} had insured {v}'s life for an enormous sum, quietly, and with a very good lawyer.",
      "The business was failing, the debts were mounting, and the only thing of value left was a policy with {v}'s name on it.",
      "{m} had already arranged one convenient accident. {v} had begun to look at the paperwork.",
    ],
    spark: [
      "Tonight {v} talked about cancelling the policy.",
      "This evening {v} asked {m}, quite pointedly, who the beneficiary was.",
      "At dinner {v} mentioned a visit from an insurance investigator.",
    ],
    quotes: ["The policy pays out double for accidents. This was no accident, but they needn't know.", "{v} was worth more dead. That's just arithmetic.", "Read the small print. I did."],
  },
  {
    short: 'A village scandal',
    themes: ['village', 'estate'],
    past: [
      "In a village this small, everybody knows everybody's business, except {m}'s. {v} was about to change that.",
      "{v} kept a notebook of every scandal in the parish, and {m}'s secret had a page of its own.",
      "{m} had been the most respected person in the village for thirty years. {v} had found out how that respect was earned.",
    ],
    spark: [
      "Tonight {v} said it would all come out at the parish meeting.",
      "This evening {v} told the vicar's wife, and promised to tell the rest by Sunday.",
      "At supper {v} hinted at it, loudly, to a full table.",
    ],
    quotes: ["What happens in the village stays in the village.", "{v} loved a bit of gossip. Now {v} is the gossip.", "Thirty years of respect. {v} wasn't taking it away."],
  },
  {
    short: 'A rigged race',
    themes: ['roman'],
    past: [
      "The chariot races were fixed, and {m} took a share of every fixed race. {v} had bet heavily on an honest one.",
      "{m} had bribed half the charioteers in the city. {v} had found the ledger.",
      "{v} owned the fastest team in the city, and refused, three times, to let it lose.",
    ],
    spark: [
      "Tonight {v} promised to tell the magistrates everything.",
      "This evening {v} won a fortune on a race that should have been lost.",
      "At the banquet {v} raised a cup to honest racing, and looked at {m}.",
    ],
    quotes: ["The race was fixed. So was {v}.", "Every chariot falls eventually.", "{v} backed the wrong team."],
  },
  {
    short: 'A Senate vote',
    themes: ['roman'],
    past: [
      "One vote in the Senate would decide everything, and {v}'s was the vote that could not be bought.",
      "{m} had promised powerful friends that the law would pass. {v} had promised to speak against it.",
      "{v} had evidence of bribery that would finish {m}'s career, and possibly {mp} life.",
    ],
    spark: [
      "Tonight {v} announced how the vote would go, and it was not {m}'s way.",
      "This evening {v} refused {m}'s gift, and then refused a larger one.",
      "At the banquet {v} made a speech about honest government, and the whole room turned to look at {m}.",
    ],
    quotes: ["The Senate will vote my way now.", "Everyone has a price. {v}'s was too high.", "Politics is a blood sport. Ask {v}."],
  },
];

/** Opening line that sets the scene, by setting. */
export const ATMOSPHERE: Record<string, string[]> = {
  victorian: ["Fog had pressed against the windows all evening, thick and yellow.", "The gas lamps were turned low and the clocks had all just struck eleven.", "Rain drummed on the conservatory roof long after the last guest had gone up."],
  castle: ["Wind howled through the arrow slits, and the torches in the great hall guttered.", "The drawbridge had been raised at sundown, and nobody had left the walls since.", "A storm rolled in over the battlements just as the feast was ending."],
  pirate: ["The ship rolled under a starless sky, and the lanterns swung on their hooks.", "A squall had blown up at sunset, and every timber groaned.", "The ship lay becalmed under a fat yellow moon, and the whole crew was restless."],
  egypt: ["The desert night was cold and very still, and the stars burned overhead.", "A sandstorm had battered the palace walls since dusk.", "Incense hung heavy in the air, and the torches threw long shadows over the painted walls."],
  western: ["A hot wind blew dust down the main street, and somewhere a shutter banged.", "The saloon piano had stopped hours ago, and the town had gone quiet.", "Thunder grumbled over the mesa, but the rain never came."],
  cruise: ["The ship ploughed on through a black sea, its decks lit like a birthday cake.", "Somewhere below, the band was still playing, though most of the passengers had gone to bed.", "A heavy swell had sent half the passengers to their cabins early."],
  haunted: ["Every clock in the house had stopped at the same minute, an hour before.", "The wind moaned in the chimneys, and somewhere upstairs a door kept closing by itself.", "Candles guttered in a draught that came from nowhere."],
  estate: ["The last of the guests' motorcars had crunched away down the drive.", "An owl called from the shrubbery, and the house settled into the dark.", "It had been a long, hot day, and the night brought no relief."],
  hotel: ["The lobby clock showed a quarter past eleven, and the night porter was yawning.", "Rain streaked the tall windows, and the lift whirred up and down, empty.", "The ballroom was dark, but the bar was still doing a quiet trade."],
  casino: ["The roulette wheels kept spinning long after midnight, and nobody looked at the clock.", "Cigar smoke hung under the chandeliers, and the dice kept rattling.", "A big winner had been celebrating all evening, loudly."],
  village: ["The church bell had just rung eleven, and the lane outside was empty.", "A thick mist had come up from the river, swallowing the green.", "The pub had closed, and the last lights in the cottages were going out."],
  arctic: ["Outside, the wind screamed across the ice at forty below.", "The aurora rippled green overhead, and the generators droned.", "The last supply flight had been grounded by the storm, and the station was cut off."],
  island: ["The tide was coming in, and the palms rattled in a warm wind.", "Thunder rolled out over the lagoon, and the generator flickered.", "The last boat to the mainland had left hours before."],
  roman: ["The banquet had run late, and the slaves were clearing the last of the dishes.", "The fountains in the courtyard splashed on, though the lamps were burning low.", "Thunder rolled over the hills, and the household gods watched from their shrine."],
  space: ["The station slid into the planet's shadow, and the corridors dimmed to night lighting.", "The air scrubbers hummed, and the stars wheeled slowly past the viewports.", "A solar storm had knocked out communications with Earth for the night."],
};

/** How the killer got the victim alone. */
export const APPROACHES = [
  "{m} waited until {v} was alone in the {room}, made sure nobody else was about, then slipped in after {vo}.",
  "{m} found {v} alone in the {room} a little after eleven, and checked twice that nobody was coming.",
  "{m} asked {v} to meet in the {room}, somewhere they could talk without being overheard. {v} came alone, exactly as asked.",
  "While the others were busy elsewhere, {m} followed {v} into the {room} without a sound.",
  "{v} had gone to the {room} to be alone for a while. {m} gave it ten minutes, then followed.",
  "{m} was already waiting in the {room} when {v} arrived, standing very still in the shadows.",
  "Long after everyone else had gone quiet, {m} heard {v} moving about in the {room}, and went to see.",
  "{m} invented an excuse to fetch something from the {room}, knowing exactly who would be there.",
  "{m} left a note asking {v} to come to the {room} alone. {v} did.",
  "{m} offered to walk {v} as far as the {room}, and made polite conversation all the way.",
  "{v} went to the {room} looking for something that had gone missing. {m} knew, because {m} had taken it.",
  "{m} stayed behind when the others moved on, and caught up with {v} in the {room}.",
];

/** What the killer did straight afterwards. */
export const AFTERMATH = [
  "{m} rinsed {mp} hands, straightened {mp} collar and went back to the others as if nothing had happened.",
  "Afterwards {m} stood quite still, listening, then walked away without looking back.",
  "{m} was back among the others within minutes, and even laughed at somebody's joke.",
  "Then {m} carefully put everything back exactly where it had been, all except one thing.",
  "{m} checked {mp} sleeves for stains twice before rejoining the others.",
  "Then {m} went to bed and slept, by all accounts, rather well.",
  "{m} spent the rest of the night being unusually helpful to everyone.",
  "Afterwards {m} was the first to suggest that everyone stay together until morning.",
  "{m} even joined the search later, and was the first to suggest looking somewhere else.",
];

/** Something a witness noticed. Never says where the witness was. */
export const WITNESS = [
  "{w}, the {wr}, would later remember hearing a raised voice around eleven, and then nothing at all.",
  "Much later {w} recalled that {m} had seemed oddly calm all evening, almost cheerful.",
  "{w} noticed that {m} had changed clothes before breakfast, but thought nothing of it at the time.",
  "It was {w}, the {wr}, who first realised {v} was missing, when {v} never appeared at breakfast.",
  "{w} mentioned afterwards that {v} had looked frightened at dinner, and kept glancing at {m}.",
  "{w}, the {wr}, had heard {v} and {m} arguing earlier that week, but had promised to say nothing.",
  "{w} said later that {m} had asked, twice, what time everyone would be turning in.",
];

/** Someone who looked guilty at first. Never says where they were, only that it wasn't with the victim. */
export const HERRINGS = [
  "For a while suspicion fell on {h}, the {hr}, who had argued with {v} at dinner. But the evidence put {h} somewhere else entirely.",
  "{h} had every reason to want {v} dead, and everybody knew it, which is exactly why {m} thought nobody would look any further.",
  "At first all eyes were on {h}, who had been heard quarrelling with {v} that very morning. {h} was guilty of many things, but not this.",
  "Someone had planted something of {v}'s among {h}'s belongings. It was a clumsy trick, and it fooled nobody for long.",
  "{h}, the {hr}, had a temper and a grudge, and for an hour or two looked very guilty indeed.",
  "Everyone assumed it was {h}. {m} had been counting on that.",
];

/** What gave the killer away. */
export const SLIPS = [
  "In the end it was simple. Everyone else could account for where they stood, and once they were all in place, {m} was the only person left who could have been alone with {v}.",
  "The alibi was good, but it depended on nobody checking where everyone else had been. Put the others in their places and there was only one square left for {m}: right beside the victim.",
  "{m} had been careful about the weapon. Not so careful about where {mp} own feet were, and the statements put {mo} alone with {v} and nobody else.",
  "It was the timing that did it. Every other suspect was somewhere else, and the evidence could vouch for each of them. Nothing could vouch for {m}.",
  "{m} had a story ready, and told it well. But a story has to put you somewhere, and every other place was already taken.",
  "The evidence never pointed at {m} directly. It pointed at everyone else, one by one, until {m} was the only person left with {v}.",
  "{m} almost got away with it. Almost. But once the others were placed, the {room} held {v} and {m} and nobody else.",
  "Nobody saw {m} do it. Nobody needed to. When all the evidence was laid out, only one person could have been with {v} at the end, and it was {m}.",
];

// adult motives (stories-dark.ts) join the general pool
MOTIVES.push(...DARK_MOTIVES);
