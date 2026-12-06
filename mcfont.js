// Draws text with the real Minecraft font (ascii.png from the game jar, see font.js)
const MCF = { ready: false, glyphs: {}, scale: 1 };
try {
  const prov = FONT_JSON.providers.find(p => p.type === 'bitmap' && /ascii\.png$/.test(p.file));
  const img = new Image();
  img.onload = () => {
    const rows = prov.chars, cw = img.width / 16, chh = img.height / rows.length;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data;
    const scale = (prov.height || 8) / chh;
    rows.forEach((row, ry) => [...row].forEach((ch, rx) => {
      if (ch === '\u0000') return;
      let w = 0; const px = [];
      for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) {
        if (d[((ry * chh + y) * img.width + rx * cw + x) * 4 + 3] > 0) { px.push([x, y]); if (x + 1 > w) w = x + 1; }
      }
      MCF.glyphs[ch] = { px, adv: Math.floor(0.5 + w * scale) + 1 };
    }));
    MCF.glyphs[' '] = { px: [], adv: 4 };
    MCF.scale = scale; MCF.ready = true;
  };
  img.src = 'data:image/png;base64,' + FONT_B64.replace(/-----[^-]+-----|\s/g, '');
} catch (err) { console.warn('Minecraft font not loaded, run make_font.bat', err); }

function mcWidth(s, bold) {
  let w = 0;
  for (const ch of String(s)) { const gl = MCF.glyphs[ch]; w += (gl ? gl.adv : 6) + (bold ? 1 : 0); }
  return w;
}
// u = screen pixels per GUI pixel
function mcRun(g, s, X, Y, u, col, bold) {
  g.fillStyle = col;
  const p = u * MCF.scale, q = Math.max(1, Math.ceil(p));
  let x = 0;
  for (const ch of String(s)) {
    const gl = MCF.glyphs[ch];
    if (!gl) { x += 6 + (bold ? 1 : 0); continue; }
    for (const [a, b] of gl.px) {
      g.fillRect(Math.round(X + x * u + a * p), Math.round(Y + b * p), q, q);
      if (bold) g.fillRect(Math.round(X + (x + 1) * u + a * p), Math.round(Y + b * p), q, q);
    }
    x += gl.adv + (bold ? 1 : 0);
  }
}
function mcShadow(c) {
  const n = String(c).match(/[\d.]+/g).map(Number);
  return `rgba(${Math.floor(n[0] / 4)},${Math.floor(n[1] / 4)},${Math.floor(n[2] / 4)},${n[3] === undefined ? 1 : n[3]})`;
}
