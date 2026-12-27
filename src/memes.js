// "Closest meme" templates. Each famous reaction meme is described by the
// expression and gesture it shows (weights 0-1 over the keys Gemini scores in
// server/analyzeMood.js), a caption, and the phrase used to find it on GIPHY.
//
// Matching is on expression only: a big open-mouthed shock matches "shocked"
// memes whoever is in the photo. Nothing here compares faces or says who the
// person looks like. The meme images are never stored in this repo; they load
// live from GIPHY, where studios and creators publish them.

export const MEMES = [
  { id: "shocked-cat", name: "Shocked cat", caption: "Excuse me??", giphy: "shocked cat", w: { shocked: 1, eyebrow_raise: 0.4 } },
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
  { id: "flork-peace", name: "Flork peace sign", caption: "All good here", giphy: "flork peace", w: { happy: 0.7, smug: 0.4, ok_gesture: 0.5 } },
  { id: "flork-shocked", name: "Flork shocked", caption: "I'm sorry, WHAT", giphy: "flork shocked", w: { shocked: 1, hand_over_mouth: 0.3 } },
  { id: "flork-crying", name: "Flork crying", caption: "Emotionally not available", giphy: "flork crying", w: { crying: 1, sad: 0.7 } },
  { id: "flork-laughing", name: "Flork laughing", caption: "Dead. Deceased.", giphy: "flork laughing", w: { laughing: 1, happy: 0.5 } },
  { id: "flork-side-eye", name: "Flork side-eye", caption: "I saw that", giphy: "flork side eye", w: { side_eye: 1, unimpressed: 0.5 } },
  { id: "flork-angry", name: "Flork angry", caption: "Choosing violence today", giphy: "flork angry", w: { angry: 1, unimpressed: 0.3 } },
  { id: "sad-pablo", name: "Sad Pablo waiting", caption: "Still waiting", giphy: "sad pablo escobar", w: { sad: 1, unimpressed: 0.4 } },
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

export function matchMemes(moodData, count = 6) {
  const scores = expressionScores(moodData);
  return MEMES.map((m) => ({ ...m, score: matchScore(m, scores) }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, count);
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
