// Vẽ giản đồ 3 cấu tử thành các phần tử SVG. Nhiệt độ thứ nhất nét liền có tô màu, nhiệt độ thứ hai nét đứt.
import { s } from '../giao-dien/dom.js';
import { sangXY, toaDoDinh } from '../tinh/toa-do.js';
import { catDaGiac, choRongNhat, dienTich } from '../tinh/hinh-hoc.js';
import { nhietDo, tenE, tenVung } from '../tinh/mo-ta.js';
import { dsDinh, dsRanTrong, taoDoi, tpCua } from './canh.js';
import { veLuoi } from './luoi.js';
import { CHU, doChu, ngatNhan, xepNhan } from './nhan.js';

const MUC = '#17211f';
const NHAN = '#0d5c63';
const DUT = { 'stroke-dasharray': '8 5' };

/** Pha màu với trắng, t là phần màu còn lại. */
export function nhat(hex, t) {
  const v = [1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(hex.slice(i, i + 2), 16)) * t));
  return `#${v.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

const duongDi = (ds, kin) => ds.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('') + (kin ? 'Z' : '');

/** Màu tô của một vùng; vùng hai chất rắn dùng sọc hai màu. ma: tiền tố id, tránh trùng giữa hai hình. */
export function toVung(v, lop, chat, ma) {
  if (v.loai === 'L') return { fill: nhat(chat.W.mau, 0.12) };
  if (v.loai === 'R') return { fill: '#e6e9e8' };
  const mau = v.pha.map((k) => lop.ran.get(k).mau);
  if (mau.length === 1) return { fill: nhat(mau[0], 0.24) };
  const id = `${ma}-${mau.map((m) => m.slice(1)).join('-')}`;
  return { fill: `url(#${id})`, soc: { id, mau } };
}

export const veSoc = ({ id, mau }) =>
  s('pattern', { id, width: 12, height: 12, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
    s('rect', { width: 12, height: 12, fill: nhat(mau[0], 0.28) }), s('rect', { width: 6, height: 12, fill: nhat(mau[1], 0.28) }));

/**
 * canh: { tg, kn, khung: {x0,y0,x1,y1}, lop: [{ dn, ran, nhietDo }], chat: { A, B, W: { congThuc, ten, mau } }, tranh: [hộp không được ghi chữ đè lên] }
 * tuy: { luoi, nhan, coChu, nhanKeo: { khóa: {dx, dy} } (theo phần của cỡ hình), chon, M, ma, nhanCu (Map, đang kéo thì dùng lại chỗ cũ) }
 * Trả về { cacLop: [SVG], nhan: Map khóa → nhãn đã đặt }.
 */
export function veGianDo({ tg, kn, khung, lop, chat, tranh = [] }, { luoi = true, nhan = true, coChu = 13, nhanKeo = {}, chon = null, M = null, ma = 'soc', nhanCu = null }) {
  const doi = taoDoi(tg, kn);
  const td = toaDoDinh(tg);
  const dinh3 = ['trai', 'phai', 'tren'].map((v) => kn.toi(td[v]));
  const ten = { A: chat.A.ten, B: chat.B.ten, W: chat.W.ten };
  const chinh = lop[0];
  const phu = lop[1];

  // Vùng
  const soc = new Map();
  const vung = chinh ? chinh.dn.vung.map((v) => {
    const { fill, soc: sc } = toVung(v, chinh, chat, ma);
    if (sc) soc.set(sc.id, sc);
    return s('path', { d: v.daGiac.map((dg) => duongDi(dg.map(doi), true)).join(''), fill });
  }) : [];

  const l = veLuoi({ tg, kn, khung, ten, coChu: coChu - 2, keLuoi: luoi, tranh });

  // Đường
  const noi = (lp, tt) => lp.dn.noi.map((n) => s('path', { d: duongDi([doi(n.tu), doi(n.den)]), fill: 'none', stroke: '#4b5a57', 'stroke-width': 1.2, ...tt }));
  const bao = (lp, tt) => lp.dn.nhanh.map((n) => s('path', {
    d: duongDi(n.diem.map(doi)), fill: 'none', stroke: lp.ran.get(n.pha).mau, 'stroke-width': 2.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...tt }));
  const duong = [
    ...(phu ? [...noi(phu, { 'stroke-dasharray': '4 4' }), ...bao(phu, DUT)] : []),
    ...(chinh ? [...noi(chinh, {}), ...bao(chinh, {})] : []),
    s('path', { d: duongDi(dinh3, true), fill: 'none', stroke: MUC, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
  ];

  // Điểm
  const diem = [];
  const cham = [];
  const tron = (q, r, tt) => diem.push(s('circle', { cx: q.x.toFixed(1), cy: q.y.toFixed(1), r, ...tt }));
  for (const lp of [phu, chinh]) {
    if (!lp) continue;
    for (const d of lp.dn.diem) {
      const q = doi(d);
      const hai = d.pha.length === 2;
      tron(q, hai ? 4.8 : 3.2, hai ? { fill: lp === phu ? '#fff' : MUC, stroke: lp === phu ? MUC : '#fff', 'stroke-width': 1.6 }
        : { fill: '#fff', stroke: lp.ran.get(d.pha[0]).mau, 'stroke-width': 2 });
      cham.push({ ...q, r: hai ? 6 : 4 });
    }
  }
  const vuong = (q, mau) => {
    diem.push(s('rect', { x: (q.x - 4.5).toFixed(1), y: (q.y - 4.5).toFixed(1), width: 9, height: 9, fill: mau || '#fff', stroke: MUC, 'stroke-width': 1.2 }));
    cham.push({ ...q, r: 7 });
  };
  const ranTrong = dsRanTrong(lop, chat);
  for (const { r } of ranTrong) vuong(doi(r), r.mau);
  const cacDinh = dsDinh(tg, kn, lop, chat);
  for (const d of cacDinh) {
    if (d.k === 'W') {
      tron(d.q, 5, { fill: chat.W.mau, stroke: '#fff', 'stroke-width': 1.6 });
      cham.push({ ...d.q, r: 7 });
    } else vuong(d.q, d.loai === 'ran' ? lop[d.lop].ran.get(d.khoa).mau : null);
  }

  // Phần đang chọn
  const noiBat = [];
  const lopChon = chon && lop[chon.lop];
  if (lopChon) {
    const tt = { fill: 'none', stroke: NHAN, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
    if (chon.loai === 'vung' && chon.vungChon) {
      noiBat.push(s('path', { ...tt, d: chon.vungChon.daGiac.map((dg) => duongDi(dg.map(doi), true)).join(''), 'stroke-width': 3, 'stroke-opacity': 0.8 }));
    } else if (chon.loai === 'nhanh') {
      noiBat.push(s('path', { ...tt, d: duongDi(chon.vat.nhanh.diem.map(doi)), 'stroke-width': 9, 'stroke-opacity': 0.28 }));
    } else if (chon.loai === 'noi') {
      noiBat.push(s('path', { ...tt, d: duongDi([doi(chon.vat.tu), doi(chon.vat.den)]), 'stroke-width': 8, 'stroke-opacity': 0.28 }));
    }
    if (chon.loai !== 'vung') {
      const q = kn.toi(sangXY(tg, chon.tp));
      noiBat.push(s('circle', { cx: q.x.toFixed(1), cy: q.y.toFixed(1), r: 10, fill: 'none', stroke: NHAN, 'stroke-width': 2.5 }));
    }
  }

  // Nhãn
  const ds = [];
  const them = (khoa, chu, neo, tt = {}) => {
    const co = tt.co || coChu;
    const dong = tt.daGiac || khoa.startsWith('vung-') ? ngatNhan(chu, co, co * 11) : [chu];
    const n = { khoa, dong, neo, co, rong: Math.max(...dong.map((d) => doChu(d, co, tt.dam))) + 4, cao: co * 1.3 * dong.length, uuTien: 10, ...tt };
    const k = nhanKeo[khoa];
    if (k) n.keo = { dx: k.dx * kn.k0, dy: k.dy * kn.k0 };
    ds.push(n);
  };
  const trongKhung = (q) => q.x >= khung.x0 && q.x <= khung.x1 && q.y >= khung.y0 && q.y <= khung.y1;
  const HUONG_DINH = { trai: [112, 135, 90, 67, 157, 45, 180], phai: [67, 45, 90, 112, 22, 135, 0], tren: [-90, -67, -112, -45, -135, 0, 180] };
  for (const d of cacDinh) if (trongKhung(d.q)) them(`dinh-${d.k}`, ten[d.k], d.q, { dam: true, co: coChu + 1, uuTien: 100, huong: HUONG_DINH[d.vt] });
  if (M) {
    const q = doi(M);
    if (trongKhung(q)) {
      cham.push({ ...q, r: 8 });
      them('M', 'M', q, { dam: true, co: coChu + 1, uuTien: 95 });
    }
  }
  if (nhan) {
    lop.forEach((lp, i) => {
      for (const e of lp.dn.haiPha) {
        const q = doi(e);
        if (trongKhung(q)) them(`E${i}-${e.so}`, tenE(lp.dn, e) + (lop.length > 1 ? ` (${nhietDo(lp)})` : ''), q, { dam: true, uuTien: 90 - i * 5 });
      }
    });
    for (const { khoa, r } of ranTrong) if (trongKhung(doi(r))) them(`ran-${khoa}`, r.kyHieu, doi(r), { uuTien: 80 });
    for (const v of chinh?.dn.vung || []) {
      const khoa = `vung-${v.khoa}`;
      const chu = tenVung(chinh, v);
      if (nhanKeo[khoa]) {
        const to = v.daGiac.map((dg) => dg.map((p) => sangXY(tg, tpCua(p)))).sort((p, q) => dienTich(q) - dienTich(p))[0];
        them(khoa, chu, kn.toi(choRongNhat(to)), { uuTien: 50 });
        continue;
      }
      const manh = v.daGiac.map((dg) => catDaGiac(dg.map(doi), khung)).filter((dg) => dg.length > 2).sort((p, q) => dienTich(q) - dienTich(p))[0];
      if (manh && dienTich(manh) > 60) them(khoa, chu, manh[0], { daGiac: manh, ngoai: dinh3, uuTien: 50 + Math.min(20, dienTich(manh) / 4000) });
    }
  }
  let dat;
  if (nhanCu) {
    // Đang kéo hoặc phóng: nhãn đi theo hình, xếp lại sau khi buông tay.
    dat = ds.flatMap((n) => {
      const c = nhanCu.get(n.khoa);
      if (!c) return [];
      const neo = c.daGiac ? kn.toi(c.neoGiay) : n.neo;
      const p = c.daGiac ? kn.toi(c.giay) : { x: neo.x + c.x - c.neo.x, y: neo.y + c.y - c.neo.y };
      return [{ ...n, neo, ...p, hop: { x0: p.x - n.rong / 2, x1: p.x + n.rong / 2, y0: p.y - n.cao / 2, y1: p.y + n.cao / 2 }, dayNoi: c.dayNoi }];
    });
  } else {
    const doan = [];
    for (const lp of lop) {
      for (const n of lp.dn.nhanh) for (let i = 0; i + 1 < n.diem.length; i++) doan.push([doi(n.diem[i]), doi(n.diem[i + 1])]);
      for (const n of lp.dn.noi) doan.push([doi(n.tu), doi(n.den)]);
    }
    for (let i = 0; i < 3; i++) doan.push([dinh3[i], dinh3[(i + 1) % 3]]);
    dat = xepNhan(ds, { khung, hopCam: l.hop, cham, doan });
  }
  const kq = new Map(dat.map((n) => [n.khoa, nhanCu ? { ...nhanCu.get(n.khoa), ...n, giay: nhanCu.get(n.khoa).giay, neoGiay: nhanCu.get(n.khoa).neoGiay } : { ...n, giay: kn.ve(n), neoGiay: kn.ve(n.neo) }]));
  const kep = (x, a, b) => Math.min(b, Math.max(a, x));
  const chuNhan = dat.map((n) => s('g', { 'data-nhan': n.khoa },
    n.dayNoi && s('line', { x1: n.neo.x.toFixed(1), y1: n.neo.y.toFixed(1), x2: kep(n.neo.x, n.hop.x0, n.hop.x1).toFixed(1), y2: kep(n.neo.y, n.hop.y0 + 3, n.hop.y1 - 3).toFixed(1), stroke: '#6b7875', 'stroke-width': 1 }),
    n.dong.map((chu, i) => s('text', { x: n.x.toFixed(1), y: (n.y + n.co * (0.36 + 1.3 * (i - (n.dong.length - 1) / 2))).toFixed(1), 'text-anchor': 'middle', 'font-size': n.co, 'font-weight': n.dam ? 650 : 400, fill: MUC,
      stroke: '#fff', 'stroke-width': 3.5, 'stroke-opacity': 0.9, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, chu))));

  const dauM = [];
  if (M) {
    const q = doi(M);
    dauM.push(s('circle', { cx: q.x.toFixed(1), cy: q.y.toFixed(1), r: 6.5, fill: '#fff', stroke: NHAN, 'stroke-width': 2.5 }),
      s('circle', { cx: q.x.toFixed(1), cy: q.y.toFixed(1), r: 2, fill: NHAN }));
  }
  return {
    cacLop: [s('defs', {}, [...soc.values()].map(veSoc)), s('g', {}, vung), s('g', {}, l.duong), s('g', {}, duong), s('g', {}, noiBat),
      s('g', {}, diem), s('g', {}, dauM), ...l.so, s('g', { 'font-family': CHU }, chuNhan)],
    nhan: kq,
  };
}
