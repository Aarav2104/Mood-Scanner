// Builds the downloadable picture: the photo in a white instant-photo frame,
// the mood written on the bottom strip, and every sticker where the user put it.

export const PHOTO_W = 1080;
export const PHOTO_H = 810;
const SIDE = 44;
const STRIP = 190;

function loadImage(src, crossOrigin) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src.slice(0, 40)}`));
    img.src = src;
  });
}

export async function composeImage({ photo, stickers, moodData }) {
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_W + SIDE * 2;
  canvas.height = PHOTO_H + SIDE + STRIP;
  const ctx = canvas.getContext("2d");

  // A white instant photo, as on screen (DESIGN.md, Print).
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(await loadImage(photo), SIDE, SIDE, PHOTO_W, PHOTO_H);

  const skipped = [];
  ctx.save();
  ctx.beginPath();
  ctx.rect(SIDE, SIDE, PHOTO_W, PHOTO_H);
  ctx.clip();
  for (const s of stickers) {
    let img;
    try {
      img = await loadImage(s.src, s.kind === "giphy");
    } catch {
      skipped.push(s.label);
      continue;
    }
    const w = s.w * PHOTO_W;
    const h = w * s.aspect;
    ctx.save();
    ctx.translate(SIDE + s.x * PHOTO_W, SIDE + s.y * PHOTO_H);
    ctx.rotate((s.rot * Math.PI) / 180);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.restore();

  if (moodData) {
    try {
      await document.fonts?.load("400 70px 'Anton'");
      await document.fonts?.load("700 40px 'Caveat'");
    } catch {
      /* fall back to the system font */
    }
    const textY = SIDE + PHOTO_H + STRIP / 2;
    ctx.fillStyle = "#000000";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = "400 72px 'Anton', Impact, sans-serif";
    const label = `${moodData.emoji} ${String(moodData.moodLabel).toUpperCase()}`;
    ctx.fillText(label, SIDE + 8, textY - 14, PHOTO_W - 220);
    ctx.font = "700 40px 'Caveat', 'Comic Sans MS', cursive";
    ctx.fillStyle = "#3A3A3A";
    ctx.fillText(`Feeling ${moodData.mood}, ${moodData.intensity} out of 10`, SIDE + 10, textY + 44, PHOTO_W - 220);
    ctx.textAlign = "right";
    ctx.font = "400 32px 'Anton', Impact, sans-serif";
    ctx.fillStyle = "#FF5B1F";
    ctx.fillText("MOOD SCANNER*", SIDE + PHOTO_W - 8, textY + 44);
  }

  let blob;
  try {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  } catch {
    blob = null; // a sticker image without CORS makes the canvas unreadable
  }
  return { blob, skipped };
}

export function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = name;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// The side-by-side picture: your photo, the meme, the match and the reasons.
export async function composeCompare({ photo, meme, pct, reasons }) {
  const W = 1600;
  const H = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  try {
    await document.fonts?.load("400 80px 'Anton'");
    await document.fonts?.load("700 40px 'Caveat'");
  } catch {
    /* system fonts */
  }
  ctx.fillStyle = "#EFEBE3";
  ctx.fillRect(0, 0, W, H);

  const box = (x, img, label, rot, fallback) => {
    ctx.save();
    ctx.translate(x + 330, 470);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.fillStyle = "#000";
    ctx.fillRect(-318, -318, 660, 700);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-330, -330, 660, 700);
    ctx.fillStyle = "#D9D3C7";
    ctx.fillRect(-290, -290, 580, 580);
    if (img) {
      const s = Math.min(580 / img.width, 580 / img.height);
      const w = img.width * s;
      const h = img.height * s;
      if (fallback === "cover") {
        const c = Math.max(580 / img.width, 580 / img.height);
        ctx.save();
        ctx.beginPath();
        ctx.rect(-290, -290, 580, 580);
        ctx.clip();
        ctx.drawImage(img, -img.width * c / 2, -img.height * c / 2, img.width * c, img.height * c);
        ctx.restore();
      } else {
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      }
    } else {
      ctx.fillStyle = "#000";
      ctx.font = "400 44px 'Anton', Impact, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, 0, 10, 540);
    }
    ctx.fillStyle = "#000";
    ctx.textAlign = "center";
    ctx.font = "400 54px 'Anton', Impact, sans-serif";
    ctx.fillText(label.toUpperCase(), 0, 350, 600);
    ctx.restore();
  };

  const load = (src, cors) =>
    new Promise((resolve) => {
      const img = new Image();
      if (cors) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const you = await load(photo, false);
  const memeImg = meme?.src ? await load(meme.src, !meme.src.startsWith("data:")) : null;
  box(70, you, "You", -3, "cover");
  box(870, memeImg, meme?.label || "Meme", 3, "contain");

  // the match badge between them
  ctx.save();
  ctx.translate(W / 2, 470);
  ctx.rotate(-0.08);
  ctx.fillStyle = "#D8F26A";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.font = "400 76px 'Anton', Impact, sans-serif";
  ctx.fillText(`${pct}%`, 0, 18);
  ctx.font = "700 34px 'Caveat', 'Comic Sans MS', cursive";
  ctx.fillText("match", 0, 62);
  ctx.restore();

  ctx.fillStyle = "#000";
  ctx.textAlign = "left";
  ctx.font = "700 40px 'Caveat', 'Comic Sans MS', cursive";
  const why = reasons.length ? `Both show ${reasons.map((r) => r.label).join(", ")}` : "Matched on expression";
  ctx.fillText(why, 80, 950, W - 160);
  ctx.textAlign = "right";
  ctx.font = "400 30px 'Anton', Impact, sans-serif";
  ctx.fillText("MOOD SCANNER*", W - 70, 64);

  let blob = null;
  try {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  } catch {
    blob = null;
  }
  return { blob, memeSaved: Boolean(memeImg) };
}
