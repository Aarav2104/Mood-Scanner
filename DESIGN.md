# Mood Scanner design system

This file is the source of truth for how Mood Scanner looks and moves. It is
written the way a Figma library is set up: named tokens first, then the
components built only from those tokens. The tokens live in code in
`src/design/tokens.css` and `src/design/motion.js`. Change a value here and
in those files together; components never hard-code a colour or a duration.

## Direction

Two references, mixed:

1. **A black card frame** for the scanner itself: one rounded black frame
   holding white and coloured cards of different sizes, pill buttons, a
   wide, heavy brand name, a colour swatch strip, a big arrow card and a
   round turning badge.
2. **An editorial collage** for everything after the photo: full-width
   bands of sky blue and pink paper with torn bottom edges, huge condensed
   poster type, handwritten notes, lime scribbles that draw themselves, and
   photos taped down like instant prints. A vertical credit line runs down
   the left edge.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `--paper` | `#EEEAE2` | Page ground, with grain |
| `--card` | `#FFFFFF` | Cards, prints, buttons |
| `--ink` | `#000000` | The frame, text, dark buttons |
| `--ink-soft` | `#3A3A3A` | Secondary text |
| `--butter` | `#FFD27A` | The main scanner card |
| `--orange` | `#FF5A1F` | Top match card, ® mark, live dot, remove |
| `--pink` | `#F4A6C0` | "Just matched" band |
| `--sky` | `#9EC3EA` | "You vs meme" band, save footer |
| `--lime` | `#D6EE6A` | Scribbles, tab marker, match %, hover |
| `--lilac` | `#C9B6F2` | Empty mood dot, a mood swatch |
| `--tape` | `rgba(236, 226, 196, .85)` | Tape on prints |

Black text on every fill passes AA: paper 17.5:1, butter 14.8:1, orange
6.7:1, pink 11.1:1, sky 11.4:1, lime 16.3:1, lilac 11.5:1.

## Type

- **Archivo, expanded** (wdth 125, 800 to 900): the brand, the giant word on
  the scanner card ("Scan", "Reading", "Got it"), card titles.
- **Anton**, uppercase: collage headlines ("You vs meme", "Matched",
  "Stickers", "Save it"), up to about 150px.
- **Caveat** 700: handwritten notes, reasons, captions. Never for anything
  you have to act on.
- **Archivo** normal width: body, buttons (uppercase, 800), labels.
- Scale (1.25 from 16px): 13, 15, 16, 20, 25, 31, 39, 61, then fluid poster
  sizes.

## Space, radius, elevation

- Space (4pt grid): 4, 8, 12, 16, 24, 32, 48, 64, 96. Page gutter is
  `max(24px, (100% - 1240px) / 2)`.
- Radius: frame 34px, cards 26px, viewport 18px, tiles 14px, prints 3px,
  pills.
- Lines: 1.5px black on pills, chips, inputs and list rows.
- Elevation: none inside the frame (cards sit flat on black); prints and
  sticker tiles use a soft paper shadow.

## Motion

1. **Arrive.** The nav slides down, then the frame's cards rise one after
   another (70ms apart, `spring.soft`). The badge turns once every 18s.
2. **Camera.** The face guide breathes while the camera is on. Taking a photo
   flashes the viewport white, then the photo develops in from a blur.
3. **Scan.** A lime beam sweeps the photo, corner brackets breathe and a dot
   grid lights up in a wave while Gemini reads the face.
4. **Reveal.** The mood is written word by word, the meter fills bar by bar,
   the intensity counts up and the matching mood swatch lifts.
5. **Stickers.** New stickers pop in with `spring.pop`; picking one up lifts
   it, letting go settles it.
6. **Collage.** Scribbles draw themselves in. In "You vs meme" the badge
   spins in and the meme print slides in; picking another match swaps them.
   "Matched" rows slide in and their bars fill as they scroll into view.
7. **Buttons.** Lift 2px on hover; the arrow on dark buttons nudges right.

Reduced motion: transforms, the badge spin, the stagger and the sweeps turn
off. Fades stay.

## Components

- **Nav.** Brand in expanded Archivo, small uppercase links, meme count.
- **Frame.** Black, 12px padding and gaps, grid areas: header across the
  top; steps on the left; the scanner card in the middle; mood, top match
  and badge stacked on the right. On phones it becomes one column.
- **Header card.** Brand with a ringed ® mark, status pill, meme-count pill,
  and the "Moodmatch" swatch strip (one swatch per mood).
- **Scanner card.** Butter. Giant expanded word, a one-line note, the 4:3
  viewport, then pill controls: Turn on camera, Take photo, Upload a photo,
  Camera off, Retake, See you vs meme.
- **Mood card.** Emoji, mood label, description, ten-cell meter, intensity.
- **Top match card.** Orange, tag, meme name, match %, big ↗.
- **Badge card.** Round sticker with "Read your vibe * find your meme"
  running round the edge, turning slowly.
- **You vs meme band.** Sky. Poster title with a handwritten "vs", two taped
  prints (your photo, the meme), a black match badge circled in lime, a
  taped note card with the reasons, chips for other matches, and "Put this
  meme on my photo" and "Download side-by-side".
- **Matched band.** Pink. Giant "Just / Mat / ched" on the left; on the
  right a ruled list: rank, meme thumbnail, name, caption, match bar, %,
  "Add meme" and "Caption".
- **Stickers band.** Circled poster title and the tray: Anton tabs, sticker
  tiles like product cards, the caption maker and GIPHY search.
- **Save footer.** Sky. "Save it*", the main Download picture button, Share
  and Take another, and a ruled line of credits.
- **Sticker on the photo.** Dashed black outline when chosen, lime handle to
  resize and turn, orange button to remove.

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
