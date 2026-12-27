import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useAnimate,
  useTransform,
} from "motion/react";
import "./design/tokens.css";
import "./moodscanner.css";
import { ease, spring } from "./design/motion";
import StickerStage from "./StickerStage";
import StickerTray from "./StickerTray";
import MemeMatch from "./MemeMatch";
import Mascot from "./Mascot";
import MemeMarquee from "./MemeMarquee";
import CompareSection from "./CompareSection";
import Doodle from "./Doodle";
import { captionSticker, emojiSticker, VIBE_CAPTIONS, LABEL_COLORS } from "./stickers";
import { composeImage, saveFile } from "./exportImage";

const OUT_W = 1280;
const OUT_H = 960;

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

// Two stickers stuck on the corners of the print before a photo is taken.
const DECO = [captionSticker("No thoughts, head empty"), captionSticker("Main character", { style: "label", bg: LABEL_COLORS[1] })];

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

  const [phase, setPhase] = useState("off"); // off | live | scanning | edit
  const [photo, setPhoto] = useState(null);
  const [moodData, setMoodData] = useState(null);
  const [stickers, setStickers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [shareable] = useState(canShareFiles);
  const [flash, setFlash] = useState(0);
  const reduce = useReducedMotion();
  const [photoScope, animatePhoto] = useAnimate();

  // The print follows the pointer a little, like a card held in the hand.
  // It stops once there is a photo to edit, so sticker dragging stays exact.
  const tiltX = useSpring(0, spring.soft);
  const tiltY = useSpring(0, spring.soft);
  const tilt = (e) => {
    if (reduce || phase === "edit") return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 12);
    tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
  };
  const untilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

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
      setError("The camera is blocked. Allow camera access for this site in your browser settings, then try again.");
    }
  };

  const turnOff = () => {
    stopStream();
    setPhase("off");
    setPhoto(null);
    setMoodData(null);
    setStickers([]);
    setSelectedId(null);
  };

  const retake = () => {
    setPhoto(null);
    setMoodData(null);
    setStickers([]);
    setSelectedId(null);
    setNotice(null);
    if (streamRef.current) setPhase("live");
    else startCamera();
  };

  const takePhoto = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    setError(null);
    setNotice(null);

    // Crop the centre to 4:3 and mirror it, so the photo matches the preview.
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    let sx = 0, sy = 0, sw = vw, sh = vh;
    if (vw / vh > 4 / 3) {
      sw = vh * (4 / 3);
      sx = (vw - sw) / 2;
    } else {
      sh = vw * (3 / 4);
      sy = (vh - sh) / 2;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(OUT_W, Math.round(sw));
    canvas.height = Math.round(canvas.width * 0.75);
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const dataURL = canvas.toDataURL("image/jpeg", 0.85);
    setFlash((n) => n + 1);
    if (photoScope.current && !reduce) animatePhoto(photoScope.current, { scale: [1, 0.98, 1] }, { duration: 0.3 });
    tiltX.set(0);
    tiltY.set(0);
    setPhoto(dataURL);
    setPhase("scanning");

    try {
      // The Gemini call runs on the server (api/analyze-mood.js), so the API key
      // never reaches the browser.
      const response = await fetch("/api/analyze-mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataURL.split(",")[1] }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Mood analysis failed");

      setMoodData(result);
      // Start the photo off with the AI's caption along the bottom and the
      // mood emoji in a corner. Both can be moved or removed.
      const caption = VIBE_CAPTIONS[result.recommendedMeme] || result.moodLabel;
      slotRef.current = 0;
      const first = [
        place(captionSticker(caption), { x: 0.5, y: 0.87 }, { w: 0.56 }),
        place(emojiSticker(result.emoji), SLOTS[1], { rot: 8 }),
      ];
      slotRef.current = 2;
      setStickers(first);
      setSelectedId(null);
      setPhase("edit");
    } catch (e) {
      setPhoto(null);
      setPhase("live");
      setError(
        e.message && e.message !== "Mood analysis failed"
          ? `${e.message} Take the photo again.`
          : "The mood reading didn't work. Check your connection and take the photo again.",
      );
    }
  }, [animatePhoto, photoScope, reduce, tiltX, tiltY]);

  const addSticker = (sticker) => {
    const slot = SLOTS[slotRef.current % SLOTS.length];
    slotRef.current += 1;
    const placed = place(sticker, slot, { rot: (slotRef.current % 3) * 6 - 6 });
    setStickers((list) => [...list, placed]);
    setSelectedId(placed.id);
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
        setError("A trending sticker on this photo can't be saved into the picture. Remove it and try again.");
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
    if (!file) return;
    saveFile(file, file.name);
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

  const captionLine = {
    off: "Your mood shows up here",
    live: "Look at the camera, then take the photo",
    scanning: "Reading your expression…",
  }[phase];

  return (
    <div className="app">
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <motion.div
        className="lattice"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
      />
      <motion.header
        className="topbar"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring.soft, delay: 0.1 }}
      >
        <div className="brand">
          Mood Scanner<span className="brand-star">*</span>
        </div>
        {phase === "edit" && (
          <nav className="topnav" aria-label="Sections">
            <a href="#booth">Photo</a>
            <a href="#compare">Compare</a>
            <a href="#save">Save</a>
          </nav>
        )}
        <AnimatePresence>
          {phase !== "off" && (
            <motion.div
              className="topbar-live"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={spring.snappy}
            >
              <span className="live-dot" aria-hidden="true" />
              <span>Camera on</span>
              <button type="button" className="btn btn-ghost btn-small" onClick={turnOff}>
                Turn off
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <section className="hero" aria-label="Mood Scanner">
        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring.soft, delay: 0.15 }}
        >
          <span>Read your mood.</span>
          <span className="hero-line-2">
            Find your <span className="circled">meme<Doodle kind="circle" className="hero-circle" delay={0.8} /></span>
          </span>
        </motion.h1>
        <motion.p
          className="hero-note hand"
          initial={{ opacity: 0, rotate: -6 }}
          animate={{ opacity: 1, rotate: -4 }}
          transition={{ delay: 1.2 }}
        >
          snap a pic, see which meme you are, then stick it on
          <Doodle kind="arrow" className="hero-arrow" delay={1.4} />
        </motion.p>
      </section>

      <MemeMarquee />

      <main className="workspace" id="booth">
        <section className="booth" aria-label="Photo" onPointerMove={tilt} onPointerLeave={untilt}>
          <motion.div
            className="print"
            style={{ rotateX: tiltX, rotateY: tiltY }}
            initial={{ opacity: 0, y: 48, rotate: -2.5, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            transition={{ ...spring.soft, delay: 0.2 }}
          >
            <AnimatePresence>
              {(phase === "off" || phase === "live") &&
                DECO.map((d, i) => (
                  <motion.img
                    key={d.label}
                    src={d.src}
                    alt=""
                    className={`print-deco print-deco-${i + 1}`}
                    initial={{ opacity: 0, scale: 0.3, rotate: i ? -30 : 30 }}
                    animate={{ opacity: 1, scale: 1, rotate: i ? -8 : 9 }}
                    exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.2 } }}
                    transition={{ ...spring.pop, delay: 0.9 + i * 0.15 }}
                  />
                ))}
            </AnimatePresence>
            <motion.span
              key={`sheen-${phase === "edit" ? "edit" : "start"}`}
              className="sheen"
              aria-hidden="true"
              initial={{ x: "-130%" }}
              animate={{ x: "130%" }}
              transition={{ duration: 1.4, ease: ease.inOut, delay: phase === "edit" ? 0.5 : 0.9 }}
            />
            <div className="print-photo" ref={photoScope}>
              <AnimatePresence initial={false}>
                {phase === "off" && (
                  <motion.div key="off" className="photo-layer photo-empty" {...layer}>
                    <motion.h2
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...spring.soft, delay: 0.45 }}
                    >
                      Take a photo to start
                    </motion.h2>
                    <motion.p
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...spring.soft, delay: 0.6 }}
                    >
                      AI reads your expression, then you dress up the photo with captions and reaction stickers.
                    </motion.p>
                    <motion.button
                      type="button"
                      className="btn btn-primary"
                      onClick={startCamera}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...spring.soft, delay: 0.75 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      Turn on camera
                    </motion.button>
                  </motion.div>
                )}

                {phase === "live" && (
                  <motion.div key="live" className="photo-layer" {...layer}>
                    <video ref={videoRef} className="live-video" muted playsInline />
                    <motion.div
                      className="face-guide"
                      aria-hidden="true"
                      animate={{ scale: [1, 1.03, 1], opacity: [0.55, 0.9, 0.55] }}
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

            <div className="print-caption" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                {phase === "edit" && moodData ? (
                  <motion.div key="mood" className="caption-inner" exit={{ opacity: 0 }}>
                    <span className="caption-mood">
                      <motion.span
                        className="caption-emoji"
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={spring.pop}
                      >
                        {moodData.emoji}
                      </motion.span>{" "}
                      <Words text={moodData.moodLabel} delay={0.15} />
                    </span>
                    <motion.span
                      className="caption-meta"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 }}
                    >
                      Feeling {moodData.mood}, <CountUp to={moodData.intensity} /> out of 10
                    </motion.span>
                  </motion.div>
                ) : (
                  <motion.span
                    key={phase}
                    className="caption-placeholder"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    {captionLine}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <div className="booth-actions">
            <AnimatePresence mode="popLayout" initial={false}>
              {phase === "live" && (
                <motion.button
                  key="shutter"
                  type="button"
                  className="btn btn-primary btn-shutter"
                  onClick={takePhoto}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={spring.snappy}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="shutter-ring" aria-hidden="true" />
                  Take photo
                </motion.button>
              )}
              {phase === "edit" && (
                <motion.div
                  key="retake"
                  className="booth-edit-actions"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ ...spring.snappy, delay: 0.35 }}
                >
                  <button type="button" className="btn btn-ghost" onClick={retake}>
                    Retake
                  </button>
                  <a className="link" href="#save">
                    Done? Download at the end
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                key="error"
                className="message message-error"
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <span>{error}</span>
                <button type="button" className="link" onClick={() => setError(null)}>
                  Dismiss
                </button>
              </motion.div>
            )}
            {notice && (
              <motion.div
                key="notice"
                className="message"
                role="status"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <span>{notice}</span>
                <button type="button" className="link" onClick={() => setNotice(null)}>
                  Dismiss
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <aside className="panel">
          <Mascot
            pose={phase === "edit" ? moodData?.mood : phase === "off" ? "idle" : phase}
            line={
              phase === "edit" && moodData
                ? `Very “${moodData.moodLabel}”. Scroll down for you vs the meme.`
                : undefined
            }
          />
          <AnimatePresence mode="wait">
            {phase === "edit" && moodData ? (
              <motion.div
                key="edit-panel"
                className="panel-inner"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ ...spring.soft, delay: 0.2 }}
              >
                <div className="reading">
                  <p className="reading-text">{moodData.description}</p>
                  <div
                    className="meter"
                    role="meter"
                    aria-valuemin={1}
                    aria-valuemax={10}
                    aria-valuenow={moodData.intensity}
                    aria-label="Mood intensity"
                  >
                    {Array.from({ length: 10 }, (_, i) => (
                      <span key={i}>
                        {i < moodData.intensity && (
                          <motion.i
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ ...spring.pop, delay: 0.45 + i * 0.05 }}
                          />
                        )}
                      </span>
                    ))}
                  </div>
                  {moodData.memeReason && <p className="reading-why">{moodData.memeReason}</p>}
                </div>
                <StickerTray moodData={moodData} onAdd={addSticker} />
                <p className="hint">
                  Drag a sticker to move it. Drag its gold dot to resize or turn it. Keep stickers off your face so it
                  still shows.
                </p>
              </motion.div>
            ) : (
              <motion.ol
                key="steps"
                className="steps"
                initial="hidden"
                animate="show"
                exit={{ opacity: 0 }}
                variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.5 } } }}
              >
                {[
                  ["Take a photo", "Face the camera in good light."],
                  ["Get your mood", "Google Gemini reads your expression and suggests a caption."],
                  ["Add stickers", "Captions, emoji and reaction stickers from GIPHY go right on the photo."],
                  ["Save it", "Download the picture or share it."],
                ].map(([title, text]) => (
                  <motion.li
                    key={title}
                    variants={{ hidden: { opacity: 0, x: 16 }, show: { opacity: 1, x: 0, transition: spring.soft } }}
                  >
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </motion.li>
                ))}
              </motion.ol>
            )}
          </AnimatePresence>
        </aside>
      </main>

      <AnimatePresence>
        {phase === "edit" && moodData && (
          <motion.div
            key="memes"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ ...spring.soft, delay: 0.3 }}
          >
            <div id="compare">
              <CompareSection moodData={moodData} photo={photo} onAdd={addSticker} onError={setError} />
            </div>
            <MemeMatch moodData={moodData} onAdd={addSticker} />
            <section className="save band band-sky" id="save" aria-labelledby="save-title">
              <div>
                <h2 id="save-title">Save your meme</h2>
                <p className="hand">your photo, your stickers, your mood. all yours.</p>
              </div>
              <div className="save-actions">
                <button type="button" className="btn btn-primary btn-big" onClick={download} disabled={saving}>
                  {saving ? "Saving…" : "Download picture"}
                </button>
                {shareable && (
                  <button type="button" className="btn btn-ghost" onClick={share} disabled={saving}>
                    Share
                  </button>
                )}
                <button type="button" className="btn btn-ghost" onClick={retake}>
                  Take another
                </button>
              </div>
              <p className="save-note">
                The picture saves as a PNG with every sticker where you put it. The side-by-side with your closest meme
                downloads from the compare section above.
              </p>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="footer">
        Your photo goes to Google Gemini for the mood reading. This site doesn't keep it.
      </footer>
    </div>
  );
}
