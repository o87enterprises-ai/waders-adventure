// Tiered spelling words. Later levels use higher tiers: longer words, more missing letters.
// Tier 1 is the CVC word bank (see storage/wordBank.js).
// Each entry is [picture, story clue]; the "___" is where the word goes.
export const TIER_WORDS = {
  // Tier 2: blends and digraphs (4 letters)
  2: {
    frog: ['🐸', 'A slimy green ___ leaps off the fountain as Wade runs by.'],
    ship: ['🚢', 'The villain escapes the harbor on a rusty ___.'],
    crab: ['🦀', 'A ___ with big claws scuttles sideways across the dock.'],
    drum: ['🥁', 'BOOM! BOOM! A robot bangs a giant ___ to sound the alarm.'],
    flag: ['🚩', 'Wade waves a bright red ___ from the top of the tower.'],
    nest: ['🪺', 'High on the ledge, three baby birds peep inside their ___.'],
    lamp: ['💡', 'The street ___ flickers on as night falls over the city.'],
    milk: ['🥛', 'Every hero drinks a tall cold glass of ___ for strong bones.'],
    fish: ['🐟', 'A silver ___ splashes up from the river below the bridge.'],
    sled: ['🛷', 'Snow covers the rooftops, so Wade zooms downhill on a ___.'],
    swim: ['🏊', 'The bridge is gone! Wade must ___ across the water.'],
    jump: ['🦘', 'Mind the gap! Bend your knees and ___ to the next roof.']
  },
  // Tier 3: vowel teams, silent letters, two syllables (5-6 letters)
  3: {
    night: ['🌙', 'The moon rises and the whole city goes dark. It is ___.'],
    cloud: ['☁️', 'Wade bounces off a fluffy white ___ high in the sky.'],
    train: ['🚆', 'Choo choo! A runaway ___ is racing down the tracks!'],
    smoke: ['💨', 'Thick gray ___ pours from the burning building.'],
    flame: ['🔥', 'A hot orange ___ flickers beside the fire escape.'],
    bridge: ['🌉', 'The only way over the river is across the old ___.'],
    rocket: ['🚀', 'Three, two, one! The ___ blasts off toward the stars.'],
    planet: ['🪐', 'Doom wants to rule every city on the whole ___.'],
    shield: ['🛡️', 'Wade blocks the laser blast with a shiny metal ___.'],
    spider: ['🕷️', 'Eight legs and a silky web: a ___ drops in to help.'],
    window: ['🪟', 'CRASH! A bot flies straight through the glass ___.'],
    castle: ['🏰', 'Doctor Doom hides in a stone ___ with tall towers.']
  },
  // Tier 4: the finale. Spell the whole word (7+ letters).
  4: {
    rooftop: ['🏙️', 'Wade lands softly on the very top of a building: the ___.'],
    villain: ['🦹', 'Doctor Doom is no hero. He is the wicked ___ of this story.'],
    mystery: ['🕵️', 'Who stole the power? Nobody knows. It is a ___!'],
    champion: ['🏆', 'Win the final battle and the city will call you its ___.'],
    lightning: ['⚡', 'A jagged bolt of ___ cracks across the stormy sky.'],
    adventure: ['🗺️', 'Danger, daring and discovery: what an exciting ___!'],
    emergency: ['🚨', 'Sirens wail! Someone needs help right now. It is an ___!'],
    invisible: ['👻', 'The sneaky drone vanishes. You cannot see it, it is ___.'],
    skyscraper: ['🏢', 'Doom Tower is so tall it pokes the clouds. What a ___!'],
    helicopter: ['🚁', 'Whirling blades thump overhead as a ___ shines its light.'],
    laboratory: ['🧪', 'Doom builds his robots inside a secret ___.'],
    electricity: ['🔌', 'Sparks fly! Doom is stealing all the ___ from the city.']
  }
};

// Rhyme families for the sorting missions, by tier.
export const TIER_FAMILIES = {
  2: { ip: ['ship', 'chip', 'drip', 'trip', 'flip', 'skip'], op: ['shop', 'stop', 'drop', 'flop', 'crop', 'chop'] },
  3: { ight: ['night', 'light', 'fight', 'bright', 'flight', 'fright'], ake: ['snake', 'flake', 'brake', 'shake', 'quake', 'awake'] }
};

const VOWELS = ['a', 'e', 'i', 'o', 'u'];
// 'y' can act as a vowel (mystery, emergency).
const isVowel = (c) => VOWELS.includes(c) || c === 'y';

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Which letter positions the player must fill in, in order.
function blankPositions(word, tier) {
  const all = [...word].map((_, i) => i);
  if (tier >= 4) return all;
  const vowels = all.filter((i) => isVowel(word[i]));
  const first = vowels[0];
  if (tier <= 1) return [first];
  if (tier === 2) return [first - 1, first].filter((i) => i >= 0);
  return [...new Set([...vowels, first + 1])].filter((i) => i < word.length).sort((a, b) => a - b).slice(0, 4);
}

// { word, blanks: [positions], tiles: [letters the player can pick] }
export function makePuzzle(word, tier = 1) {
  const blanks = blankPositions(word, tier);
  if (tier <= 1) return { word, blanks, tiles: [...VOWELS] };
  const needed = [...new Set(blanks.map((i) => word[i]))];
  const others = shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter((c) => !needed.includes(c)));
  const tiles = shuffle([...needed, ...others.slice(0, tier >= 4 ? 3 : 4)]);
  return { word, blanks, tiles };
}

// "F R _ G" style display with the first `filled` blanks revealed.
export function maskWord(puzzle, filled = 0, sep = ' ') {
  const hidden = new Set(puzzle.blanks.slice(filled));
  return [...puzzle.word].map((c, i) => (hidden.has(i) ? '_' : c.toUpperCase())).join(sep);
}
