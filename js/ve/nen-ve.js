// Phần vẽ dùng chung cho giản đồ 2 và 3 cấu tử: màu vùng, nhãn, điểm M, đoạn đòn bẩy. Mọi vị trí ở đây đã là điểm ảnh.
import { s } from '../giao-dien/dom.js';
import { CHU, doChu, ngatNhan, xepNhan } from './nhan.js';

export const MUC = '#17211f';
export const NHAN = '#0d5c63';
export const SO = (x) => x.toFixed(1);

/** Pha màu với trắng, t là phần màu còn lại. */
export function nhat(hex, t) {
  const v = [1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(hex.slice(i, i + 2), 16)) * t));
  return `#${v.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

export const duongDi = (ds, kin) => ds.map((p, i) => `${i ? 'L' : 'M'}${SO(p.x)} ${SO(p.y)}`).join('') + (kin ? 'Z' : '');

/** Cách tô theo số chất rắn trong vùng: một chất thì một màu nhạt, hai chất thì sọc hai màu. ma: tiền tố id, tránh trùng giữa hai hình. */
export function toMau(mau, ma) {
  if (mau.length === 1) return { fill: nhat(mau[0], 0.24) };
  const id = `${ma}-${mau.map((m) => m.slice(1)).join('-')}`;
  return { fill: `url(#${id})`, soc: { id, mau } };
}

export const veSoc = ({ id, mau }) =>
  s('pattern', { id, width: 12, height: 12, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
    s('rect', { width: 12, height: 12, fill: nhat(mau[0], 0.28) }), s('rect', { width: 6, height: 12, fill: nhat(mau[1], 0.28) }));

export const veTron = (q, r, tt) => s('circle', { cx: SO(q.x), cy: SO(q.y), r, ...tt });
export const veVuong = (q, mau) =>
  s('rect', { x: SO(q.x - 4.5), y: SO(q.y - 4.5), width: 9, height: 9, fill: mau || '#fff', stroke: MUC, 'stroke-width': 1.2 });
/** Pha "chỉ tham chiếu": ô vuông mờ (nền nhạt màu pha), viền mực nét đứt. */
export const veVuongMo = (q, mau) =>
  s('rect', { x: SO(q.x - 5), y: SO(q.y - 5), width: 10, height: 10, fill: nhat(mau || MUC, 0.35), stroke: MUC, 'stroke-opacity': 0.7,
    'stroke-width': 1.3, 'stroke-dasharray': '2.5 1.5' });
export const veM = (q) => [veTron(q, 6.5, { fill: '#fff', stroke: NHAN, 'stroke-width': 2.5 }), veTron(q, 2, { fill: NHAN })];

/** Gom các nhãn cần đặt. them(khóa, chữ, điểm neo, { co, dam, uuTien, huong, daGiac, ngoai }). */
export function gomNhan({ kn, coChu, nhanKeo, doiTen = (x) => x }) {
  const ds = [];
  const them = (khoa, chuGoc, neo, tt = {}) => {
    const chu = doiTen(chuGoc);
    const co = tt.co || coChu;
    const dong = tt.daGiac || khoa.startsWith('vung-') ? ngatNhan(chu, co, co * 11) : [chu];
    const n = { khoa, dong, neo, co, rong: Math.max(...dong.map((d) => doChu(d, co, tt.dam))) + 4, cao: co * 1.3 * dong.length, uuTien: 10, ...tt };
    const k = nhanKeo[khoa];
    if (k) n.keo = { dx: k.dx * kn.k0, dy: k.dy * kn.k0 };
    ds.push(n);
  };
  return { ds, them };
}

/**
 * Đặt nhãn rồi vẽ. nhanCu (Map) có nghĩa là đang kéo hoặc phóng: nhãn đi theo hình, xếp lại sau khi buông tay.
 * Trả về { nhan: Map khóa → nhãn đã đặt, ve: SVG }.
 */
export function datNhan(ds, { kn, nhanCu, khung, hopCam, cham, doan }) {
  const dat = nhanCu ? ds.flatMap((n) => {
    const c = nhanCu.get(n.khoa);
    if (!c) return [];
    const neo = c.daGiac ? kn.toi(c.neoGiay) : n.neo;
    const p = c.daGiac ? kn.toi(c.giay) : { x: neo.x + c.x - c.neo.x, y: neo.y + c.y - c.neo.y };
    return [{ ...c, ...n, neo, ...p, hop: { x0: p.x - n.rong / 2, x1: p.x + n.rong / 2, y0: p.y - n.cao / 2, y1: p.y + n.cao / 2 }, dayNoi: c.dayNoi }];
  }) : xepNhan(ds, { khung, hopCam, cham, doan }).map((n) => ({ ...n, giay: kn.ve(n), neoGiay: kn.ve(n.neo) }));
  const kep = (x, a, b) => Math.min(b, Math.max(a, x));
  const ve = s('g', { 'font-family': CHU }, dat.map((n) => s('g', { 'data-nhan': n.khoa },
    n.dayNoi && s('line', { x1: SO(n.neo.x), y1: SO(n.neo.y), x2: SO(kep(n.neo.x, n.hop.x0, n.hop.x1)), y2: SO(kep(n.neo.y, n.hop.y0 + 3, n.hop.y1 - 3)), stroke: '#6b7875', 'stroke-width': 1 }),
    n.dong.map((chu, i) => s('text', { x: SO(n.x), y: SO(n.y + n.co * (0.36 + 1.3 * (i - (n.dong.length - 1) / 2))), 'text-anchor': 'middle', 'font-size': n.co, 'font-weight': n.dam ? 650 : 400, fill: MUC,
      stroke: '#fff', 'stroke-width': 3.5, 'stroke-opacity': 0.9, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, chu)))));
  return { nhan: new Map(dat.map((n) => [n.khoa, n])), ve };
}

/**
 * Hình đòn bẩy. donBay = { diem: [{ ky, vt, gia? }], doan: [{ tu, den, mau }] }, vt/tu/den là vị trí trên giản đồ, doi đổi sang điểm ảnh.
 * gia: điểm trung gian, chỉ là bước tính nên vẽ rỗng, nét đứt. Trả về { ve: [SVG], diem: [{ ky, q }], doan: [[p, q]] }.
 */
export function veDonBay(donBay, doi) {
  if (!donBay) return { ve: [], diem: [], doan: [] };
  const doan = donBay.doan.map((d) => ({ ...d, p: doi(d.tu), q: doi(d.den) }));
  const diem = donBay.diem.map((d) => ({ ...d, q: doi(d.vt) }));
  const net = (d, tt) => s('path', { d: duongDi([d.p, d.q]), fill: 'none', 'stroke-linecap': 'round', ...tt });
  return {
    ve: [...doan.map((d) => net(d, { stroke: '#fff', 'stroke-width': 8 })), ...doan.map((d) => net(d, { stroke: MUC, 'stroke-width': 6 })),
      ...doan.map((d) => net(d, { stroke: d.mau, 'stroke-width': 4 })),
      ...diem.map((d) => veTron(d.q, 5.5, d.gia ? { fill: '#fff', stroke: MUC, 'stroke-width': 1.6, 'stroke-dasharray': '2.5 2' } : { fill: MUC, stroke: '#fff', 'stroke-width': 1.6 }))],
    diem, doan: doan.map((d) => [d.p, d.q]),
  };
}

const BAN_KINH = { dau: 6, 'su-kien': 4.5, cuoi: 6.5, tam: 5, phu: 4.5 };
/**
 * Đường đi của bài tập. duong = { diem: [{ ky, vt, vai }], mui: [[i, j]] }: mũi tên nét đứt từ điểm i tới điểm j.
 * vai: 'dau' (điểm đầu), 'su-kien' (chỗ đổi pha), 'cuoi', 'tam' (điểm trung gian, chỉ là bước tính), 'phu' (điểm để dựng hình).
 * Trả về { ve: [SVG], diem: [{ ky, q, vai }], doan: [[p, q]] }.
 */
export function veDuong(duong, doi) {
  if (!duong) return { ve: [], diem: [], doan: [] };
  const diem = duong.diem.map((d) => ({ ...d, q: doi(d.vt) }));
  const doan = [];
  const net = [];
  const dau = [];
  for (const [i, j] of duong.mui) {
    const [p, q] = [diem[i].q, diem[j].q];
    const dai = Math.hypot(q.x - p.x, q.y - p.y);
    const lui = (BAN_KINH[diem[j].vai] || 5) + 2;
    doan.push([p, q]);
    if (dai < lui + 12) {
      net.push(duongDi([p, q]));
      continue;
    }
    const u = { x: (q.x - p.x) / dai, y: (q.y - p.y) / dai };
    const mui = { x: q.x - u.x * lui, y: q.y - u.y * lui };
    const goc = { x: mui.x - u.x * 10, y: mui.y - u.y * 10 };
    net.push(duongDi([p, goc]));
    dau.push(`M${SO(mui.x)} ${SO(mui.y)}L${SO(goc.x - u.y * 4.5)} ${SO(goc.y + u.x * 4.5)}L${SO(goc.x + u.y * 4.5)} ${SO(goc.y - u.x * 4.5)}Z`);
  }
  const hinh = (x) => {
    const r = BAN_KINH[x.vai] || 5;
    if (x.vai === 'tam') return veTron(x.q, r, { fill: '#fff', stroke: NHAN, 'stroke-width': 1.6, 'stroke-dasharray': '2.5 2' });
    if (x.vai === 'dau' || x.vai === 'phu') return veTron(x.q, r, { fill: '#fff', stroke: NHAN, 'stroke-width': x.vai === 'dau' ? 2.5 : 1.6 });
    return veTron(x.q, r, { fill: NHAN, stroke: '#fff', 'stroke-width': x.vai === 'cuoi' ? 2 : 1.6 });
  };
  const d = net.join('');
  return {
    ve: [s('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-opacity': 0.85 }),
      s('path', { d, fill: 'none', stroke: NHAN, 'stroke-width': 2.2, 'stroke-dasharray': '7 4', 'stroke-linecap': 'round' }),
      s('path', { d: dau.join(''), fill: NHAN, stroke: '#fff', 'stroke-width': 1, 'stroke-linejoin': 'round' }), ...diem.map(hinh)],
    diem, doan,
  };
}
