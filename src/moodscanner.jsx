import { useCallback, useEffect, useRef, useState } from "react";
import "./moodscanner.css";
import StickerStage from "./StickerStage";
import StickerTray from "./StickerTray";
import { captionSticker, emojiSticker, VIBE_CAPTIONS } from "./stickers";
import { composeImage } from "./exportImage";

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

export default function MoodScanner() {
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
  }, []);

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
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.download = file.name;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          Mood Scanner
        </div>
        {phase !== "off" && (
          <button type="button" className="btn btn-quiet" onClick={turnOff}>
            Turn off camera
          </button>
        )}
      </header>

      <main className="workspace">
        <section className="booth" aria-label="Photo">
          <div className="print">
            <div className="print-photo">
              {phase === "off" && (
                <div className="photo-empty">
                  <h1>Take a photo. Get your mood. Stick it on.</h1>
                  <p>AI reads your expression, then you decorate the photo with stickers and save it.</p>
                  <button type="button" className="btn btn-primary" onClick={startCamera}>
                    Turn on camera
                  </button>
                </div>
              )}

              {phase === "live" && (
                <>
                  <video ref={videoRef} className="live-video" muted playsInline />
                  <div className="face-guide" aria-hidden="true" />
                </>
              )}

              {phase === "scanning" && photo && (
                <div className="scanning">
                  <img className="stage-photo" src={photo} alt="Your photo" />
                  <div className="scan-sweep" aria-hidden="true" />
                </div>
              )}

              {phase === "edit" && photo && (
                <StickerStage
                  photo={photo}
                  stickers={stickers}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  onChange={changeSticker}
                  onRemove={removeSticker}
                />
              )}
            </div>

            <div className="print-caption" aria-live="polite">
              {phase === "edit" && moodData ? (
                <>
                  <span className="caption-mood">
                    {moodData.emoji} {moodData.moodLabel}
                  </span>
                  <span className="caption-meta">
                    Feeling {moodData.mood}, {moodData.intensity} out of 10
                  </span>
                </>
              ) : (
                <span className="caption-placeholder">{captionLine}</span>
              )}
            </div>
          </div>

          <div className="booth-actions">
            {phase === "live" && (
              <button type="button" className="btn btn-primary btn-shutter" onClick={takePhoto}>
                Take photo
              </button>
            )}
            {phase === "edit" && (
              <>
                <button type="button" className="btn btn-primary" onClick={download} disabled={saving}>
                  {saving ? "Saving…" : "Download picture"}
                </button>
                {shareable && (
                  <button type="button" className="btn btn-quiet" onClick={share} disabled={saving}>
                    Share
                  </button>
                )}
                <button type="button" className="btn btn-quiet" onClick={retake}>
                  Retake
                </button>
              </>
            )}
          </div>

          {error && (
            <div className="message message-error" role="alert">
              <span>{error}</span>
              <button type="button" className="link" onClick={() => setError(null)}>
                Dismiss
              </button>
            </div>
          )}
          {notice && (
            <div className="message" role="status">
              <span>{notice}</span>
              <button type="button" className="link" onClick={() => setNotice(null)}>
                Dismiss
              </button>
            </div>
          )}
        </section>

        <aside className="panel">
          {phase === "edit" && moodData ? (
            <>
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
                    <span key={i} className={i < moodData.intensity ? "on" : ""} />
                  ))}
                </div>
                {moodData.memeReason && <p className="reading-why">{moodData.memeReason}</p>}
              </div>
              <StickerTray moodData={moodData} onAdd={addSticker} />
              <p className="hint">
                Drag a sticker to move it. Drag its yellow dot to resize or turn it. Keep stickers off your face so it
                still shows.
              </p>
            </>
          ) : (
            <ol className="steps">
              <li>
                <strong>Take a photo</strong>
                <span>Face the camera in good light.</span>
              </li>
              <li>
                <strong>Get your mood</strong>
                <span>Google Gemini reads your expression and suggests a caption.</span>
              </li>
              <li>
                <strong>Add stickers</strong>
                <span>Place captions, emoji and trending GIPHY stickers right on the photo.</span>
              </li>
              <li>
                <strong>Save it</strong>
                <span>Download the picture or share it.</span>
              </li>
            </ol>
          )}
        </aside>
      </main>

      <footer className="footer">
        Your photo goes to Google Gemini for the mood reading. This site doesn't keep it.
      </footer>
    </div>
  );
}
