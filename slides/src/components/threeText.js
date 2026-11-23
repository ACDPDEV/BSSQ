import * as THREE from "three";

function shade(hex, amt) {
  const n = hex.replace("#", "");
  const v = n.length === 3 ? n.split("").map((c) => c + c).join("") : n;
  const out = [0, 2, 4].map((i) => {
    const c = Math.min(255, Math.max(0, parseInt(v.slice(i, i + 2), 16) + amt));
    return c.toString(16).padStart(2, "0");
  });
  return "#" + out.join("");
}
export function jellyNumberTexture(value, { bg = "#AECBFF", px = 256 } = {}) {
  const c = document.createElement("canvas");
  c.width = px;
  c.height = px;
  const g = c.getContext("2d");
  const label = String(value);
  const family = `"Arial Rounded MT Bold", "Helvetica Rounded", "Nunito", "DejaVu Sans", sans-serif`;
  let size = Math.floor(px * 0.6);
  const widthOf = (sz) => {
    g.font = `900 ${sz}px ${family}`;
    return g.measureText(label).width;
  };
  size = Math.floor((size * px * 0.6) / Math.max(1, widthOf(size)));
  g.font = `900 ${size}px ${family}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.miterLimit = 2;
  const cx = px / 2;
  const cy = px / 2 + size * 0.04;
  const edge = Math.floor(size * 0.16);
  g.save();
  g.shadowColor = "rgba(26,35,51,0.35)";
  g.shadowBlur = Math.floor(px * 0.03);
  g.shadowOffsetY = Math.floor(px * 0.012);
  g.strokeStyle = "#FFFFFF";
  g.lineWidth = edge * 2.7;
  g.strokeText(label, cx, cy);
  g.restore();
  const body = g.createLinearGradient(0, cy - size * 0.45, 0, cy + size * 0.45);
  body.addColorStop(0, shade(bg, 48));
  body.addColorStop(0.5, shade(bg, 8));
  body.addColorStop(1, shade(bg, -30));
  g.strokeStyle = body;
  g.lineWidth = edge * 1.45;
  g.strokeText(label, cx, cy);
  g.fillStyle = body;
  g.fillText(label, cx, cy);
  g.globalCompositeOperation = "source-atop";
  const shadeLow = g.createLinearGradient(0, cy, 0, cy + size * 0.5);
  shadeLow.addColorStop(0, "rgba(0,0,0,0)");
  shadeLow.addColorStop(1, "rgba(0,0,0,0.18)");
  g.fillStyle = shadeLow;
  g.fillRect(0, 0, px, px);
  g.fillStyle = "rgba(255,255,255,0.95)";
  g.beginPath();
  g.ellipse(cx - size * 0.2, cy - size * 0.3, size * 0.055, size * 0.1, 0.35, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(cx - size * 0.26, cy + size * 0.05, size * 0.028, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = "source-over";
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}


export function woodBlockTexture(value, { base = "#FFB020", px = 256 } = {}) {
  const c = document.createElement("canvas");
  c.width = px;
  c.height = px;
  const g = c.getContext("2d");
  g.fillStyle = shade(base, 12);
  g.fillRect(0, 0, px, px);
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 46; i++) {
    const y0 = rnd() * px;
    g.strokeStyle = `rgba(120,72,20,${0.05 + rnd() * 0.09})`;
    g.lineWidth = 1 + rnd() * 2.5;
    g.beginPath();
    g.moveTo(-10, y0);
    for (let x = 0; x <= px + 10; x += 32) {
      g.lineTo(x, y0 + Math.sin(x * 0.05 + i) * 4 * rnd());
    }
    g.stroke();
  }
  for (let i = 0; i < 2; i++) {
    const kx = px * (0.2 + rnd() * 0.6);
    const ky = px * (0.2 + rnd() * 0.6);
    g.strokeStyle = "rgba(120,72,20,0.18)";
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(kx, ky, 8 + rnd() * 8, 5 + rnd() * 5, rnd(), 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = shade(base, -52);
  g.lineWidth = Math.floor(px * 0.055);
  g.lineJoin = "round";
  g.strokeRect(px * 0.045, px * 0.045, px * 0.91, px * 0.91);
  g.strokeStyle = "rgba(255,255,255,0.5)";
  g.lineWidth = Math.floor(px * 0.014);
  g.strokeRect(px * 0.1, px * 0.1, px * 0.8, px * 0.8);
  const label = String(value);
  const family = `"Arial Rounded MT Bold", "Helvetica Rounded", "DejaVu Sans", sans-serif`;
  let size = Math.floor(px * 0.52);
  g.font = `900 ${size}px ${family}`;
  const w = g.measureText(label).width;
  if (w > px * 0.6) size = Math.floor((size * px * 0.6) / w);
  g.font = `900 ${size}px ${family}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#1A2333";
  g.fillText(label, px / 2, px / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function glowTexture(px = 128) {
  const c = document.createElement("canvas");
  c.width = px;
  c.height = px;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(px / 2, px / 2, 0, px / 2, px / 2, px / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, px, px);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}



export function rubberTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "#4A5568";
  g.fillRect(0, 0, 128, 64);
  for (let cx = -32; cx < 160; cx += 64) {
    g.strokeStyle = "#333C4B";
    g.lineWidth = 7;
    g.lineJoin = "miter";
    g.beginPath();
    g.moveTo(cx, 6);
    g.lineTo(cx + 16, 32);
    g.lineTo(cx, 58);
    g.stroke();
    g.strokeStyle = "#5B6B82";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx + 5, 8);
    g.lineTo(cx + 19, 32);
    g.lineTo(cx + 5, 56);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.x = 10;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function tapeBoxTexture(value, { base = "#FFB020", px = 256 } = {}) {
  const c = document.createElement("canvas");
  c.width = px;
  c.height = px;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, px);
  grad.addColorStop(0, shade(base, 22));
  grad.addColorStop(1, shade(base, -14));
  g.fillStyle = grad;
  g.fillRect(0, 0, px, px);
  const bandX = px * 0.33;
  const bandW = px * 0.34;
  g.fillStyle = "rgba(245,239,224,0.92)";
  g.fillRect(bandX, 0, bandW, px);
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.fillRect(bandX + bandW * 0.18, 0, bandW * 0.2, px);
  g.fillStyle = "rgba(120,100,70,0.5)";
  g.fillRect(bandX, 0, 3, px);
  g.fillRect(bandX + bandW - 3, 0, 3, px);
  const label = String(value);
  const family = `"Arial Rounded MT Bold", "Helvetica Rounded", "DejaVu Sans", sans-serif`;
  let size = Math.floor(px * 0.26);
  g.font = `900 ${size}px ${family}`;
  const w = g.measureText(label).width;
  if (w > px * 0.5) size = Math.floor((size * px * 0.5) / w);
  g.font = `900 ${size}px ${family}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#1A2333";
  g.fillText(label, px / 2, px / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function numberTexture(n, { bg = "#1A2333", fg = "#ffffff", size = 128 } = {}) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, size, size);
  g.fillStyle = fg;
  g.font = `800 ${Math.floor(size * 0.52)}px ui-monospace, SFMono-Regular, Consolas, monospace`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(String(n), size / 2, size / 2 + Math.floor(size * 0.03));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function labelTexture(n, { size = 160 } = {}) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.font = `800 ${Math.floor(size * 0.5)}px ui-monospace, SFMono-Regular, Consolas, monospace`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = Math.floor(size * 0.1);
  g.strokeStyle = "#ffffff";
  g.strokeText(String(n), size / 2, size / 2 + Math.floor(size * 0.03));
  g.fillStyle = "#1A2333";
  g.fillText(String(n), size / 2, size / 2 + Math.floor(size * 0.03));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
