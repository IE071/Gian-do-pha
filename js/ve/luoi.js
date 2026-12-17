// Lưới phần trăm, số trên cạnh và tên trục. Bước lưới tự đổi theo độ phóng.
import { s } from '../giao-dien/dom.js';
import { duongLuoi, hoLuoi, sangThanhPhan } from '../tinh/toa-do.js';
import { catDoan } from '../tinh/hinh-hoc.js';
import { vietSo } from '../tinh/lam-tron.js';
import { CHU, doChu } from './nhan.js';

const BUOC = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20];
const MUC_PHU = '#4f5b58';
const chiaHet = (x, y) => Math.abs(x / y - Math.round(x / y)) < 1e-6;

/** Khoảng % của chất ở đỉnh viTri đang nằm trong khung nhìn. */
function khoangThay(tg, kn, khung, viTri) {
  const goc = [[khung.x0, khung.y0], [khung.x1, khung.y0], [khung.x0, khung.y1], [khung.x1, khung.y1]]
    .map(([x, y]) => sangThanhPhan(tg, kn.ve({ x, y }))[tg.dinh[viTri]]);
  return [Math.max(0, Math.min(...goc)), Math.min(100, Math.max(...goc))];
}

/** Đi từ p theo hướng v tới khi hộp chữ nửa rộng r, nửa cao c nằm gọn trong khung. */
function lotKhung(p, v, r, c, khung) {
  for (let t = 4; t < 160; t += 4) {
    const x = p.x + v.x * t;
    const y = p.y + v.y * t;
    if (x - r > khung.x0 + 2 && x + r < khung.x1 - 2 && y - c > khung.y0 + 2 && y + c < khung.y1 - 2) return { x, y, t };
  }
  return null;
}

/** tranh: các hộp không được ghi chữ đè lên. Trả về { duong: [SVG], so: [SVG], hop: [hộp chữ, để nhãn khác tránh] }. */
export function veLuoi({ tg, kn, khung, ten, coChu, keLuoi, tranh = [] }) {
  const duong = [];
  const so = [];
  const hop = [...tranh];
  const ghi = (chu, x, y, co) => {
    const r = doChu(chu, co) / 2;
    const h = { x0: x - r, x1: x + r, y0: y - co * 0.6, y1: y + co * 0.6 };
    if (h.x0 < khung.x0 || h.x1 > khung.x1 || h.y0 < khung.y0 || h.y1 > khung.y1) return;
    if (hop.some((k) => h.x0 < k.x1 + 3 && h.x1 > k.x0 - 3 && h.y0 < k.y1 && h.y1 > k.y0)) return;
    hop.push(h);
    so.push(s('text', { x: x.toFixed(1), y: (y + co * 0.35).toFixed(1), 'font-size': co, 'text-anchor': 'middle', fill: MUC_PHU,
      stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, chu));
  };

  for (const ho of hoLuoi(tg)) {
    const ve = (c) => duongLuoi(tg, ho, c).map((p) => kn.toi(p));
    const tenChat = ten[tg.dinh[ho.viTri]];
    const [p0, q0] = ve(0);
    const [p1] = ve(1);
    const dai = Math.hypot(q0.x - p0.x, q0.y - p0.y);
    const cach1 = Math.abs((q0.x - p0.x) * (p1.y - p0.y) - (q0.y - p0.y) * (p1.x - p0.x)) / dai; // điểm ảnh cho 1%
    const u = { x: (p0.x - q0.x) / dai, y: (p0.y - q0.y) / dai }; // hướng từ trong hình ra cạnh ghi số
    const buoc = BUOC.find((b) => b * cach1 >= 30) || 20;
    const phu = BUOC.find((b) => b < buoc && b * cach1 >= 11 && chiaHet(buoc, b));
    // Số ghi ở mép khung kèm cả tên chất nên để thưa hơn số ghi trên cạnh.
    const thua = BUOC.find((b) => b * cach1 >= 64 && chiaHet(b, buoc)) || buoc;
    const le = buoc < 0.1 ? 2 : buoc < 1 ? 1 : 0;
    const [tu, den] = khoangThay(tg, kn, khung, ho.viTri);
    const b = phu && keLuoi ? phu : buoc;
    for (let i = Math.ceil(tu / b - 1e-9); i * b <= den + 1e-9; i++) {
      const c = Math.round(i * b * 100) / 100;
      const d = c > 0 && c < 100 && catDoan(...ve(c), khung);
      if (!d) continue;
      const chinh = chiaHet(c, buoc);
      const [x, y] = [d[0].x, d[0].y];
      if (keLuoi) {
        duong.push(s('line', { x1: x.toFixed(1), y1: y.toFixed(1), x2: d[1].x.toFixed(1), y2: d[1].y.toFixed(1),
          stroke: '#5d7a75', 'stroke-opacity': chinh ? 0.3 : 0.13, 'stroke-width': 1 }));
      }
      if (chinh && !d[0].biCat) {
        duong.push(s('line', { x1: x, y1: y, x2: x + u.x * 4, y2: y + u.y * 4, stroke: MUC_PHU, 'stroke-width': 1 }));
        ghi(vietSo(c, le), x + u.x * (6 + coChu * 0.8), y + u.y * (5 + coChu * 0.7), coChu);
      } else if (chinh && chiaHet(c, thua)) {
        // Cạnh ghi số nằm ngoài khung: ghi ở mép khung, kèm tên chất để khỏi nhầm trục.
        const chu = `${tenChat} ${vietSo(c, le)}`;
        const o = lotKhung(d[0], { x: -u.x, y: -u.y }, doChu(chu, coChu) / 2, coChu * 0.6, khung);
        if (o && o.t < Math.hypot(d[1].x - x, d[1].y - y)) ghi(chu, o.x, o.y, coChu);
      }
    }

    // Tên trục đặt giữa cạnh, mũi tên chỉ chiều tăng.
    const [a] = ve(0);
    const [z] = ve(100);
    const giua = { x: (a.x + z.x) / 2, y: (a.y + z.y) / 2 };
    let goc = (Math.atan2(z.y - a.y, z.x - a.x) * 180) / Math.PI;
    let xuoi = true;
    if (goc > 90 || goc <= -90) [goc, xuoi] = [goc + (goc > 90 ? -180 : 180), false];
    const tam = kn.toi({ x: (100 + tg.xDinh) / 3, y: tg.cao / 3 });
    const L = Math.hypot(z.x - a.x, z.y - a.y);
    let n = { x: -(z.y - a.y) / L, y: (z.x - a.x) / L };
    if (n.x * (tam.x - giua.x) + n.y * (tam.y - giua.y) > 0) n = { x: -n.x, y: -n.y };
    const xa = 14 + coChu * 1.9;
    const o = { x: giua.x + n.x * xa, y: giua.y + n.y * xa };
    if (o.x > khung.x0 - 20 && o.x < khung.x1 + 20 && o.y > khung.y0 - 20 && o.y < khung.y1 + 20) {
      const chu = xuoi ? `% ${tenChat} →` : `← % ${tenChat}`;
      so.push(s('text', { x: 0, y: coChu * 0.35, 'font-size': coChu + 1, 'text-anchor': 'middle', fill: MUC_PHU,
        transform: `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) rotate(${goc.toFixed(1)})` }, chu));
      const r = doChu(chu, coChu + 1) / 2;
      const g = (goc * Math.PI) / 180;
      for (const t of [-0.8, -0.4, 0, 0.4, 0.8]) {
        const x = o.x + Math.cos(g) * r * t;
        const y = o.y + Math.sin(g) * r * t;
        hop.push({ x0: x - 8, x1: x + 8, y0: y - 8, y1: y + 8 });
      }
    }
  }
  return { duong, so: [s('g', { 'font-family': CHU }, so)], hop };
}
