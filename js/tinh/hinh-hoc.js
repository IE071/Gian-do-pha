// Hình học phẳng dùng chung, điểm là { x, y }.

/** Điểm gần p nhất trên đoạn q–r: { x, y, t (0 ở q, 1 ở r), d (khoảng cách) }. */
export function chieuLenDoan(p, q, r) {
  const dx = r.x - q.x;
  const dy = r.y - q.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.min(1, Math.max(0, ((p.x - q.x) * dx + (p.y - q.y) * dy) / l2)) : 0;
  const x = q.x + t * dx;
  const y = q.y + t * dy;
  return { x, y, t, d: Math.hypot(p.x - x, p.y - y) };
}

export function trongDaGiac(p, dg) {
  let trong = false;
  for (let i = 0, j = dg.length - 1; i < dg.length; j = i++) {
    const a = dg[i];
    const b = dg[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) trong = !trong;
  }
  return trong;
}

/** Khoảng cách tới biên, dương khi ở trong, âm khi ở ngoài. */
export function sauTrongDaGiac(p, dg) {
  let d = Infinity;
  for (let i = 0; i < dg.length; i++) d = Math.min(d, chieuLenDoan(p, dg[i], dg[(i + 1) % dg.length]).d);
  return trongDaGiac(p, dg) ? d : -d;
}

export function dienTich(dg) {
  let s = 0;
  for (let i = 0; i < dg.length; i++) {
    const a = dg[i];
    const b = dg[(i + 1) % dg.length];
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}

/** Tích có hướng (q−p) × (r−p). */
export const cheo = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);

/** Cắt đoạn thẳng theo khung { x0, y0, x1, y1 }, null nếu nằm ngoài hẳn. */
export function catDoan(p, q, k) {
  let t0 = 0;
  let t1 = 1;
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  for (const [d, c] of [[-dx, p.x - k.x0], [dx, k.x1 - p.x], [-dy, p.y - k.y0], [dy, k.y1 - p.y]]) {
    if (d === 0) {
      if (c < 0) return null;
    } else if (d < 0) t0 = Math.max(t0, c / d);
    else t1 = Math.min(t1, c / d);
  }
  if (t0 > t1) return null;
  return [
    { x: p.x + t0 * dx, y: p.y + t0 * dy, biCat: t0 > 0 },
    { x: p.x + t1 * dx, y: p.y + t1 * dy, biCat: t1 < 1 },
  ];
}

/** Cắt đa giác theo khung chữ nhật (Sutherland–Hodgman). */
export function catDaGiac(dg, k) {
  const canh = [
    [(p) => p.x - k.x0], [(p) => k.x1 - p.x], [(p) => p.y - k.y0], [(p) => k.y1 - p.y],
  ];
  let kq = dg;
  for (const [f] of canh) {
    const vao = kq;
    kq = [];
    for (let i = 0; i < vao.length; i++) {
      const p = vao[i];
      const q = vao[(i + 1) % vao.length];
      const fp = f(p);
      const fq = f(q);
      if (fp >= 0) kq.push(p);
      if (fp >= 0 !== fq >= 0) {
        const t = fp / (fp - fq);
        kq.push({ x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) });
      }
    }
    if (!kq.length) return [];
  }
  return kq;
}

/** Chỗ rộng nhất trong đa giác để đặt nhãn: { x, y, d }. */
export function choRongNhat(dg) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of dg) {
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
    y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
  }
  let tot = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, d: -Infinity };
  let buocX = (x1 - x0) / 12;
  let buocY = (y1 - y0) / 12;
  const thu = (x, y) => {
    const d = sauTrongDaGiac({ x, y }, dg);
    if (d > tot.d) tot = { x, y, d };
  };
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) thu(x0 + i * buocX, y0 + j * buocY);
  for (let lan = 0; lan < 4; lan++) {
    buocX /= 3;
    buocY /= 3;
    const { x, y } = tot;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) thu(x + i * buocX, y + j * buocY);
  }
  return tot;
}
