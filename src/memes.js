// "Closest meme" templates. Each famous reaction meme is described by the
// expression and gesture it shows (weights 0-1 over the keys Gemini scores in
// server/analyzeMood.js), a caption, and the phrase used to find it on GIPHY.
//
// Matching is on expression only: a big open-mouthed shock matches "shocked"
// memes whoever is in the photo. Nothing here compares faces or says who the
// person looks like. The meme images are never stored in this repo; they load
// live from GIPHY, where studios and creators publish them.

export const MEMES = [
  { id: "shocked-cat", group: "cat", name: "Shocked cat", caption: "Excuse me??", giphy: "shocked cat", w: { shocked: 1, eyebrow_raise: 0.4 } },
  { id: "mr-bean-squint", name: "Mr. Bean squint", caption: "Hmm, suspicious", giphy: "mr bean squint", w: { squint: 1, side_eye: 0.5, confused: 0.4 } },
  { id: "dicaprio-pointing", name: "DiCaprio pointing", caption: "That's literally me", giphy: "leonardo dicaprio pointing", w: { pointing: 1, excited: 0.6, happy: 0.4 } },
  { id: "bale-smug", name: "Christian Bale smug", caption: "I know something you don't", giphy: "christian bale smug laugh", w: { smug: 1, laughing: 0.4 } },
  { id: "joey-ok", name: "Joey ok face", caption: "How you doin'?", giphy: "joey ok friends", w: { ok_gesture: 1, smug: 0.4, happy: 0.3 } },
  { id: "unimpressed-hips", name: "Unimpressed, hands on hips", caption: "Really? This?", giphy: "unimpressed hands on hips", w: { unimpressed: 1, side_eye: 0.3 } },
  { id: "rock-eyebrow", name: "The Rock eyebrow", caption: "Say that again", giphy: "the rock eyebrow raise", w: { eyebrow_raise: 1, smug: 0.4, side_eye: 0.3 } },
  { id: "dicaprio-fist", name: "DiCaprio fist bite", caption: "Trying to stay calm", giphy: "leonardo dicaprio biting fist", w: { fist_bite: 1, excited: 0.6, nervous: 0.3 } },
  { id: "jethalal-ok", name: "Jethalal ok", caption: "Sab theek hai", giphy: "jethalal", w: { ok_gesture: 0.9, happy: 0.5, nervous: 0.3 } },
  { id: "panda-shocked", name: "Shocked Kung Fu Panda", caption: "Wait, WHAT", giphy: "kung fu panda shocked", w: { shocked: 1, excited: 0.4 } },
  { id: "lego-shocked", name: "Shocked Lego face", caption: "Plot twist", giphy: "lego shocked face", w: { shocked: 0.9, hand_over_mouth: 0.3, nervous: 0.3 } },
  { id: "deadpool-mouth", name: "Deadpool hands over mouth", caption: "I did not just see that", giphy: "deadpool hands over mouth", w: { hand_over_mouth: 1, shocked: 0.6 } },
  { id: "side-eye-chloe", name: "Side-eye Chloe", caption: "Not convinced", giphy: "side eye chloe", w: { side_eye: 1, unimpressed: 0.5, confused: 0.3 } },
  { id: "blinking-guy", name: "Blinking guy", caption: "Did you really just say that", giphy: "blinking white guy", w: { confused: 0.8, eyebrow_raise: 0.5, shocked: 0.3 } },
  { id: "surprised-pikachu", name: "Surprised Pikachu", caption: "Who could have seen this coming", giphy: "surprised pikachu", w: { shocked: 0.9, confused: 0.4 } },
  { id: "math-lady", name: "Confused math lady", caption: "Calculating...", giphy: "confused math lady", w: { confused: 1, thinking: 0.6 } },
  { id: "roll-safe", name: "Roll Safe", caption: "Big brain move", giphy: "roll safe think", w: { thinking: 1, smug: 0.6, pointing: 0.3 } },
  { id: "babu-bhaiya", name: "Babu Bhaiya", caption: "Utha le re baba", giphy: "babu bhaiya hera pheri", w: { angry: 0.8, unimpressed: 0.5, sad: 0.3 } },
  { id: "kermit-tea", name: "Kermit sipping tea", caption: "But that's none of my business", giphy: "kermit sipping tea", w: { smug: 0.8, side_eye: 0.6 } },
  { id: "crying-jordan", name: "Crying Jordan", caption: "It's over", giphy: "crying jordan", w: { crying: 1, sad: 0.8 } },
  { id: "michael-no", name: "Michael Scott no", caption: "No, God, please no", giphy: "michael scott no", w: { shocked: 0.6, crying: 0.5, angry: 0.3 } },
  { id: "sweating-towel", name: "Sweating towel guy", caption: "Totally calm, nothing to see", giphy: "sweating towel guy", w: { nervous: 1, shocked: 0.3 } },
  { id: "disaster-girl", name: "Disaster girl", caption: "I regret nothing", giphy: "disaster girl smile", w: { smug: 0.9, happy: 0.4, side_eye: 0.3 } },
  { id: "laughing-tom", name: "Laughing hard", caption: "I can't breathe", giphy: "laughing hard reaction", w: { laughing: 1, happy: 0.7 } },
  { id: "excited-kid", name: "Excited kid", caption: "Best day ever", giphy: "excited kid reaction", w: { excited: 1, happy: 0.8 } },
  { id: "disgusted", name: "Disgusted reaction", caption: "Ew, absolutely not", giphy: "disgusted face reaction", w: { disgusted: 1, unimpressed: 0.4 } },
  { id: "flork-peace", group: "flork", name: "Flork peace sign", caption: "All good here", giphy: "flork peace", w: { happy: 0.7, smug: 0.4, ok_gesture: 0.5 } },
  { id: "flork-shocked", group: "flork", name: "Flork shocked", caption: "I'm sorry, WHAT", giphy: "flork shocked", w: { shocked: 1, hand_over_mouth: 0.3 } },
  { id: "flork-crying", group: "flork", name: "Flork crying", caption: "Emotionally not available", giphy: "flork crying", w: { crying: 1, sad: 0.7 } },
  { id: "flork-laughing", group: "flork", name: "Flork laughing", caption: "Dead. Deceased.", giphy: "flork laughing", w: { laughing: 1, happy: 0.5 } },
  { id: "flork-side-eye", group: "flork", name: "Flork side-eye", caption: "I saw that", giphy: "flork side eye", w: { side_eye: 1, unimpressed: 0.5 } },
  { id: "flork-angry", group: "flork", name: "Flork angry", caption: "Choosing violence today", giphy: "flork angry", w: { angry: 1, unimpressed: 0.3 } },
  { id: "sad-pablo", name: "Sad Pablo waiting", caption: "Still waiting", giphy: "sad pablo escobar", w: { sad: 1, unimpressed: 0.4 } },

  // Famous animal memes. Each loads as a still sticker from GIPHY.
  { id: "banana-cat", group: "cat", name: "Crying banana cat", caption: "Why is life like this", giphy: "banana cat crying", w: { crying: 1, sad: 0.8 } },
  { id: "huh-cat", group: "cat", name: "Huh cat", caption: "Huh?", giphy: "huh cat", w: { confused: 1, eyebrow_raise: 0.5 } },
  { id: "polite-cat", group: "cat", name: "Polite cat", caption: "Yes, I am being nice", giphy: "polite cat", w: { smug: 0.6, happy: 0.5, nervous: 0.4 } },
  { id: "side-eye-cat", group: "cat", name: "Side-eye cat", caption: "I'm watching you", giphy: "side eye cat", w: { side_eye: 1, unimpressed: 0.4 } },
  { id: "grumpy-cat", group: "cat", name: "Grumpy cat", caption: "No.", giphy: "grumpy cat", w: { unimpressed: 1, angry: 0.6 } },
  { id: "table-cat", group: "cat", name: "Cat at the dinner table", caption: "I don't like vegetables", giphy: "smudge cat table", w: { disgusted: 0.8, unimpressed: 0.6, angry: 0.4 } },
  { id: "crying-cat", group: "cat", name: "Crying cat", caption: "I'm fine. Totally fine.", giphy: "crying cat meme", w: { crying: 0.9, sad: 0.7, nervous: 0.3 } },
  { id: "orange-cat-stare", group: "cat", name: "Orange cat stare", caption: "Explain yourself", giphy: "orange cat stare", w: { unimpressed: 0.8, squint: 0.5, side_eye: 0.4 } },
  { id: "orange-cat-scream", group: "cat", name: "Screaming orange cat", caption: "AAAAAAA", giphy: "orange cat screaming", w: { shocked: 0.8, angry: 0.6, excited: 0.3 } },
  { id: "orange-cat-happy", group: "cat", name: "Happy orange cat", caption: "Life is good", giphy: "happy orange cat", w: { happy: 1, excited: 0.4 } },
  { id: "vibing-cat", group: "cat", name: "Vibing cat", caption: "Just vibing", giphy: "vibing cat", w: { happy: 0.8, excited: 0.6, laughing: 0.3 } },
  { id: "pop-cat", group: "cat", name: "Pop cat", caption: "Pop!", giphy: "pop cat", w: { shocked: 0.7, excited: 0.6, laughing: 0.3 } },
  { id: "thinking-cat", group: "cat", name: "Thinking cat", caption: "Let me think about it", giphy: "thinking cat", w: { thinking: 1, confused: 0.4 } },
  { id: "laughing-cat", group: "cat", name: "Laughing cat", caption: "Hehehe", giphy: "laughing cat meme", w: { laughing: 1, smug: 0.4 } },
  { id: "nervous-cat", group: "cat", name: "Nervous cat", caption: "Uh oh", giphy: "nervous cat", w: { nervous: 1, shocked: 0.3 } },
  { id: "doge", group: "dog", name: "Doge", caption: "Such wow. Very mood.", giphy: "doge shiba", w: { smug: 0.7, happy: 0.6, side_eye: 0.3 } },
  { id: "cheems", group: "dog", name: "Cheems", caption: "I am vewy sad", giphy: "cheems", w: { sad: 0.8, nervous: 0.5 } },
  { id: "husky-scream", group: "dog", name: "Dramatic husky", caption: "I will NOT calm down", giphy: "husky screaming", w: { angry: 0.9, shocked: 0.5 } },
  { id: "husky-side-eye", group: "dog", name: "Side-eye husky", caption: "Did you say walk?", giphy: "husky side eye", w: { side_eye: 0.9, eyebrow_raise: 0.4 } },
  { id: "husky-happy", group: "dog", name: "Happy husky", caption: "Best mood ever", giphy: "happy husky", w: { happy: 0.9, laughing: 0.5, excited: 0.5 } },
  { id: "walter-dog", group: "dog", name: "Walter the dog", caption: "Hello it's me, Walter", giphy: "walter dog", w: { unimpressed: 0.6, shocked: 0.4, eyebrow_raise: 0.4 } },
  { id: "side-eye-dog", group: "dog", name: "Side-eye dog", caption: "I know what you did", giphy: "side eye dog", w: { side_eye: 1, nervous: 0.4 } },
  { id: "excited-dog", group: "dog", name: "Excited dog", caption: "Is it treat time?!", giphy: "excited dog", w: { excited: 1, happy: 0.7 } },
  { id: "sad-dog", group: "dog", name: "Sad puppy eyes", caption: "Please?", giphy: "sad puppy eyes", w: { sad: 1, nervous: 0.3 } },
  { id: "head-tilt-dog", group: "dog", name: "Head-tilt dog", caption: "I don't get it", giphy: "dog head tilt", w: { confused: 1, thinking: 0.4 } },
  { id: "disappointed-dog", group: "dog", name: "Disappointed dog", caption: "I expected better", giphy: "disappointed dog", w: { unimpressed: 0.9, sad: 0.5 } },
  { id: "sad-hamster", group: "animal", name: "Sad hamster", caption: "Tiny violin please", giphy: "sad hamster", w: { sad: 1, crying: 0.4 } },
  { id: "dramatic-chipmunk", group: "animal", name: "Dramatic chipmunk", caption: "Dun dun DUNNN", giphy: "dramatic chipmunk", w: { shocked: 0.9, eyebrow_raise: 0.4 } },
  { id: "monkey-side-eye", group: "animal", name: "Awkward monkey", caption: "Pretend I didn't see that", giphy: "monkey puppet side eye", w: { side_eye: 0.8, nervous: 0.7 } },
  { id: "thinking-monkey", group: "animal", name: "Thinking monkey", caption: "Wait, I have an idea", giphy: "monkey thinking finger", w: { thinking: 0.9, pointing: 0.5 } },
  { id: "capybara", group: "animal", name: "Chill capybara", caption: "Nothing bothers me", giphy: "capybara chill", w: { unimpressed: 0.4, happy: 0.4, thinking: 0.3 } },
  { id: "screaming-goat", group: "animal", name: "Screaming goat", caption: "AAAH!", giphy: "screaming goat", w: { shocked: 0.6, angry: 0.6, excited: 0.4 } },
];

// When Gemini sends no expression scores, start from the overall mood.
const FROM_MOOD = {
  happy: { happy: 8, laughing: 4, excited: 5 },
  sad: { sad: 8, crying: 3 },
  angry: { angry: 8, unimpressed: 4 },
  surprised: { shocked: 8, eyebrow_raise: 4 },
  neutral: { unimpressed: 4, thinking: 3, side_eye: 2 },
  fearful: { nervous: 7, shocked: 5 },
  disgusted: { disgusted: 8, unimpressed: 4 },
};

export function expressionScores(moodData) {
  const e = moodData?.expressions || {};
  const any = Object.values(e).some((v) => Number(v) > 0);
  return any ? e : FROM_MOOD[moodData?.mood] || FROM_MOOD.neutral;
}

// Weighted average of the scores a meme cares about, from 0 to 1.
export function matchScore(meme, scores) {
  let total = 0;
  let weight = 0;
  for (const [key, w] of Object.entries(meme.w)) {
    total += w * (Number(scores[key]) || 0);
    weight += w;
  }
  return weight ? total / (10 * weight) : 0;
}

// A small seeded random number from 0 to 1, so one scan always shows the same
// picks everywhere on the page, and the next scan shows different ones.
function seeded(seed, text) {
  let h = (Number(seed) || 0) ^ 0x9e3779b9;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x5bd1e995);
  h ^= h >>> 15;
  h = Math.imul(h, 0x27d4eb2d);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

// How much a close match can move up or down between scans.
const SHAKE = 0.18;
// At most this many from one family (cats, dogs, Flork) in a list.
const PER_GROUP = 2;

// The closest memes for a photo. With moodData.seed (set once per scan),
// memes that score about the same take turns, so two similar photos don't
// always get the same picks; a clearly better match still wins.
export function matchMemes(moodData, count = 6) {
  const scores = expressionScores(moodData);
  const seed = moodData?.seed;
  const ranked = MEMES.map((m) => {
    const score = matchScore(m, scores);
    const shake = seed == null ? 0 : (seeded(seed, m.id) - 0.5) * SHAKE;
    // The match score is a rough guide, so the shown score moves with the
    // shake and the list order always agrees with it.
    return { ...m, raw: score, score: Math.min(1, Math.max(0, score + shake)) };
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const picked = [];
  const groups = {};
  for (const m of ranked) {
    if (picked.length >= count) break;
    if (m.group && (groups[m.group] || 0) >= PER_GROUP) continue;
    groups[m.group] = (groups[m.group] || 0) + 1;
    picked.push(m);
  }
  return picked;
}

// Which of GIPHY's top results to show for a meme in this scan (0-3).
export function memePick(meme, moodData) {
  const seed = moodData?.seed;
  return seed == null ? 0 : Math.floor(seeded(seed, `${meme.id}:pic`) * 4);
}

// Plain words for each cue, used to explain a match.
export const CUE_LABELS = {
  happy: "a happy face",
  laughing: "laughing",
  sad: "a sad face",
  crying: "crying",
  angry: "an angry face",
  shocked: "wide-eyed shock",
  smug: "a smug grin",
  side_eye: "side-eye",
  unimpressed: "an unimpressed look",
  disgusted: "disgust",
  confused: "confusion",
  nervous: "nerves",
  excited: "excitement",
  squint: "a squint",
  eyebrow_raise: "a raised eyebrow",
  thinking: "a thinking look",
  hand_over_mouth: "a hand over the mouth",
  pointing: "a pointing finger",
  ok_gesture: "an ok sign",
  fist_bite: "a fist bite",
};

// Why a meme matched: the cues that count most for it, strongest first,
// with how strongly the photo shows each one (0-10).
export function matchReasons(meme, moodData, max = 3) {
  const scores = expressionScores(moodData);
  return Object.entries(meme.w)
    .map(([key, w]) => ({ key, label: CUE_LABELS[key] || key, you: Number(scores[key]) || 0, weight: w, part: w * (Number(scores[key]) || 0) }))
    .filter((r) => r.you > 0)
    .sort((a, b) => b.part - a.part)
    .slice(0, max);
}
