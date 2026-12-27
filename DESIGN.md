# Mood Scanner design system

This file is the source of truth for how Mood Scanner looks and moves. It is
written the way a Figma library is set up: named tokens first, then the
components built only from those tokens. The tokens live in code in
`src/design/tokens.css` (colours, type, space, radius, shadow, motion) and
`src/design/motion.js` (spring and timing presets for Motion). Change a value
here and in those two files together; components never hard-code a colour or
a duration.

## Direction: "Royal darbar"

A night court in emerald and gold. The ground is deep emerald with a faint
jaali (lattice) pattern, the photo is an ivory print edged in gold leaf, and
the fun comes from jewel accents and stickers that pop in with real physics.
One thing is loud, the print. Everything else is quiet and precise.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `--night` | `#0C2420` | Page ground |
| `--velvet` | `#12332D` | Raised surfaces: panel, tray, inputs |
| `--jade` | `#1E4D43` | Hairlines, hover fills, inactive chips |
| `--gold` | `#D9B45B` | Primary buttons, focus ring, selection, key lines |
| `--gold-deep` | `#A8822F` | Pressed gold, gold leaf rules on ivory |
| `--gold-light` | `#F1DC9C` | Sheen highlight, gold text on dark |
| `--ivory` | `#F6F0E2` | Print paper, main text on dark |
| `--mist` | `#A9BDB5` | Secondary text on dark |
| `--ruby` | `#E2445C` | Fun accent: remove, the live dot, one highlight per screen |
| `--sapphire` | `#4C7BE0` | Jewel label colour for stickers only |
| `--ink` | `#0E1F1B` | Text on ivory and on gold |

Text contrast: ivory on night 14.3:1, mist on night 8.3:1, gold on night 8.2:1,
ink on gold 8.6:1. Gold-deep on ivory is 3.1:1, so use it on the print only
for large text and rules, never for small text.

## Type

- Display: **Fraunces** (variable, `opsz` 9–144, `SOFT` 0–100). Headlines and
  the mood written on the print. Soft axis at 50 keeps it friendly, not stiff.
- Interface: **Plus Jakarta Sans** 400 / 600 / 700. Everything else.
- Scale (1.25, from 16px): 13, 15, 16, 20, 25, 31, 39, 49, 61.
- Headline line-height 1.02, tracking −0.02em. Body line-height 1.55.
- Sentence case everywhere. No all-caps labels.

## Glass

Panels float over the page as frosted glass: a see-through emerald fill, a
20px blur, a faint gold edge and a thin white highlight along the top. Behind
the glass, three soft lights (gold, ruby, sapphire) drift slowly, so the
blur always has something moving under it.

| Token | Value | Use |
| --- | --- | --- |
| `--glass-fill` | `rgba(18, 51, 45, .42)` | Tray, meme cards, bubble, ghost buttons |
| `--glass-fill-strong` | `rgba(18, 51, 45, .62)` | Messages, where text must stay readable |
| `--glass-edge` | `rgba(241, 220, 156, .22)` | 1px border |
| `--glass-shine` | `rgba(255, 255, 255, .12)` | Inset top highlight |
| `--glass-blur` | `blur(20px) saturate(150%)` | `backdrop-filter` |

The print is never glass. It is the one solid object on the page.

## Space, radius, elevation

- Space (4pt grid): 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Radius: `--r-print` 3px (photo paper is nearly square-cornered),
  `--r-sm` 10px (tray tiles, inputs), `--r-md` 18px (panel), `--r-pill` 999px
  (buttons, chips).
- Shadow: `--shadow-print` (three warm layers, the print sits on velvet),
  `--shadow-lift` (a sticker being dragged), `--glow-gold` (focused or chosen).

## Motion

Motion is how the app feels expensive. Every animation answers something the
person did, except the one page-load sequence.

| Token | Value | Use |
| --- | --- | --- |
| `--dur-quick` | 160ms | Hover, press |
| `--dur-base` | 280ms | Tabs, chips, fades |
| `--dur-slow` | 520ms | Phase changes on the print |
| `--dur-sheen` | 1400ms | Gold sheen across the print |
| `--ease-out` | `cubic-bezier(.16, 1, .3, 1)` | Entrances |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | Sweeps |
| `spring.snappy` | stiffness 520, damping 34 | Chips, tabs, buttons |
| `spring.soft` | stiffness 220, damping 26 | Print entrance, tilt |
| `spring.pop` | stiffness 420, damping 17 | Stickers landing |

Choreography:

1. **Arrive.** The lattice fades in, the brand slides in, the print rises
   with `spring.soft` and settles from a slight tilt, then one gold sheen
   crosses it.
2. **Tilt.** Before a photo exists, the print follows the pointer by up to
   6 degrees, like a card held in the hand. It stops once you edit, so
   dragging stickers stays exact.
3. **Shutter.** Taking a photo flashes the print white for 160ms and presses
   it to 98% scale, then the photo develops in from a soft blur.
4. **Scan.** A gold beam sweeps the photo, corner brackets breathe and a dot
   grid lights up in a wave while Gemini reads the face.
5. **Reveal.** The mood is written on the print word by word, the intensity
   meter fills bar by bar and the number counts up.
6. **Stickers.** New stickers pop in with `spring.pop` from a small, turned
   start. Picking one up lifts it (scale 1.06, `--shadow-lift`); letting go
   settles it.
7. **Tray.** Chips and tabs share one sliding gold highlight (a shared
   layout element), and tiles stagger in at 25ms each.
8. **Memes.** Meme cards flip up into place one after another, the match
   bars fill, and the best match gets a gold ribbon that pops on.
9. **Buddy.** The stick figure acts out each step: waves at the start,
   frames the shot while the camera is on, peers through a magnifier during
   the scan, then acts out the mood (jumps for happy, slumps for sad, stomps
   for angry, throws its arms up for surprised, shrugs for neutral, shivers
   for fearful, leans away for disgusted). The aurora lights drift on a
   22 to 28 second loop.

Reduced motion: with the system setting on, transforms, the tilt, the sweep,
the stagger, the buddy's loops and the drifting lights are off. Fades stay,
so changes are still visible.

## Components

- **Button.** `primary` is gold with ink text and a sheen on hover; `ghost`
  is a gold hairline on velvet. Height 48px, pill radius, 600 weight.
- **Chip.** Pill, jade fill, ivory text. The chosen chip sits on the shared
  gold highlight.
- **Tabs.** Text tabs with a gold underline that slides between them.
- **Print.** Ivory paper, `--r-print`, 18px margins, gold leaf hairline 8px
  inside the edge, caption strip below the photo in Fraunces.
- **Sticker.** Image on the photo, dashed gold outline when chosen, gold
  handle at the lower right to resize and turn, ruby button at the upper left
  to remove.
- **Tray tile.** Velvet tile, 10px radius, lifts 2px on hover.
- **Meter.** Ten gold bars on jade.
- **Mood buddy.** A gold-line stick figure, 104 by 140, with a glass speech
  bubble beside it. Original drawing; poses are listed under Motion.
- **Meme card.** Glass card: the meme from GIPHY, its name, its caption, a
  match bar with the percentage, "Put on photo" and "Add caption".

## Stickers and meme matching

- **Closest memes:** Gemini scores 20 expression and gesture cues from the
  photo (shocked, smug, side-eye, unimpressed, pointing, ok gesture, fist
  bite, hand over mouth and so on), never who the person looks like.
  `src/memes.js` lists famous reaction memes, each described by the same
  cues, a caption and a GIPHY search phrase. The match is a weighted average
  of the cues each meme shows; the top four are shown with their score.

- **For this mood:** captions and emoji made in code (SVG), so they look the
  same in the download. No outside images.
- **Reactions:** live from GIPHY's sticker API: trending, search, and quick
  picks (For your mood, Reactions, Bollywood, Friends, Superheroes, Weird
  faces, Flork). GIPHY carries official uploads from studios and creators under its
  own terms. Results show in GIPHY's order, load from GIPHY's own links, and
  the tray shows "Powered by GIPHY". Images of real people, TV shows or film
  characters are never copied into this repo.
