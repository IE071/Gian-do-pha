// Vẽ giản đồ 3 cấu tử thành các phần tử SVG. Nhiệt độ thứ nhất nét liền có tô màu, nhiệt độ thứ hai nét đứt.
import { s } from '../giao-dien/dom.js';
import { sangXY, toaDoDinh } from '../tinh/toa-do.js';
import { catDaGiac, choRongNhat, dienTich } from '../tinh/hinh-hoc.js';
import { nhietDo, tenE, tenVung } from '../tinh/mo-ta.js';
import { khoaDiemSo, khoaDinhDiem, khoaRan } from '../tinh/ten-diem.js';
import { dsDinh, dsRanTrong, dsThamChieu, taoDoi, tpCua } from './canh.js';
import { veLuoi } from './luoi.js';
import { datNhan, duongDi, gomNhan, MUC, NHAN, nhat, toMau, veDonBay, veDuong, veM, veSoc, veTron, veVuong, veVuongMo } from './nen-ve.js';

const DUT = { 'stroke-dasharray': '8 5' };

/** Màu tô của một vùng: { fill, soc? }. */
export function toVung(v, lop, chat, ma) {
  if (v.loai === 'L') return { fill: nhat(chat.W.mau, 0.12) };
  if (v.loai === 'R') return { fill: '#e6e9e8' };
  return toMau(v.pha.map((k) => lop.ran.get(k).mau), ma);
}

/**
 * canh: { tg, kn, khung: {x0,y0,x1,y1}, lop: [{ dn, ran, nhietDo }], chat: { A, B, W: { congThuc, ten, mau } }, tranh: [hộp không được ghi chữ đè lên] }
 * tuy: { luoi, nhan, coChu, nhanKeo: { khóa: {dx, dy} } (theo phần của cỡ hình), chon, M, donBay (vị trí là { a, b }), duong (đường đi của bài tập, như veDuong),
 *   ma, nhanCu (Map, đang kéo thì dùng lại chỗ cũ) }
 * Trả về { cacLop: [SVG], nhan: Map khóa → nhãn đã đặt }.
 */
export function veGianDo({ tg, kn, khung, lop, chat, tranh = [] }, { luoi = true, nhan = true, coChu = 13, nhanKeo = {}, chon = null, M = null, donBay = null, duong: duongBai = null, ma = 'soc', nhanCu = null, duongChia = true, duongPhu = [], tenDiem: dat = {}, doiTen, tia = null }) {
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
    // Đường chia vùng toàn rắn, nét đứt.
    ...((duongChia && chinh?.dn.ranKho?.chia) || []).map(([p, q]) => s('path', { d: duongDi([doi(p), doi(q)]), fill: 'none', stroke: '#4b5a57', 'stroke-width': 1.2, 'stroke-dasharray': '6 4' })),
    // Tia của bài đang chọn điều kiện dừng: bấm lên đó để chọn điểm dừng.
    ...(tia ? [s('path', { d: duongDi([doi(tia.dau), doi(tia.cuoi)]), fill: 'none', stroke: '#0d5c63', 'stroke-width': 2, 'stroke-dasharray': '2 4', 'stroke-linecap': 'round' })] : []),
    // Đường phụ người dùng vẽ thêm.
    ...duongPhu.map((d) => s('path', { d: duongDi([doi(d.tu), doi(d.den)]), fill: 'none', stroke: d.mau, 'stroke-width': 1.8, 'stroke-dasharray': '7 4' })),
    s('path', { d: duongDi(dinh3, true), fill: 'none', stroke: MUC, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
  ];

  // Điểm
  const diem = [];
  const cham = [];
  for (const lp of [phu, chinh]) {
    if (!lp) continue;
    for (const d of lp.dn.diem) {
      const q = doi(d);
      const hai = d.pha.length === 2;
      diem.push(veTron(q, hai ? 4.8 : 3.2, hai ? { fill: lp === phu ? '#fff' : MUC, stroke: lp === phu ? MUC : '#fff', 'stroke-width': 1.6 }
        : { fill: '#fff', stroke: lp.ran.get(d.pha[0]).mau, 'stroke-width': 2 }));
      cham.push({ ...q, r: hai ? 6 : 4 });
    }
  }
  const vuong = (q, mau) => {
    diem.push(veVuong(q, mau));
    cham.push({ ...q, r: 7 });
  };
  const ranTrong = dsRanTrong(lop, chat);
  for (const { r } of ranTrong) vuong(doi(r), r.mau);
  const thamChieu = dsThamChieu(lop);
  for (const { r } of thamChieu) {
    diem.push(veVuongMo(doi(r), r.mau));
    cham.push({ ...doi(r), r: 7 });
  }
  const cacDinh = dsDinh(tg, kn, lop, chat);
  for (const d of cacDinh) {
    if (d.k === 'W') {
      diem.push(veTron(d.q, 5, { fill: chat.W.mau, stroke: '#fff', 'stroke-width': 1.6 }));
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
    if (chon.loai !== 'vung') noiBat.push(veTron(kn.toi(sangXY(tg, chon.tp)), 10, { fill: 'none', stroke: NHAN, 'stroke-width': 2.5 }));
  }

  // Nhãn
  const { ds, them } = gomNhan({ kn, coChu, nhanKeo, doiTen });
  const trongKhung = (q) => q.x >= khung.x0 && q.x <= khung.x1 && q.y >= khung.y0 && q.y <= khung.y1;
  const HUONG_DINH = { trai: [112, 135, 90, 67, 157, 45, 180], phai: [67, 45, 90, 112, 22, 135, 0], tren: [-90, -67, -112, -45, -135, 0, 180] };
  for (const d of cacDinh) {
    const tenDat = dat[khoaDinhDiem(d.k)] || (d.khoa && dat[khoaRan(d.khoa)]);
    if (trongKhung(d.q)) them(`dinh-${d.k}`, tenDat || ten[d.k], d.q, { dam: true, co: coChu + 1, uuTien: 100, huong: HUONG_DINH[d.vt] });
  }
  if (M) {
    const q = doi(M);
    if (trongKhung(q)) {
      cham.push({ ...q, r: 8 });
      them('M', dat.M || 'M', q, { dam: true, co: coChu + 1, uuTien: 95 });
    }
  }
  duongPhu.forEach((d, i) => {
    const [p, q] = [doi(d.tu), doi(d.den)];
    const giua = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    if (d.ten && trongKhung(giua)) them(`phu-${i}`, d.ten, giua, { co: coChu - 1, uuTien: 70 });
  });
  // Điểm số liệu (không phải điểm hai pha) chỉ ghi nhãn khi được đặt tên.
  for (const lp of lop) {
    for (const d of lp.dn.diem) {
      const t = d.pha.length === 2 ? null : dat[khoaDiemSo(d)];
      if (t && trongKhung(doi(d))) them(`diem-${d.a}-${d.b}`, t, doi(d), { dam: true, uuTien: 88 });
    }
  }
  const tenHaiPha = new Set(lop.flatMap((lp) => lp.dn.haiPha.map((e) => tenE(lp.dn, e))));
  // Điểm hai pha đã có nhãn riêng thì đòn bẩy không ghi thêm nhãn trùng.
  const dd = veDuong(duongBai, doi);
  for (const d of dd.diem) {
    cham.push({ ...d.q, r: 7 });
    if (trongKhung(d.q)) them(`dd-${d.ky}`, d.ky, d.q, { dam: true, uuTien: 93 });
  }
  const db = veDonBay(donBay, doi);
  for (const d of db.diem) {
    cham.push({ ...d.q, r: 7 });
    if (trongKhung(d.q) && !(nhan && tenHaiPha.has(d.ky))) them(`db-${d.ky}`, d.ky, d.q, { dam: true, uuTien: 94 });
  }
  if (nhan) {
    lop.forEach((lp, i) => {
      for (const e of lp.dn.haiPha) {
        const q = doi(e);
        if (trongKhung(q)) them(`E${i}-${e.so}`, tenE(lp.dn, e) + (lop.length > 1 ? ` (${nhietDo(lp)})` : ''), q, { dam: true, uuTien: 90 - i * 5 });
      }
    });
    for (const { khoa, r } of ranTrong) if (trongKhung(doi(r))) them(`ran-${khoa}`, dat[khoaRan(khoa)] || r.kyHieu, doi(r), { uuTien: 80 });
    for (const { khoa, r } of thamChieu) if (trongKhung(doi(r))) them(`tc-${khoa}`, `${dat[khoaRan(khoa)] || r.kyHieu} (tham chiếu)`, doi(r), { co: coChu - 2, uuTien: 60 });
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
  const doan = [...db.doan, ...dd.doan];
  for (const lp of lop) {
    for (const n of lp.dn.nhanh) for (let i = 0; i + 1 < n.diem.length; i++) doan.push([doi(n.diem[i]), doi(n.diem[i + 1])]);
    for (const n of lp.dn.noi) doan.push([doi(n.tu), doi(n.den)]);
    for (const [p, q] of lp.dn.ranKho?.chia || []) doan.push([doi(p), doi(q)]);
  }
  for (let i = 0; i < 3; i++) doan.push([dinh3[i], dinh3[(i + 1) % 3]]);
  const chu = datNhan(ds, { kn, nhanCu, khung, hopCam: l.hop, cham, doan });
  return {
    cacLop: [s('defs', {}, [...soc.values()].map(veSoc)), s('g', {}, vung), s('g', {}, l.duong), s('g', {}, duong), s('g', {}, noiBat),
      s('g', {}, diem), s('g', {}, dd.ve), s('g', {}, db.ve), s('g', {}, M ? veM(doi(M)) : []), ...l.so, chu.ve],
    nhan: chu.nhan,
  };
}
