# Mood Scanner design system

This file is the source of truth for how Mood Scanner looks and moves. It is
written the way a Figma library is set up: named tokens first, then the
components built only from those tokens. The tokens live in code in
`src/design/tokens.css` (colours, type, space, radius, shadow, motion) and
`src/design/motion.js` (spring and timing presets for Motion). Change a value
here and in those two files together; components never hard-code a colour or
a duration.

## Direction: "Cut and paste"

An editorial collage on paper, mixed with a tidy card grid. Huge condensed
headlines, a handwritten voice for notes, scribbles that draw themselves in,
torn-paper bands in pink, sky and lime, photos taped down like instant
prints, and rounded cards for the tools. Funky in the details, calm in the
layout: one grid, one type scale, black and paper everywhere else.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `--paper` | `#EFEBE3` | Page ground, with a fine grain |
| `--card` | `#FFFFFF` | Prints, cards, tray |
| `--ink` | `#000000` | Text, lines, primary buttons |
| `--ink-soft` | `#3A3A3A` | Secondary text |
| `--pink` | `#F7A8C4` | Meme strip band, mood card, a step card |
| `--sky` | `#A9C8EC` | Save band, empty photo, a step card |
| `--lime` | `#D8F26A` | Compare band, scribbled circle, highlights, best match |
| `--orange` | `#FF5B1F` | Match badge, download button, the asterisk, remove |
| `--tape` | `rgba(238, 228, 200, .82)` | Tape strips on prints |

Text contrast on each fill: ink on paper 17.7:1, ink-soft on paper 9.6:1,
ink on pink 11.4:1, on sky 12.2:1, on lime 16.8:1, on orange 6.8:1.

## Type

- Display: **Anton**, uppercase. Headlines (up to about 150px in the hero),
  the mood on the print, card titles, tabs, numbers.
- Hand: **Caveat** 700. Notes, the mood reading, reasons, ribbons. Never for
  anything you have to act on.
- Interface: **Archivo** 400 to 800. Buttons, body text, labels.
- Scale (1.25, from 16px): 13, 15, 16, 20, 25, 31, 39, 61, 96, then fluid
  hero sizes. Headline line-height 0.9; body 1.55; sentence case outside
  Anton.

## Paper, tape and torn edges

- `--grain`: an SVG noise tile at 9% black over paper and bands.
- `--torn`: a jagged SVG edge used as a mask on the bottom of bands and on
  both edges of the meme strip.
- Tape: a 30 to 34px strip in `--tape`, turned 3 to 4 degrees, on the top
  edge of every photo.

## Space, radius, elevation

- Space (4pt grid): 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Lines: `--line` 2px black.
- Radius: prints 4px, `--r-sm` 10px (meme cards, tiles), `--r-md` 20px
  (bento cards, tray), `--r-pill` (buttons, chips).
- Shadow: `--shadow-card` for cards, `--shadow-photo` for prints. Soft, like
  paper on a desk.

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

1. **Arrive.** The headline rises, then a lime scribble draws itself around
   "meme" and a handwritten note with an arrow fades in. The print rises
   with `spring.soft`, two corner stickers slap onto it and one sheen
   crosses it. The torn meme strip scrolls on a 40 second loop and pauses
   on hover.
2. **Tilt.** Before a photo exists, the print follows the pointer by up to
   6 degrees, like a card held in the hand. It stops once you edit, so
   dragging stickers stays exact.
3. **Shutter.** Taking a photo flashes the print white for 160ms and presses
   it to 98% scale, then the photo develops in from a soft blur.
4. **Scan.** A lime beam sweeps the photo, corner brackets breathe and a
   dot grid lights up in a wave while Gemini reads the face.
5. **Reveal.** The mood is written on the print word by word, the intensity
   meter fills bar by bar and the number counts up.
6. **Stickers.** New stickers pop in with `spring.pop` from a small, turned
   start. Picking one up lifts it (scale 1.06, `--shadow-lift`); letting go
   settles it.
7. **Tray.** Chips and tabs share one sliding highlight (a shared
   layout element), and tiles stagger in at 25ms each.
8. **Compare.** The match badge spins in with `spring.pop`, the meme
   print slides in from the right and a scribbled arrow draws itself.
   Picking another match swaps the meme print and badge.
9. **Memes.** Meme cards flip up into place one after another, the match
   bars fill, and the best match gets an orange ribbon that pops on.
10. **Buddy.** The stick figure acts out each step: waves at the start,
   frames the shot while the camera is on, peers through a magnifier during
   the scan, then acts out the mood (jumps for happy, slumps for sad, stomps
   for angry, throws its arms up for surprised, shrugs for neutral, shivers
   for fearful, leans away for disgusted).

Reduced motion: with the system setting on, transforms, the tilt, the sweep,
the stagger, the buddy's loops and the meme strip are off. Fades stay,
so changes are still visible.

## Components

- **Hero.** Anton headline in two lines, the second indented, with a lime
  scribbled circle and a handwritten note.
- **Button.** `primary` is black with white text and a short arrow that
  slides on hover; `big` is orange (the final download); `ghost` is white
  and turns lime on hover. All are pills with a 2px line.
- **Chip.** White pill with a 2px line; the chosen chip sits on a shared
  black highlight with white text.
- **Tabs.** Anton tabs with a lime marker that slides under the chosen one.
- **Print.** White instant photo with tape, the mood below in Anton, the
  details in Caveat.
- **Meme strip.** A pink torn-paper band, turned 1.5 degrees, scrolling the
  app's own caption and emoji stickers.
- **Bento cards.** Steps as a 2 by 2 grid of white, pink, sky and lime
  cards; the mood reading on pink; the tray on white.
- **Sticker.** Image on the photo, dashed orange outline when chosen, lime
  handle to resize and turn, orange button to remove.
- **Compare.** Lime band: "You vs the meme" headline, two taped prints
  (your photo, the meme from GIPHY), an orange match badge between them, a
  card listing why it matched, chips for the other close matches, and
  "Put this meme on my photo" and "Download side-by-side".
- **Meme card.** White card with a 2px line (lime for the best match), the
  meme, its name in Anton, its caption in Caveat and a black match bar.
- **Save band.** Sky band at the end with the big orange "Download
  picture", Share where the device allows it, and "Take another".
- **Mood buddy.** A black-line stick figure with a white bubble in Caveat.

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
