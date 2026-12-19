// Trục, lưới và số của giản đồ 2 cấu tử. Trục luôn nằm ở mép ô vẽ, phóng to thì số trên trục đổi theo.
import { s } from '../giao-dien/dom.js';
import { sangHinh, tuHinh } from '../tinh/truc-2ct.js';
import { vietSo } from '../tinh/lam-tron.js';
import { CHU, doChu } from './nhan.js';
import { MUC, SO } from './nen-ve.js';

const BUOC = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];
const MUC_PHU = '#4f5b58';
const chiaHet = (x, y) => Math.abs(x / y - Math.round(x / y)) < 1e-6;
const soLe = (b) => (b < 0.1 ? 2 : b < 1 ? 1 : 0);

/** Các vạch chia đang thấy trên một trục: [{ gt, chinh }]. k: điểm ảnh cho một đơn vị, thua: khoảng cách tối thiểu giữa hai số. */
function vachChia(tu, den, k, thua, coPhu) {
  const buoc = BUOC.find((b) => b * k >= thua) || BUOC[BUOC.length - 1];
  const phu = coPhu && BUOC.find((b) => b < buoc && b * k >= 11 && chiaHet(buoc, b));
  const b = phu || buoc;
  const kq = [];
  for (let i = Math.ceil(tu / b - 1e-9); i * b <= den + 1e-9; i++) {
    const gt = Math.round(i * b * 100) / 100;
    kq.push({ gt, chinh: chiaHet(gt, buoc) });
  }
  return { ds: kq, le: soLe(buoc) };
}

/**
 * moc: [{ T, chu }] nhiệt độ ghi đậm trên trục đứng (eutecti, chuyển pha, M); mocA: [{ a, chu }] % ghi đậm trên trục ngang (M và hai đầu đòn bẩy).
 * ten: { A, W }; tranh: hộp không được ghi chữ đè lên. Trả về { duong: [SVG lưới], so: [SVG chữ và vạch], hop: [hộp chữ] }.
 */
export function veTruc({ tr, kn, ten, coChu, keLuoi, moc = [], mocA = [], tranh = [] }) {
  const { o } = kn;
  const goc = [kn.ve({ x: o.x0, y: o.y1 }), kn.ve({ x: o.x1, y: o.y0 })].map((p) => tuHinh(tr, p));
  const [a0, a1] = goc.map((p) => p.a).sort((p, q) => p - q);
  const [T0, T1] = goc.map((p) => p.T).sort((p, q) => p - q);
  const px = (a) => kn.toi(sangHinh(tr, { a, T: tr.day })).x;
  const py = (T) => kn.toi(sangHinh(tr, { a: 0, T })).y;
  const kT = (kn.k * tr.cao) / (tr.dinh - tr.day);
  const duong = [];
  const so = [];
  const hop = [...tranh];
  const ke = (x1, y1, x2, y2, tt) => s('line', { x1: SO(x1), y1: SO(y1), x2: SO(x2), y2: SO(y2), 'stroke-width': 1, ...tt });
  const luoi = (chinh) => ({ stroke: '#5d7a75', 'stroke-opacity': chinh ? 0.3 : 0.13 });
  /** neo: 'middle' | 'end' | 'start'. Chữ đè lên chữ đã ghi thì bỏ. */
  const ghi = (chu, x, y, { co = coChu, neo = 'middle', dam = false, muc = MUC_PHU } = {}) => {
    const r = doChu(chu, co, dam);
    const trai = neo === 'middle' ? x - r / 2 : neo === 'end' ? x - r : x;
    const h = { x0: trai, x1: trai + r, y0: y - co * 0.6, y1: y + co * 0.6 };
    if (hop.some((k) => h.x0 < k.x1 + 3 && h.x1 > k.x0 - 3 && h.y0 < k.y1 && h.y1 > k.y0)) return false;
    hop.push(h);
    so.push(s('text', { x: SO(x), y: SO(y + co * 0.35), 'font-size': co, 'text-anchor': neo, 'font-weight': dam ? 650 : 400, fill: muc }, chu));
    return true;
  };

  // Các mốc ghi trước để không bị số chia vạch chiếm chỗ.
  for (const m of moc) {
    if (m.T < T0 - 1e-9 || m.T > T1 + 1e-9) continue;
    const y = py(m.T);
    if (ghi(m.chu, o.x0 - 8, y, { neo: 'end', dam: true, muc: MUC })) so.push(ke(o.x0 - 6, y, o.x0, y, { stroke: MUC, 'stroke-width': 1.8 }));
  }
  const vt = vachChia(T0, T1, kT, Math.max(28, coChu * 2.4), keLuoi);
  for (const { gt, chinh } of vt.ds) {
    const y = py(gt);
    if (keLuoi && gt > tr.day && gt < tr.dinh) duong.push(ke(o.x0, y, o.x1, y, luoi(chinh)));
    if (chinh && ghi(vietSo(gt, vt.le), o.x0 - 8, y, { neo: 'end' })) so.push(ke(o.x0 - 4, y, o.x0, y, { stroke: MUC_PHU }));
  }
  const yA = o.y1 + 6 + coChu * 0.7;
  for (const m of mocA) {
    if (m.a < a0 - 1e-6 || m.a > a1 + 1e-6) continue;
    const x = px(m.a);
    if (ghi(m.chu, x, yA, { dam: true, muc: MUC })) so.push(ke(x, o.y1, x, o.y1 + 6, { stroke: MUC, 'stroke-width': 1.8 }));
  }
  const va = vachChia(a0, a1, kn.k, coChu * 3.4, keLuoi);
  for (const { gt, chinh } of va.ds) {
    const x = px(gt);
    if (keLuoi && gt > 0 && gt < 100) duong.push(ke(x, o.y0, x, o.y1, luoi(chinh)));
    if (chinh && ghi(vietSo(gt, va.le), x, yA)) so.push(ke(x, o.y1, x, o.y1 + 4, { stroke: MUC_PHU }));
  }
  const yTen = o.y1 + 10 + coChu * 2.2;
  const coTen = coChu + 2;
  // Tên chất ở hai đầu trục, chỉ ghi khi đầu đó còn nằm trong ô vẽ.
  for (const [a, chu] of [[0, ten.W], [100, ten.A]]) {
    if (a < a0 - 1e-6 || a > a1 + 1e-6) continue;
    const trai = px(a) < (o.x0 + o.x1) / 2;
    ghi(chu, trai ? o.x0 - 14 : o.x1 + 14, yTen, { co: coTen, dam: true, muc: MUC, neo: trai ? 'start' : 'end' });
  }
  ghi(tr.nuocPhai ? `← % ${ten.A}` : `% ${ten.A} →`, (o.x0 + o.x1) / 2, yTen, { co: coChu + 1 });
  ghi('t, °C', o.x0 - 8, o.y0 - 8 - coChu * 0.6, { co: coChu + 1, neo: 'middle' });
  return { duong, so: [s('g', { 'font-family': CHU }, so)], hop };
}
