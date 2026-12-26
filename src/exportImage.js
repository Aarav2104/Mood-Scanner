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
      await document.fonts?.load("700 64px 'Bricolage Grotesque'");
    } catch {
      /* fall back to the system font */
    }
    const textY = SIDE + PHOTO_H + STRIP / 2;
    ctx.fillStyle = "#1B2333";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = "700 64px 'Bricolage Grotesque', 'Helvetica Neue', Arial, sans-serif";
    const label = `${moodData.emoji} ${moodData.moodLabel}`;
    ctx.fillText(label, SIDE + 8, textY - 14, PHOTO_W - 220);
    ctx.font = "400 30px 'Atkinson Hyperlegible', 'Helvetica Neue', Arial, sans-serif";
    ctx.fillStyle = "#5B6475";
    ctx.fillText(`Feeling ${moodData.mood}, ${moodData.intensity} out of 10`, SIDE + 10, textY + 44, PHOTO_W - 220);
    ctx.textAlign = "right";
    ctx.font = "400 26px 'Atkinson Hyperlegible', 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText("Mood Scanner", SIDE + PHOTO_W - 8, textY + 44);
  }

  let blob;
  try {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  } catch {
    blob = null; // a sticker image without CORS makes the canvas unreadable
  }
  return { blob, skipped };
}
