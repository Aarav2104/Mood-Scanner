# Mood Scanner design system

This file is the source of truth for how Mood Scanner looks and moves. It is
written the way a Figma library is set up: named tokens first, then the
components built only from those tokens. The tokens live in code in
`src/design/tokens.css` (colours, type, space, radius, shadow, motion) and
`src/design/motion.js` (spring and timing presets for Motion). Change a value
here and in those two files together; components never hard-code a colour or
a duration.

## Direction: "Sticker book"

A white page you stick memes on. Thick black outlines, hard offset shadows
like stickers lifted off the paper, bright flat colours, chunky type, and a
strip of meme captions scrolling across the top. Soft colour blobs drift
behind frosted white panels so the page never sits still. The photo print is
the loudest thing; everything else is crisp and tidy.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `--paper` | `#FFFFFF` | Page ground, print, cards |
| `--paper-2` | `#F4F6FF` | Empty photo area, quiet tiles |
| `--ink` | `#000000` | Text, outlines, hard shadows |
| `--ink-soft` | `#3D3D3D` | Secondary text |
| `--tomato` | `#FF5A36` | Primary buttons, best-match ribbon, remove |
| `--sun` | `#FFD23F` | Marker stripe under the mood, handles, shutter, chip highlight |
| `--blue` | `#3A5BFF` | Focus ring, selection outline, tab underline, match bars |
| `--pink` | `#FF8AD8` | Blob, errors, sticker label colour |
| `--mint` | `#5EE6B0` | Blob, sticker label colour |

Text contrast: ink on paper 21:1, ink-soft on paper 10.9:1, ink on tomato
6.8:1, ink on sun 14.5:1, white on blue 5.1:1.

## Type

- Display: **Dela Gothic One**. Headlines, the mood on the print, tabs, card
  titles, numbers.
- Interface: **Figtree** 400 to 800. Everything else.
- Scale (1.25, from 16px): 13, 15, 16, 20, 25, 31, 39, 49, 61.
- Headline line-height 1.02. Body line-height 1.55. Sentence case.

## Frost

Panels (steps, mood reading, sticker tray) are frosted white: 72% white,
16px blur, 3px black outline and a hard shadow. The yellow, pink and mint
blobs drifting behind show through softly. Meme cards and the print are
solid white so the memes read clearly.

| Token | Value |
| --- | --- |
| `--frost` | `rgba(255, 255, 255, .72)` |
| `--frost-blur` | `blur(16px) saturate(160%)` |

## Space, radius, elevation

- Space (4pt grid): 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Lines: `--line` 3px black, `--line-thin` 2px black.
- Radius: `--r-print` 6px, `--r-sm` 12px, `--r-md` 22px, `--r-pill` 999px.
- Shadow: `--pop-sm` 3px, `--pop` 5px, `--pop-lg` 9px, all solid black and
  offset down-right. Buttons rise on hover (shadow grows) and press flat on
  click (shadow shrinks).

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

1. **Arrive.** The dot grid fades in, the brand slides in, the print rises
   with `spring.soft` and settles from a slight tilt, two corner stickers
   slap onto it, then one sheen crosses it. The meme strip scrolls on a
   38 second loop and pauses on hover.
2. **Tilt.** Before a photo exists, the print follows the pointer by up to
   6 degrees, like a card held in the hand. It stops once you edit, so
   dragging stickers stays exact.
3. **Shutter.** Taking a photo flashes the print white for 160ms and presses
   it to 98% scale, then the photo develops in from a soft blur.
4. **Scan.** A yellow beam sweeps the photo, corner brackets breathe and a
   dot grid lights up in a wave while Gemini reads the face.
5. **Reveal.** The mood is written on the print word by word, the intensity
   meter fills bar by bar and the number counts up.
6. **Stickers.** New stickers pop in with `spring.pop` from a small, turned
   start. Picking one up lifts it (scale 1.06, `--shadow-lift`); letting go
   settles it.
7. **Tray.** Chips and tabs share one sliding highlight (a shared
   layout element), and tiles stagger in at 25ms each.
8. **Memes.** Meme cards flip up into place one after another, the match
   bars fill, and the best match gets a tomato ribbon that pops on.
9. **Buddy.** The stick figure acts out each step: waves at the start,
   frames the shot while the camera is on, peers through a magnifier during
   the scan, then acts out the mood (jumps for happy, slumps for sad, stomps
   for angry, throws its arms up for surprised, shrugs for neutral, shivers
   for fearful, leans away for disgusted). The colour blobs drift on a
   22 to 28 second loop.

Reduced motion: with the system setting on, transforms, the tilt, the sweep,
the stagger, the buddy's loops, the meme strip and the drifting blobs are
off. Fades stay,
so changes are still visible.

## Components

- **Button.** `primary` is tomato with black text; `ghost` is white. Both
  have a 3px black outline, pill radius, 800 weight and `--pop`.
- **Chip.** White pill with a 2px outline. The chosen chip sits on the
  shared yellow highlight.
- **Tabs.** Display-type tabs with a thick blue underline that slides.
- **Print.** White card, 3px outline, `--pop-lg`, the photo inside a 2px
  outline, the mood below in Dela Gothic One on a yellow marker stripe.
- **Meme strip.** A black band tilted 1.2 degrees, scrolling the app's own
  caption and emoji stickers.
- **Sticker.** Image on the photo, dashed blue outline when chosen, yellow
  handle at the lower right to resize and turn, tomato button at the upper
  left to remove.
- **Tray tile.** White tile, 2px outline, `--pop-sm`.
- **Meter.** Ten outlined cells that fill tomato.
- **Mood buddy.** A black-line stick figure with a yellow head, 104 by 140,
  with a white speech bubble. Original drawing; poses are listed under
  Motion.
- **Meme card.** White card with a pastel tint, the meme from GIPHY, its
  name, its caption, a striped blue match bar with the percentage, "Put on
  photo" and "Add caption".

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
