// EyeScan AI — on-device visual metrics (NOT medical diagnosis).
// Pure functions so they can be unit-tested in Node.

export function centerCropRect(w, h, zoom = 0.62) {
  if (!(w > 0) || !(h > 0)) throw new Error("bad dimensions");
  const side = Math.max(1, Math.floor(Math.min(w, h) * Math.min(1, Math.max(0.2, zoom))));
  return { x: Math.floor((w - side) / 2), y: Math.floor((h - side) / 2), width: side, height: side };
}

// data: Uint8ClampedArray RGBA. Returns visual-quality metrics 0..100.
export function analyzePixels(data, w, h) {
  if (!data || data.length < w * h * 4) throw new Error("bad pixel data");
  let n = 0, lum = 0, rSum = 0, gSum = 0, bSum = 0;
  let bright = 0, redBright = 0, dark = 0;
  const gray = new Float32Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    gray[p] = y; lum += y; rSum += r; gSum += g; bSum += b; n++;
    if (y > 150) { bright++; if (r > g + 18 && r > b + 18) redBright++; }
    if (y < 45) dark++;
  }
  // sharpness: mean absolute gradient
  let grad = 0, gn = 0;
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const p = y * w + x;
    grad += Math.abs(gray[p] - gray[p + 1]) + Math.abs(gray[p] - gray[p + w]); gn++;
  }
  const brightness = lum / n;
  const rednessRatio = bright ? redBright / bright : 0;
  const darkRatio = dark / n;
  const sharpnessRaw = gn ? grad / gn : 0;
  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  return {
    brightness: Math.round(brightness),
    lightScore: clamp(100 - Math.abs(brightness - 135) * 0.9),
    redness: clamp(rednessRatio * 260),
    sharpness: clamp(sharpnessRaw * 7),
    darkRatio: Math.round(darkRatio * 100),
    avgColor: { r: Math.round(rSum / n), g: Math.round(gSum / n), b: Math.round(bSum / n) },
  };
}

export function compareMetrics(a, b) {
  const d = (k) => (b?.[k] ?? 0) - (a?.[k] ?? 0);
  return { brightness: d("brightness"), redness: d("redness"), sharpness: d("sharpness"), lightScore: d("lightScore") };
}

export function nextMonthlyReminder(fromISO) {
  const d = new Date(fromISO);
  if (isNaN(d)) throw new Error("bad date");
  const n = new Date(d); n.setMonth(n.getMonth() + 1);
  return n.toISOString();
}

export function reminderDue(lastISO, nowISO = new Date().toISOString()) {
  if (!lastISO) return true;
  return new Date(nowISO) >= new Date(nextMonthlyReminder(lastISO));
}
