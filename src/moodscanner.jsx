import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import "./design/tokens.css";
import "./moodscanner.css";
import { ease, spring } from "./design/motion";
import StickerStage from "./StickerStage";
import StickerTray from "./StickerTray";
import MatchList from "./MatchList";
import CompareSection from "./CompareSection";
import Doodle from "./Doodle";
import { captionSticker, emojiSticker, VIBE_CAPTIONS } from "./stickers";
import { MEMES, matchMemes } from "./memes";
import { composeImage, saveFile } from "./exportImage";

const OUT_W = 1280;
// The mood AI only needs a small copy, which uploads and reads much faster.
const AI_W = 512;
// Stop waiting a little after the server's own 40-second limit.
const AI_TIMEOUT_MS = 50_000;

// Make a small JPEG copy of a photo for the mood AI.
function shrinkForAI(dataURL) {
  return new Promise((resolve) => {
    // If the copy can't be made quickly, send the photo as it is.
    const fallback = setTimeout(() => resolve(dataURL), 3000);
    const done = (v) => {
      clearTimeout(fallback);
      resolve(v);
    };
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth <= AI_W) return done(dataURL);
      const canvas = document.createElement("canvas");
      canvas.width = AI_W;
      canvas.height = Math.round((AI_W * img.naturalHeight) / img.naturalWidth);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      done(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => done(dataURL);
    img.src = dataURL;
  });
}

// Where new stickers land, in turn: the corners and edges, away from the
// middle of the photo where a face usually is.
const SLOTS = [
  { x: 0.18, y: 0.18 },
  { x: 0.82, y: 0.18 },
  { x: 0.18, y: 0.8 },
  { x: 0.82, y: 0.8 },
  { x: 0.5, y: 0.12 },
  { x: 0.5, y: 0.9 },
];
const DEFAULT_WIDTH = { caption: 0.42, emoji: 0.17, giphy: 0.26 };

let nextId = 1;
const place = (sticker, slot, extra = {}) => ({
  ...sticker,
  id: nextId++,
  x: slot.x,
  y: slot.y,
  w: DEFAULT_WIDTH[sticker.kind] || 0.25,
  rot: 0,
  ...extra,
});

function canShareFiles() {
  try {
    return Boolean(
      navigator.canShare && navigator.canShare({ files: [new File([""], "mood.png", { type: "image/png" })] }),
    );
  } catch {
    return false;
  }
}


const layer = {
  initial: { opacity: 0, scale: 1.04, filter: "blur(12px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: 0.52, ease: ease.out } },
  exit: { opacity: 0, transition: { duration: 0.28 } },
};

function CountUp({ to }) {
  const value = useMotionValue(0);
  const shown = useTransform(value, (v) => Math.round(v));
  useEffect(() => {
    const controls = animate(value, to, { duration: 0.9, ease: ease.out });
    return () => controls.stop();
  }, [to, value]);
  return <motion.span>{shown}</motion.span>;
}

function Words({ text, delay = 0 }) {
  return String(text)
    .split(" ")
    .map((w, i) => (
      <motion.span
        key={`${w}-${i}`}
        className="word"
        initial={{ opacity: 0, y: "0.6em", rotate: -4 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ ...spring.soft, delay: delay + i * 0.07 }}
      >
        {w}{" "}
      </motion.span>
    ));
}

function ScanOverlay() {
  const dots = Array.from({ length: 7 * 9 }, (_, i) => ({ r: Math.floor(i / 9), c: i % 9 }));
  return (
    <div className="scan" aria-hidden="true">
      <div className="scan-grid">
        {dots.map(({ r, c }) => (
          <motion.span
            key={`${r}-${c}`}
            animate={{ opacity: [0.1, 0.9, 0.1], scale: [0.6, 1, 0.6] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: (r + c) * 0.06, ease: "easeInOut" }}
          />
        ))}
      </div>
      <motion.div
        className="scan-beam"
        initial={{ top: "-12%" }}
        animate={{ top: ["-12%", "100%"] }}
        transition={{ duration: 1.5, repeat: Infinity, repeatType: "mirror", ease: ease.inOut }}
      />
      {["tl", "tr", "bl", "br"].map((k) => (
        <motion.span
          key={k}
          className={`bracket bracket-${k}`}
          animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

// A round sticker with text running around its edge, slowly turning.
function SpinBadge() {
  const text = "read your vibe * find your meme * ";
  return (
    <motion.svg
      className="spin-badge"
      viewBox="0 0 200 200"
      aria-hidden="true"
      animate={{ rotate: 360 }}
      transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
    >
      <defs>
        <path id="badge-ring" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1 -148 0" />
      </defs>
      <circle cx="100" cy="100" r="96" />
      <text>
        <textPath href="#badge-ring" startOffset="0">
          {text.repeat(2).toUpperCase()}
        </textPath>
      </text>
      <path className="spin-badge-x" d="M70 70l60 60M130 70l-60 60" />
    </motion.svg>
  );
}

const MOOD_SWATCHES = [
  ["happy", "#FFD27A"],
  ["sad", "#9EC3EA"],
  ["angry", "#FF5A1F"],
  ["surprised", "#D6EE6A"],
  ["neutral", "#E6E1D8"],
  ["fearful", "#C9B6F2"],
  ["disgusted", "#9ED9B0"],
];

const card = (i) => ({
  initial: { opacity: 0, y: 26, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { ...spring.soft, delay: 0.1 + i * 0.07 } },
});

export default function MoodScanner() {
  return (
    <MotionConfig reducedMotion="user">
      <MoodScannerApp />
    </MotionConfig>
  );
}

function MoodScannerApp() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const slotRef = useRef(0);
  const fileRef = useRef(null);

  const [phase, setPhase] = useState("off"); // off | live | scanning | failed | edit
  const [failure, setFailure] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [moodData, setMoodData] = useState(null);
  const [stickers, setStickers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [shareable] = useState(canShareFiles);
  const [flash, setFlash] = useState(0);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => stopStream, []);

  useEffect(() => {
    if (phase === "live" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [phase]);

  const startCamera = async () => {
    setError(null);
    try {
      if (!streamRef.current) {
        streamRef.current = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: "user" },
        });
      }
      setPhase("live");
    } catch {
      setError("The camera is blocked. Allow camera access for this site in your browser settings, or upload a photo instead.");
    }
  };

  const reset = () => {
    setPhoto(null);
    setMoodData(null);
    setStickers([]);
    setSelectedId(null);
    setNotice(null);
    setFailure(null);
  };

  const turnOff = () => {
    stopStream();
    reset();
    setPhase("off");
  };

  const retake = () => {
    reset();
    if (streamRef.current) setPhase("live");
    else setPhase("off");
  };

  // Send the photo to the server function and set up the editor.
  const analyze = useCallback(async (dataURL) => {
    setPhoto(dataURL);
    setFailure(null);
    setPhase("scanning");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
    try {
      const small = await shrinkForAI(dataURL);
      // The Gemini call runs on the server (api/analyze-mood.js), so the API key
      // never reaches the browser.
      const response = await fetch("/api/analyze-mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: small.split(",")[1] }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const err = new Error(result.error || "Mood analysis failed");
        err.kind = result.kind;
        throw err;
      }

      // A new seed each scan, so similar photos get a fresh mix of close memes.
      setMoodData({ ...result, seed: Math.floor(Math.random() * 2 ** 31) });
      // Start the photo off with the AI's caption along the bottom and the
      // mood emoji in a corner. Both can be moved or removed.
      const caption = VIBE_CAPTIONS[result.recommendedMeme] || result.moodLabel;
      setStickers([
        place(captionSticker(caption), { x: 0.5, y: 0.87 }, { w: 0.56 }),
        place(emojiSticker(result.emoji), SLOTS[1], { rot: 8 }),
      ]);
      slotRef.current = 2;
      setSelectedId(null);
      setPhase("edit");
    } catch (e) {
      // Keep the photo on screen so it's clear the photo was taken and sent;
      // only the mood reading failed.
      setPhase("failed");
      setFailure({
        kind: e.name === "AbortError" ? "timeout" : e.kind || "network",
        message:
          e.name === "AbortError"
            ? "The mood reading took too long. Try again."
            : e.message && e.message !== "Mood analysis failed" && e.name !== "TypeError"
              ? e.message
              : "The mood reading didn't reach the server. Check your connection and try again.",
      });
    } finally {
      clearTimeout(timer);
    }
  }, []);

  // Crop to 4:3 from the middle, optionally mirrored, and return a JPEG.
  const toPhoto = (source, sw0, sh0, mirror) => {
    let sx = 0, sy = 0, sw = sw0, sh = sh0;
    if (sw0 / sh0 > 4 / 3) {
      sw = sh0 * (4 / 3);
      sx = (sw0 - sw) / 2;
    } else {
      sh = sw0 * (3 / 4);
      sy = (sh0 - sh) / 2;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(OUT_W, Math.round(sw));
    canvas.height = Math.round(canvas.width * 0.75);
    const ctx = canvas.getContext("2d");
    if (mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    setError(null);
    setFlash((n) => n + 1);
    // Mirrored, so the photo matches the preview you posed in.
    analyze(toPhoto(video, video.videoWidth, video.videoHeight, true));
  };

  const uploadPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("That file isn't a picture. Choose a JPG or PNG photo.");
      return;
    }
    setError(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      analyze(toPhoto(img, img.naturalWidth, img.naturalHeight, false));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError("That picture couldn't be opened. Try another photo.");
    };
    img.src = url;
  };

  const addSticker = (sticker) => {
    const slot = SLOTS[slotRef.current % SLOTS.length];
    slotRef.current += 1;
    const placed = place(sticker, slot, { rot: (slotRef.current % 3) * 6 - 6 });
    setStickers((list) => [...list, placed]);
    setSelectedId(placed.id);
    document.getElementById("scan")?.scrollIntoView({ block: "start" });
  };

  const changeSticker = (id, patch) =>
    setStickers((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const removeSticker = (id) => {
    setStickers((list) => list.filter((s) => s.id !== id));
    setSelectedId(null);
  };

  const buildFile = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const { blob, skipped } = await composeImage({ photo, stickers, moodData });
      if (!blob) {
        setError("A meme sticker on this photo can't be saved into the picture. Remove it and try again.");
        return null;
      }
      if (skipped.length) setNotice(`Saved without ${skipped.length} sticker(s) that didn't load: ${skipped.join(", ")}.`);
      return new File([blob], "mood-sticker.png", { type: "image/png" });
    } finally {
      setSaving(false);
    }
  };

  const download = async () => {
    const file = await buildFile();
    if (file) saveFile(file, file.name);
  };

  const share = async () => {
    const file = await buildFile();
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: moodData?.moodLabel || "My mood" });
    } catch (e) {
      if (e.name !== "AbortError") setError("Sharing didn't work here. Download the picture instead.");
    }
  };

  const best = moodData ? matchMemes(moodData, 1)[0] : null;
  const edit = phase === "edit" && moodData;

  return (
    <div className="site">
      <p className="side-text" aria-hidden="true">
        Mood Scanner © 2026 &nbsp; read your vibe, find your meme
      </p>

      <motion.header className="nav" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={spring.soft}>
        <a className="nav-brand" href="#scan">
          Mood Scanner<sup>®</sup>
        </a>
        <nav aria-label="Sections">
          <a href="#scan">Scan</a>
          {edit && <a href="#compare">You vs meme</a>}
          {edit && <a href="#matches">Matches</a>}
          {edit && <a href="#stickers">Stickers</a>}
          <a href="#save">Save</a>
        </nav>
        <span className="nav-count">Memes ({MEMES.length})</span>
      </motion.header>

      {/* The scanner: a black frame of cards */}
      <section className="frame" id="scan" aria-label="Scanner">
        <motion.div className="card card-head" {...card(0)}>
          <div>
            <p className="eyebrow-line">AI mood reading and meme matching</p>
            <h1 className="brand-big">
              Mood Scanner<span className="reg">®</span>
            </h1>
          </div>
          <div className="head-pills">
            <span className={`pill${phase === "live" ? " pill-live" : ""}`}>
              {phase === "off" ? "Camera off" : phase === "live" ? "Camera on" : phase === "scanning" ? "Reading" : "Photo ready"}
              <i aria-hidden="true" />
            </span>
            <span className="pill pill-count">
              Memes <b>{MEMES.length}</b>
            </span>
          </div>
          <div className="swatches-strip" aria-label="Mood colours">
            <div className="swatch-row">
              {MOOD_SWATCHES.map(([m, c]) => (
                <span
                  key={m}
                  title={m}
                  style={{ background: c }}
                  className={moodData?.mood === m ? "is-mood" : ""}
                />
              ))}
            </div>
            <span className="swatch-label">
              Mood<b>match</b>
            </span>
          </div>
        </motion.div>

        <motion.div className="card card-steps" {...card(1)}>
          <h2>
            Snap
            <br />
            Read
            <br />
            Match <span className="arrow-ne">↗</span>
          </h2>
          <ol>
            <li>
              <span>01</span> Take a photo or upload one
            </li>
            <li>
              <span>02</span> Gemini reads your expression
            </li>
            <li>
              <span>03</span> See which meme you are
            </li>
            <li>
              <span>04</span> Stick memes on and save
            </li>
          </ol>
        </motion.div>

        <motion.div className="card card-main" {...card(2)}>
          <div className="main-top">
            <h2 className="main-word">{edit ? "Got it" : phase === "scanning" ? "Reading" : phase === "failed" ? "Hmm" : "Scan"}</h2>
            <p>{edit ? "Drag the stickers, then scroll for your meme match" : "Read your mood. Find your meme."}</p>
          </div>

          <div className="viewport">
            <AnimatePresence initial={false}>
              {phase === "off" && (
                <motion.div key="off" className="photo-layer viewport-empty" {...layer}>
                  <Doodle kind="flower" className="empty-flower" delay={0.6} />
                  <p className="hand">your face goes here</p>
                </motion.div>
              )}
              {phase === "live" && (
                <motion.div key="live" className="photo-layer" {...layer}>
                  <video ref={videoRef} className="live-video" muted playsInline />
                  <motion.div
                    className="face-guide"
                    aria-hidden="true"
                    animate={{ scale: [1, 1.03, 1], opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                </motion.div>
              )}
              {phase === "scanning" && photo && (
                <motion.div key="scan" className="photo-layer" {...layer}>
                  <img className="stage-photo" src={photo} alt="Your photo" />
                  <ScanOverlay />
                </motion.div>
              )}
              {phase === "failed" && photo && (
                <motion.div key="failed" className="photo-layer" {...layer}>
                  <img className="stage-photo stage-photo-dim" src={photo} alt="Your photo" />
                  <motion.div
                    className="fail-card"
                    role="alert"
                    initial={{ y: 16, opacity: 0, rotate: -2 }}
                    animate={{ y: 0, opacity: 1, rotate: -1 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  >
                    <strong>Your photo is fine. The mood reading didn't come back.</strong>
                    <span>{failure?.message}</span>
                  </motion.div>
                </motion.div>
              )}
              {phase === "edit" && photo && (
                <motion.div key="edit" className="photo-layer" {...layer}>
                  <StickerStage
                    photo={photo}
                    stickers={stickers}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    onChange={changeSticker}
                    onRemove={removeSticker}
                  />
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {flash > 0 && (
                <motion.div
                  key={`flash-${flash}`}
                  className="flash"
                  aria-hidden="true"
                  initial={{ opacity: 0.95 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: ease.out }}
                />
              )}
            </AnimatePresence>
          </div>

          <div className="controls">
            {phase === "off" && (
              <button type="button" className="btn btn-dark" onClick={startCamera}>
                Turn on camera
              </button>
            )}
            {phase === "live" && (
              <motion.button type="button" className="btn btn-shutter" onClick={takePhoto} whileTap={{ scale: 0.94 }}>
                <span className="shutter-dot" aria-hidden="true" /> Take photo
              </motion.button>
            )}
            {(phase === "off" || phase === "live") && (
              <>
                <button type="button" className="btn btn-light" onClick={() => fileRef.current?.click()}>
                  Upload a photo
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="visually-hidden" tabIndex={-1} onChange={uploadPhoto} />
              </>
            )}
            {phase === "live" && (
              <button type="button" className="btn btn-light" onClick={turnOff}>
                Camera off
              </button>
            )}
            {phase === "scanning" && <span className="hand scanning-note">reading your expression…</span>}
            {phase === "failed" && (
              <>
                <button type="button" className="btn btn-dark" onClick={() => analyze(photo)}>
                  Try again
                </button>
                <button type="button" className="btn btn-light" onClick={retake}>
                  Use another photo
                </button>
              </>
            )}
            {edit && (
              <>
                <a className="btn btn-dark" href="#compare">
                  See you vs meme
                </a>
                <button type="button" className="btn btn-light" onClick={retake}>
                  Retake
                </button>
              </>
            )}
          </div>

          <AnimatePresence>
            {error && (
              <motion.div key="error" className="message message-error" role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <span>{error}</span>
                <button type="button" className="link" onClick={() => setError(null)}>
                  Dismiss
                </button>
              </motion.div>
            )}
            {notice && (
              <motion.div key="notice" className="message" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <span>{notice}</span>
                <button type="button" className="link" onClick={() => setNotice(null)}>
                  Dismiss
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div className="card card-mood" {...card(3)} aria-live="polite">
          {edit ? (
            <>
              <span className="mood-emoji">{moodData.emoji}</span>
              <h3>
                <Words text={moodData.moodLabel} />
              </h3>
              <p>{moodData.description}</p>
              <div className="meter" role="meter" aria-valuemin={1} aria-valuemax={10} aria-valuenow={moodData.intensity} aria-label="Mood intensity">
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i}>
                    {i < moodData.intensity && (
                      <motion.i initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ ...spring.pop, delay: 0.3 + i * 0.05 }} />
                    )}
                  </span>
                ))}
              </div>
              <p className="mood-meta">
                Feeling {moodData.mood}, <CountUp to={moodData.intensity} /> out of 10
              </p>
            </>
          ) : (
            <>
              <span className="mood-emoji mood-emoji-empty">?</span>
              <h3>Your mood</h3>
              <p>Shows up here after the photo.</p>
            </>
          )}
        </motion.div>

        <motion.a className="card card-orange" href={edit ? "#compare" : "#scan"} {...card(4)}>
          <span className="card-tag">Top match</span>
          <strong>{best ? best.name : "Which meme are you?"}</strong>
          {best && <span className="card-pct">{Math.round(best.score * 100)}%</span>}
          <span className="arrow-big" aria-hidden="true">
            ↗
          </span>
        </motion.a>

        <motion.div className="card card-badge" {...card(5)}>
          <SpinBadge />
        </motion.div>
      </section>

      <AnimatePresence>
        {edit && (
          <motion.div key="after" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ ...spring.soft, delay: 0.2 }}>
            <div id="compare">
              <CompareSection moodData={moodData} photo={photo} onAdd={addSticker} onError={setError} />
            </div>
            <div id="matches">
              <MatchList moodData={moodData} onAdd={addSticker} />
            </div>
            <section className="band band-paper" id="stickers" aria-labelledby="stickers-title">
              <h2 id="stickers-title" className="collage-title">
                <span className="circled">
                  Stickers
                  <Doodle kind="circle" className="title-circle" />
                </span>
              </h2>
              <p className="hand band-note">tap one and it lands on your photo up top</p>
              <StickerTray moodData={moodData} onAdd={addSticker} />
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="band band-blue save" id="save">
        <div className="save-main">
          <h2 className="collage-title">
            Save it<span className="star">*</span>
          </h2>
          <p className="hand">your photo, your stickers, your meme</p>
        </div>
        <div className="save-actions">
          <button type="button" className="btn btn-dark btn-big" onClick={download} disabled={!edit || saving}>
            {saving ? "Saving…" : "Download picture"}
          </button>
          {shareable && edit && (
            <button type="button" className="btn btn-light" onClick={share} disabled={saving}>
              Share
            </button>
          )}
          {edit && (
            <button type="button" className="btn btn-light" onClick={retake}>
              Take another
            </button>
          )}
        </div>
        <p className="save-note">
          {edit
            ? "Saves a PNG of your photo with every sticker where you put it. The you vs meme picture downloads from that section."
            : "Take or upload a photo first, then your picture downloads from here."}
        </p>
        <div className="foot-links">
          <span>Your photo goes to Google Gemini for the mood reading. This site doesn't keep it.</span>
          <span>Memes powered by GIPHY</span>
        </div>
      </footer>
    </div>
  );
}
