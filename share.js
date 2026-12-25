/* =========================================================
   share.js ― ストーリー用の結果画像（1080×1920 PNG）
   ・ボタンを押したときだけ、端末の中で作ります。
   ・写真（自分の顔・髪型を変えた画像）は、スイッチをオンにしたときだけ入ります。
   ========================================================= */
(function (global) {
  "use strict";
  const W = 1080, H = 1920, FONT = '"Title Maru", system-ui, -apple-system, "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", Meiryo, sans-serif';
  const PINK = "#ff6bd6", YEL = "#ffe600", PUR = "#a884ff", BLK = "#14112b";
  const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function box(g, x, y, w, h, r, fill, sh) { if (sh) { g.fillStyle = BLK; rr(g, x + sh, y + sh, w, h, r); g.fill(); } rr(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = 8; g.strokeStyle = BLK; g.stroke(); }
  function text(g, t, x, y, size, maxW, w) { const f = () => { g.font = `${w || 900} ${size}px ${FONT}`; }; f(); while (maxW && g.measureText(t).width > maxW && size > 18) { size -= 2; f(); } g.fillText(t, x, y); }
  function stripes(g) { g.fillStyle = "rgba(255,255,255,.28)"; for (let i = -H; i < W; i += 88) { g.beginPath(); g.moveTo(i, H); g.lineTo(i + H, 0); g.lineTo(i + H + 44, 0); g.lineTo(i + 44, H); g.fill(); } }
  function pic(g, im, x, y, w, h, r) {          // 枠いっぱいに切り抜いて描く（上寄せ）
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(w / iw, h / ih);
    g.save(); rr(g, x, y, w, h, r); g.clip(); g.drawImage(im, x + (w - iw * k) / 2, y + (h - ih * k) * 0.25, iw * k, ih * k); g.restore();
    rr(g, x, y, w, h, r); g.lineWidth = 8; g.strokeStyle = BLK; g.stroke();
  }

  async function makePng({ top, type, photo, made, siteName, brand }) {
    if (document.fonts && document.fonts.load) await document.fonts.load('900 60px "Title Maru"', "髪型").catch(() => {});
    const im = photo || await img("./char.webp"); if (!im) throw new Error("image");
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d"); g.lineJoin = "round"; g.textAlign = "center";
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, PINK); bg.addColorStop(1, PUR); g.fillStyle = bg; g.fillRect(0, 0, W, H); stripes(g);
    box(g, 230, 120, 620, 88, 44, "#fff", 8); g.fillStyle = BLK; text(g, siteName, W / 2, 181, 46, 560);
    g.lineWidth = 18; g.strokeStyle = "#fff"; g.font = `900 84px ${FONT}`; g.strokeText("俺に似合う髪型", W / 2, 308); g.fillText("俺に似合う髪型", W / 2, 308);

    // 写真（縦横比はそのまま。切り取らずに枠へ収める）
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, boxH = made ? 1230 : 760, k = Math.min(910 / iw, boxH / ih), w = iw * k, h = ih * k, x0 = (W - w) / 2, y0 = 356 + (boxH - h) / 2;
    if (photo) { box(g, x0 - 12, y0 - 12, w + 24, h + 24, 40, "#fff", 12); pic(g, im, x0, y0, w, h, 30); } else g.drawImage(im, x0, y0, w, h);

    // TOP3
    if (!made) top.forEach((t, i) => {
      const y = [1156, 1334, 1484][i], bh = i ? 126 : 154; box(g, 70, y, 940, bh, 36, i ? "#fff" : YEL, 10); g.fillStyle = BLK;
      text(g, `${i + 1}位`, 156, y + bh / 2 + 18, i ? 46 : 58); text(g, t.style.name, 535, y + bh / 2 + 20, i ? 54 : 70, 540); text(g, t.mark + t.score + "点", 912, y + bh / 2 + 20, i ? 52 : 64, 170);
    });
    box(g, 70, 1636, 940, 100, 50, "#fff", 10); g.fillStyle = BLK; text(g, `顔タイプ：${type}`, W / 2, 1703, 46, 860);
    g.fillStyle = "#fff"; g.lineWidth = 12; g.strokeStyle = BLK; g.font = `900 42px ${FONT}`; g.strokeText(brand, W / 2, 1806); g.fillText(brand, W / 2, 1806);
    g.fillStyle = BLK; text(g, made ? "※画像はAIで作ったイメージです" : "※点数は似合いやすさの目安です", W / 2, 1854, 24, 0, 700);
    const blob = await new Promise((ok, ng) => cv.toBlob((x) => x ? ok(x) : ng(new Error("png")), "image/png"));
    cv.width = cv.height = 0; return blob;
  }
  global.HairShare = { makePng };
})(window);
