# 🎭 AI Mood Scanner

This is a fun and interactive web app that uses your camera to detect your mood and turn it into a meme-style sticker. The app captures your face in real time, analyzes your facial expression using AI, and determines your current mood along with an emoji and description. Based on the detected mood, you can choose a meme style and generate a personalized sticker that reflects your vibe. It combines AI, camera input, and creative UI to make something simple but entertaining and shareable.

---

## ✨ Features

* Take a photo with your webcam
* Detect mood using AI (Gemini API, called from a server function)
* Show emoji, mood label, intensity and a suggested caption
* Put stickers right on the photo: meme captions, emoji, your own caption
  text, and reaction stickers from GIPHY (trending, search, and quick picks
  like Bollywood, Friends, superheroes and weird faces)
* "Closest memes to your expression": Gemini scores what your face and hands
  are doing (shock, smug grin, side-eye, pointing, ok gesture and more), and
  the app ranks famous reaction memes by how well they match, loaded live
  from GIPHY, one tap to put on the photo
* "You vs the meme": your photo next to the closest meme, with the match
  score and the reasons it matched, downloadable as one picture
* Take a photo with the camera or upload one
* Design: a black card frame for the scanner, then collage bands with poster
  type, scribbles that draw themselves, torn paper and taped photos; the
  full design system is in [DESIGN.md](DESIGN.md)
* Drag stickers to move them, drag the yellow dot to resize or turn them
* Download the finished picture, or share it on phones that support sharing

---

## 🛠️ Tech Used

* React (Vite)
* Motion (animation)
* JavaScript
* Google Gemini API
* GIPHY Stickers API
* HTML Canvas

---

## 🚀 How to run

1. Clone the project

```id="ku03qb"
git clone https://github.com/your-username/moodscanner.git
cd moodscanner
```

2. Install dependencies

```id="t0xnl1"
npm install
```

3. Create a `.env` file and add your API key

```id="e460vq"
GEMINI_API_KEY=your_api_key_here
```

Meme stickers load from GIPHY as still images (GIPHY's single-frame "still"
copies), so nothing on the photo moves. To turn them on, add a free GIPHY key from
https://developers.giphy.com/dashboard/ :

```
VITE_GIPHY_API_KEY=your_giphy_key_here
```

The Gemini key has no `VITE_` prefix on purpose: Vite only puts `VITE_` variables in
the browser bundle. The page calls `/api/analyze-mood`, a server function that
adds the key and talks to Gemini, so the key never reaches the browser.

4. Run the project

```id="uuxgfx"
npm run dev
```

---

## ⚠️ Notes

* Don’t upload your `.env` file
* Camera permission is required
* The Gemini key stays on the server (`api/analyze-mood.js`)
* On Vercel, set `GEMINI_API_KEY` in Project Settings → Environment Variables
* `VITE_GIPHY_API_KEY` is meant to be public: GIPHY's rules ask apps to load
  stickers straight from GIPHY rather than through a server. A new GIPHY key
  allows about 100 requests an hour; apply for a production key if the site
  gets busy
* Run the tests with `npm test`

---

## 💡 Future ideas

* Mood history
* Find the face so new stickers avoid it automatically

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
---

Can try here-  
https://mood-scanner-eta.vercel.app/

⭐ If you like this project, give it a star!


