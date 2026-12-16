import { WEDDING_DETAILS as W } from "../constants";

// Card is designed on a 1000 x 1414 grid (A4 ratio) and drawn at any resolution.
export const CARD_W = 1000;
export const CARD_H = 1414;

const DISPLAY = '"Rozha One", "Tiro Devanagari Hindi", serif';
const BODY = '"Mukta", "Noto Sans Devanagari", sans-serif';
const MAROON = "#6b1228";
const GOLD = "#b8862f";
const INK = "#3d2a24";

export async function loadCardFonts(extraText = "") {
  if (!document.fonts) return;
  const sample = Object.values(W).join(" ") + extraText + "Abc123 सप्रेम आमंत्रित संग";
  await Promise.allSettled([
    document.fonts.load('40px "Rozha One"', sample),
    document.fonts.load('400 30px "Mukta"', sample),
    document.fonts.load('600 30px "Mukta"', sample),
  ]);
  await document.fonts.ready;
}

function wrap(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of String(text).split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const test = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    if (line) lines.push(line);
  }
  return lines;
}

// Draws one line, shrinking the font until it fits
function fit(ctx, text, y, size, family, color, maxWidth = 660, weight = 400) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${family}`;
    s -= 2;
  } while (ctx.measureText(text).width > maxWidth && s > 14);
  ctx.fillStyle = color;
  ctx.fillText(text, CARD_W / 2, y);
}

function archPath(ctx, inset) {
  const l = 90 + inset, r = CARD_W - 90 - inset, top = 130 + inset, shoulder = 420, bottom = CARD_H - 70 - inset;
  ctx.beginPath();
  ctx.moveTo(l, bottom);
  ctx.lineTo(l, shoulder);
  ctx.bezierCurveTo(l, shoulder - 150, l + 140, top + 120, l + 230, top + 80);
  ctx.quadraticCurveTo(CARD_W / 2 - 60, top + 55, CARD_W / 2, top);
  ctx.quadraticCurveTo(CARD_W / 2 + 60, top + 55, r - 230, top + 80);
  ctx.bezierCurveTo(r - 140, top + 120, r, shoulder - 150, r, shoulder);
  ctx.lineTo(r, bottom);
  ctx.closePath();
}

function flower(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * radius * 0.6, y + Math.sin(a) * radius * 0.6, radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ffd36b";
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

function garland(ctx) {
  const colors = ["#f29a1f", "#f7c032"];
  // swags along the top
  for (let s = 0; s < 4; s++) {
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      flower(ctx, s * 250 + t * 250, 18 + Math.sin(t * Math.PI) * 48, 15, colors[i % 2]);
    }
  }
  // hanging strings at the sides
  [[30, 9], [68, 5], [932, 5], [970, 9]].forEach(([x, count]) => {
    for (let i = 0; i < count; i++) flower(ctx, x, 45 + i * 30, 13, colors[i % 2]);
  });
}

function divider(ctx, y) {
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, y); ctx.lineTo(470, y);
  ctx.moveTo(530, y); ctx.lineTo(680, y);
  ctx.stroke();
  ctx.save();
  ctx.translate(CARD_W / 2, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = GOLD;
  ctx.fillRect(-9, -9, 18, 18);
  ctx.restore();
}

export function drawCard(canvas, { name = "Guest", address = "" } = {}, scale = 1) {
  canvas.width = Math.round(CARD_W * scale);
  canvas.height = Math.round(CARD_H * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const bg = ctx.createRadialGradient(500, 500, 100, 500, 700, 950);
  bg.addColorStop(0, "#8a1c36");
  bg.addColorStop(1, "#3f0716");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  archPath(ctx, 0);
  ctx.fillStyle = "#fcf6ea";
  ctx.fill();
  ctx.strokeStyle = "#e3b95b";
  ctx.lineWidth = 8;
  ctx.stroke();
  archPath(ctx, 18);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  garland(ctx);

  fit(ctx, W.blessing, 320, 34, BODY, GOLD, 500, 600);
  fit(ctx, W.groom, 445, 100, DISPLAY, MAROON);
  fit(ctx, "संग", 505, 34, BODY, GOLD);
  fit(ctx, W.bride, 615, 100, DISPLAY, MAROON);
  divider(ctx, 660);

  ctx.font = `400 29px ${BODY}`;
  ctx.fillStyle = INK;
  let y = 718;
  wrap(ctx, W.message, 540).slice(0, 3).forEach((line) => {
    ctx.fillText(line, 500, y);
    y += 44;
  });

  y = Math.max(y + 35, 840);
  fit(ctx, W.date, y, 46, DISPLAY, MAROON);
  fit(ctx, W.time, y + 52, 32, BODY, INK);
  fit(ctx, W.venue, y + 118, 36, BODY, INK, 660, 600);
  fit(ctx, W.city, y + 160, 29, BODY, INK);
  divider(ctx, y + 200);

  fit(ctx, "सप्रेम आमंत्रित", y + 252, 27, BODY, GOLD, 600, 600);
  fit(ctx, name, y + 308, 48, DISPLAY, MAROON, 700);

  if (address.trim()) {
    let size = 27, lines;
    do {
      ctx.font = `400 ${size}px ${BODY}`;
      lines = wrap(ctx, address.trim(), 660);
      size -= 1;
    } while (lines.length > 3 && size > 18);
    ctx.fillStyle = INK;
    lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, 500, y + 348 + i * (size + 8)));
  }
  return canvas;
}
