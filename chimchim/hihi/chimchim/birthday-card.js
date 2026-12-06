export const letter = Object.freeze({
  title: "Gửi Chimai - chim lợn",
  paragraphs: Object.freeze([
    "Uầy thế là bạn t 18 tuổi rồi cơ ạ, kinh nhỉ.",
    "Thôi thì lời ít lòng nhiều, chúc bạn tuổi 18 vạn sự như ý, vạn điều hanh thông, tài vận thì thuận buồm xuôi gió, mà tình duyên thì không có từ lận đận.",
    "Hề hề, hi vọng chim cu thích con game t tự dựng từ A đến Z nhá !",
    "Năm sau t lại đến ăn sinh nhật chim cu",
  ]),
  signature: "From Ánh Ngọc đẹp zai",
});

const WIDTH = 1080;
const HEIGHT = 1350;
export const CARD_FONT = '"Chimchim Noto Serif", serif';
const FONT_DIRECTORY = "./assets/production/fonts/";
const PAPER = "#fff8e9";
const INK = "#4d292f";
const BURGUNDY = "#702a3e";
const GOLD = "#a6783e";
let cardBackground;
let cardFonts;

export function loadCardFonts() {
  if (!cardFonts) {
    cardFonts = Promise.all(["regular", "italic"].map(style => {
      const url = new URL(FONT_DIRECTORY + "noto-serif-" + style + ".ttf", import.meta.url);
      const face = new FontFace("Chimchim Noto Serif", `url("${url.href}")`, {
        style: style === "regular" ? "normal" : "italic",
      });
      return face.load();
    })).then(faces => {
      for (const face of faces) document.fonts.add(face);
    }).catch(() => {
      cardFonts = undefined;
      throw Error("Không tải được phông chữ thiệp. Hãy thử lại.");
    });
  }
  return cardFonts;
}

export function setCardBackground(image) {
  if (image.width !== WIDTH || image.height !== HEIGHT) throw Error("Kích thước nền thiệp không hợp lệ");
  cardBackground = image;
}

function wrap(ctx, text, width) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function sprig(ctx, x, y, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(36, 7, 100, -26);
  ctx.stroke();
  for (const [left, top, angle] of [[23, 0, -.65], [44, -5, .4], [67, -15, -.75], [86, -21, .1]]) {
    ctx.beginPath();
    ctx.ellipse(left, top - 3, 9, 3, angle, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function flourish(ctx, x, y) {
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 124, y);
  ctx.lineTo(x - 15, y);
  ctx.moveTo(x + 15, y);
  ctx.lineTo(x + 124, y);
  ctx.moveTo(x, y - 8);
  ctx.lineTo(x + 8, y);
  ctx.lineTo(x, y + 8);
  ctx.lineTo(x - 8, y);
  ctx.closePath();
  ctx.stroke();
}

export function paintLetter(canvas, reveal = 3) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  if (cardBackground) {
    ctx.drawImage(cardBackground, 0, 0, WIDTH, HEIGHT);
  } else {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = BURGUNDY;
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, WIDTH - 68, HEIGHT - 68);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.strokeRect(49, 49, WIDTH - 98, HEIGHT - 98);
    sprig(ctx, 85, 142, -.49);
    sprig(ctx, WIDTH - 85, HEIGHT - 142, Math.PI - .49);
  }

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  ctx.fillStyle = BURGUNDY;
  ctx.font = "italic 60px " + CARD_FONT;
  ctx.fillText(letter.title, 540, 225);
  flourish(ctx, 540, 293);

  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "36px " + CARD_FONT;
  const left = 119;
  const paragraphs = letter.paragraphs.map(p => wrap(ctx, p, WIDTH - left * 2));
  let lineBaseline = 400;
  for (const lines of paragraphs) {
    for (const line of lines) {
      if (reveal >= 2) ctx.fillText(line, left, lineBaseline);
      lineBaseline += 54;
    }
    lineBaseline += 32;
  }

  ctx.textAlign = "right";
  ctx.fillStyle = BURGUNDY;
  ctx.font = "italic 40px " + CARD_FONT;
  if (reveal >= 3) ctx.fillText(letter.signature, WIDTH - left, Math.max(1020, lineBaseline + 29));
}

export function cardCanvas({ preview = false, reveal = 3 } = {}) {
  const canvas = document.createElement("canvas");
  const scale = preview ? 0.5 : 1;
  canvas.width = WIDTH * scale;
  canvas.height = HEIGHT * scale;
  paintLetter(canvas, reveal);
  return canvas;
}
