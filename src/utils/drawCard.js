import { WEDDING_DETAILS as W } from "../constants";

// Card is designed on a 1000 x 1414 grid (A4 ratio) and drawn at any resolution.
export const CARD_W = 1000;
export const CARD_H = 1414;

const DISPLAY = '"Rozha One", "Tiro Devanagari Hindi", serif';
const BODY = '"Mukta", "Noto Sans Devanagari", sans-serif';
const MAROON = "#7b202d";
const GREEN = "#648b3b";
const GOLD = "#b8862f";
const INK = "#49362b";

export async function loadCardFonts(extraText = "") {
  if (!document.fonts) return;
  const sample = JSON.stringify(W) + extraText + "Abc123 सप्रेम आमंत्रित संग";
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

function divider(ctx, y, width = 300) {
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CARD_W / 2 - width / 2, y);
  ctx.lineTo(CARD_W / 2 + width / 2, y);
  ctx.stroke();
  flower(ctx, CARD_W / 2, y, 13, GOLD);
}

function drawFrame(ctx) {
  ctx.fillStyle = "#fbf6df";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 22;
  ctx.strokeRect(16, 16, CARD_W - 32, CARD_H - 32);
  ctx.strokeStyle = "#d9c77f";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, CARD_W - 84, CARD_H - 84);

  for (let i = 0; i < 13; i++) {
    const x = 70 + i * 72;
    flower(ctx, x, 34, 13, i % 2 ? "#c84c44" : GREEN);
    flower(ctx, x, CARD_H - 34, 13, i % 2 ? GREEN : "#c84c44");
  }
  for (const x of [34, CARD_W - 34]) {
    for (let y = 110; y < CARD_H - 80; y += 86) {
      flower(ctx, x, y, 11, y % 2 ? GREEN : "#c84c44");
    }
  }
}

// ---- Decorations (all drawn by code) ----
function swastik(ctx, x, y, s, color = MAROON) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.16;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -s);
    ctx.lineTo(s * 0.6, -s);
    ctx.stroke();
    ctx.rotate(Math.PI / 2);
  }
  ctx.fillStyle = GOLD;
  for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    ctx.beginPath();
    ctx.arc(dx * s * 0.45, dy * s * 0.45, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function kalash(ctx, x, y, s, color = MAROON) {
  ctx.save();
  ctx.translate(x, y);
  // mango leaves
  ctx.fillStyle = GREEN;
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.save();
    ctx.translate(0, -s * 0.62);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.28, s * 0.09, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // coconut
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(0, -s * 0.62, s * 0.2, 0, Math.PI * 2);
  ctx.fill();
  // pot
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, -s * 0.5);
  ctx.lineTo(s * 0.22, -s * 0.5);
  ctx.lineTo(s * 0.17, -s * 0.38);
  ctx.bezierCurveTo(s * 0.6, -s * 0.3, s * 0.55, s * 0.4, s * 0.2, s * 0.5);
  ctx.lineTo(-s * 0.2, s * 0.5);
  ctx.bezierCurveTo(-s * 0.55, s * 0.4, -s * 0.6, -s * 0.3, -s * 0.17, -s * 0.38);
  ctx.closePath();
  ctx.fill();
  // base + gold bands + dots
  ctx.fillRect(-s * 0.26, s * 0.5, s * 0.52, s * 0.1);
  ctx.strokeStyle = "#ffd36b";
  ctx.lineWidth = Math.max(2, s * 0.04);
  ctx.beginPath();
  ctx.moveTo(-s * 0.3, -s * 0.1);
  ctx.quadraticCurveTo(0, s * 0.05, s * 0.3, -s * 0.1);
  ctx.stroke();
  ctx.fillStyle = "#ffd36b";
  for (const dx of [-0.2, 0, 0.2]) {
    ctx.beginPath();
    ctx.arc(s * dx, s * 0.22, s * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Sagging garland of flowers hung across the top of the card
function garland(ctx, y = 72, sag = 20) {
  const x0 = 80;
  const x1 = CARD_W - 80;
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.quadraticCurveTo(CARD_W / 2, y + sag * 2, x1, y);
  ctx.stroke();
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const px = x0 + (x1 - x0) * t;
    const py = y + 2 * sag * t * (1 - t);
    flower(ctx, px, py + 6, 8, i % 3 === 0 ? "#c84c44" : i % 3 === 1 ? "#f0a02c" : "#e8c24a");
  }
}

// Small canopy with two pillars, for the programme page
function mandap(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = MAROON;
  ctx.fillStyle = MAROON;
  ctx.lineWidth = s * 0.05;
  ctx.lineCap = "round";
  // roof
  ctx.beginPath();
  ctx.moveTo(-s * 0.6, -s * 0.35);
  ctx.lineTo(0, -s * 0.7);
  ctx.lineTo(s * 0.6, -s * 0.35);
  ctx.closePath();
  ctx.fill();
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.arc(i * s * 0.11, -s * 0.33, s * 0.05, 0, Math.PI);
    ctx.fillStyle = "#ffd36b";
    ctx.fill();
  }
  ctx.strokeStyle = MAROON;
  for (const px of [-0.5, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(s * px, -s * 0.3);
    ctx.lineTo(s * px, s * 0.5);
    ctx.stroke();
  }
  // havan kund
  ctx.fillStyle = MAROON;
  ctx.fillRect(-s * 0.18, s * 0.32, s * 0.36, s * 0.18);
  ctx.fillStyle = "#e8742c";
  ctx.beginPath();
  ctx.moveTo(-s * 0.08, s * 0.32);
  ctx.quadraticCurveTo(0, s * 0.05, s * 0.08, s * 0.32);
  ctx.fill();
  // couple (simple seated figures)
  for (const [px, c] of [[-0.2, MAROON], [0.2, GREEN]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(s * px, -s * 0.05, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * px, s * 0.17, s * 0.11, s * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Draws one line of text inside wrapped width, centered, returns next y
function para(ctx, text, y, size, family, color, maxWidth, gap, maxLines = 4, weight = 400) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  const lines = wrap(ctx, text, maxWidth).slice(0, maxLines);
  lines.forEach((line, i) => ctx.fillText(line, CARD_W / 2, y + i * gap));
  return y + lines.length * gap;
}

// Page 2: parents, bride & groom details, invitation text
function drawDetailsPage(ctx) {
  garland(ctx);
  kalash(ctx, 92, 150, 44);
  kalash(ctx, CARD_W - 92, 150, 44);
  W.shlokas.forEach((s, i) => fit(ctx, s, 120 + i * 40, 31, BODY, GREEN, 800, 600));
  const introLines = W.intro.split("\n");
  fit(ctx, introLines[0], 255, 30, BODY, MAROON, 800, 600);
  fit(ctx, introLines[1], 298, 30, BODY, INK, 800, 600);
  fit(ctx, W.hosts, 360, 44, DISPLAY, MAROON, 820);
  fit(ctx, W.hostsRelation, 402, 28, BODY, GOLD, 600, 600);
  divider(ctx, 430, 400);

  fit(ctx, W.brideTitle, 505, 58, DISPLAY, MAROON, 720);
  para(ctx, W.brideFamily, 545, 24, BODY, INK, 800, 30, 2, 600);
  para(ctx, W.brideResidence, 615, 22, BODY, INK, 780, 28, 2);

  fit(ctx, "संग", 700, 34, BODY, GOLD, 500, 600);

  fit(ctx, W.groomTitle, 775, 58, DISPLAY, MAROON, 720);
  para(ctx, W.groomFamily, 815, 24, BODY, INK, 800, 30, 2, 600);
  para(ctx, W.groomResidence, 880, 22, BODY, INK, 780, 28, 2);

  fit(ctx, W.inviteHeading, 960, 38, DISPLAY, MAROON, 760);
  para(ctx, W.inviteText, 1005, 26, BODY, INK, 780, 36, 4, 600);

  divider(ctx, 1150, 420);
  fit(ctx, "दर्शनाभिलाषी :-", 1190, 26, BODY, GREEN, 600, 600);
  W.wellWishers.forEach((w, i) => fit(ctx, w, 1228 + i * 31, 25, BODY, INK, 760, 600));
}

// Page 3: programme (karyakram), venue and children's line
function drawProgrammePage(ctx) {
  garland(ctx);
  swastik(ctx, 100, 140, 26);
  swastik(ctx, CARD_W - 100, 140, 26);
  fit(ctx, "वैवाहिक कार्यक्रम", 160, 62, DISPLAY, MAROON, 800);
  divider(ctx, 195, 420);

  const left = 170;
  const right = CARD_W - 170;
  let y = 275;
  for (const { day, events } of W.programme) {
    ctx.textAlign = "center";
    fit(ctx, day, y, 32, BODY, MAROON, 760, 600);
    y += 52;
    for (const [label, time] of events) {
      ctx.font = `600 27px ${BODY}`;
      ctx.fillStyle = INK;
      ctx.textAlign = "left";
      ctx.fillText(label, left, y);
      const labelEnd = left + ctx.measureText(label).width;
      ctx.textAlign = "right";
      ctx.fillText(time, right, y);
      const timeStart = right - ctx.measureText(time).width;
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2;
      ctx.setLineDash([2, 7]);
      ctx.beginPath();
      ctx.moveTo(labelEnd + 14, y - 6);
      ctx.lineTo(timeStart - 14, y - 6);
      ctx.stroke();
      ctx.restore();
      y += 48;
    }
    y += 28;
  }
  ctx.textAlign = "center";

  divider(ctx, y + 10, 500);
  fit(ctx, W.venueTitle, y + 80, 46, DISPLAY, MAROON, 600);
  W.venueLines.forEach((line, i) => fit(ctx, line, y + 135 + i * 46, 34, BODY, INK, 760, 600));

  const by = y + 135 + W.venueLines.length * 46 + 30;
  divider(ctx, by, 420);
  const next = para(ctx, W.childrenLine, by + 55, 25, BODY, INK, 760, 36, 3, 600);
  fit(ctx, W.children, next + 25, 32, DISPLAY, GREEN, 760);
  mandap(ctx, CARD_W / 2, Math.min(next + 130, CARD_H - 150), 90);
}

// page 0 = cover with guest name, 1 = invitation details, 2 = programme
export function drawCard(canvas, { name = "Guest", address = "" } = {}, scale = 1, page = 0) {
  canvas.width = Math.round(CARD_W * scale);
  canvas.height = Math.round(CARD_H * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  drawFrame(ctx);
  if (page === 1) {
    drawDetailsPage(ctx);
    return canvas;
  }
  if (page === 2) {
    drawProgrammePage(ctx);
    return canvas;
  }
  garland(ctx);
  kalash(ctx, 130, 150, 44);
  kalash(ctx, CARD_W - 130, 150, 44);
  swastik(ctx, 110, 232, 26);
  swastik(ctx, CARD_W - 110, 232, 26);
  fit(ctx, W.blessing, 145, 34, BODY, GREEN, 600, 600);
  fit(ctx, "शुभ विवाहोत्सव", 250, 68, DISPLAY, MAROON, 800);
  fit(ctx, W.date, 315, 34, BODY, MAROON, 800, 600);
  fit(ctx, W.time, 355, 27, BODY, INK, 700);
  divider(ctx, 390, 410);

  fit(ctx, W.bride, 485, 68, DISPLAY, MAROON, 720);
  fit(ctx, "संग", 535, 34, BODY, GOLD, 500, 600);
  fit(ctx, W.groom, 620, 68, DISPLAY, MAROON, 720);
  divider(ctx, 655, 300);

  ctx.font = `400 28px ${BODY}`;
  ctx.fillStyle = INK;
  wrap(ctx, W.message, 720).slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, CARD_W / 2, 695 + i * 40);
  });

  fit(ctx, "सप्रेम आमंत्रित", 840, 30, BODY, GREEN, 600, 600);
  fit(ctx, name, 895, 43, DISPLAY, MAROON, 760, 600);
  if (address.trim()) {
    ctx.font = `400 24px ${BODY}`;
    ctx.fillStyle = INK;
    wrap(ctx, address.trim(), 740).slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, CARD_W / 2, 932 + i * 34);
    });
  }

  divider(ctx, 1010, 500);
  fit(ctx, "सादर आमंत्रण", 1060, 28, BODY, GREEN, 600, 600);
  fit(ctx, W.sender, 1110, 34, DISPLAY, MAROON, 760, 600);

  ctx.font = `400 22px ${BODY}`;
  ctx.fillStyle = INK;
  wrap(ctx, W.senderAddress, 760).slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, CARD_W / 2, 1150 + i * 30);
  });
  fit(ctx, `मो.: ${W.senderPhones.join(", ")}`, 1230, 23, BODY, MAROON, 760, 600);
  return canvas;
}
