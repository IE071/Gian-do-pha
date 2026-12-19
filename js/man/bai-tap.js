// Khối bài tập ở cột bên của màn giản đồ: chọn dạng bài, nhập số đề cho, xem lời giải từng bước; đường đi vẽ lên giản đồ.
// Phần giải nằm ở js/tinh (dang-bai.js), ở đây chỉ đọc ô nhập và hiện kết quả.
import { h, luaChon, nhomChon, oNhap } from '../giao-dien/dom.js';
import { vietGon } from '../tinh/don-bay.js';
import { KHOI_LUONG } from '../tinh/don-vi.js';
import { docSo, vietNguyen } from '../tinh/lam-tron.js';
import { PhanSo } from '../tinh/phan-so.js';
import { O, boiCanh, dsDang } from '../tinh/dang-bai.js';
import { bangBuoc, bangKetQua, dsBuoc, hinhDonBay } from './loi-giai.js';

const tenDv = (bai) => KHOI_LUONG[bai?.dv]?.ten || 'g';
const timDang = (laHai, id) => dsDang(laHai).find((d) => d.id === id) || null;
export const tenDang = (laHai, id) => timDang(laHai, id)?.ten || '';
/** Các mục đòn bẩy tính được của kết quả bài. */
const dsDB = (kq) => (kq?.donBay || []).filter((x) => x.kq && !x.kq.loi);
const tenDB = (x) => x.ten || 'Điểm cuối';

/** Nhãn ô k của dạng d: thay {muoi}, {B} bằng tên muối; ô khối lượng ghi thêm đơn vị. */
function nhanO(d, k, chat, dv) {
  const chu = (d.nhan?.[k] || O[k].nhan).replace('{muoi}', chat.A.ten).replace('{B}', chat.B?.ten || '');
  return O[k].loai === 'luong' ? chu.replace(/( \(|$)/, `, ${dv}$1`) : chu;
}

/** Trạng thái khi chọn dạng id: giữ số đã gõ, ô còn trống thì lấy từ điểm M và tổng lượng đang đặt. */
export function chonDang(bai, id, g) {
  const de = { ...(bai?.de || {}) };
  const dien = { m: g.tongLuong?.so?.trim(), a: g.M?.a, b: g.M?.b, t: g.M?.t };
  for (const [k, v] of Object.entries(dien)) if ((de[k] ?? '') === '' && v) de[k] = k === 'm' ? v : vietNguyen(v);
  return { dang: id, de, dv: bai?.dv || g.tongLuong?.dv || 'g', mo: false };
}

/** Đọc ô nhập rồi giải. Trả về { kq } (kết quả của dạng bài) hoặc { loi: [câu] } khi ô nhập chưa đúng. */
export function giaiBai({ du, laHai }, bai, { n, cach }) {
  const d = timDang(laHai, bai?.dang);
  if (!d) return { loi: ['Chưa chọn dạng bài.'] };
  const dv = tenDv(bai);
  const de = {};
  const loi = [];
  for (const k of d.o) {
    const o = O[k];
    const chu = String(bai.de?.[k] ?? '').trim();
    const ten = nhanO(d, k, du.chat, dv);
    if (o.loai === 'lop') de[k] = Number(chu) || 0;
    else if (o.loai === 'ran') {
      if (chu) de[k] = chu;
      else loi.push(`Chưa chọn ô "${ten}".`);
    } else {
      const x = docSo(chu);
      if (x.trong) {
        if (!o.tuy) loi.push(`Chưa nhập ô "${ten}".`);
      } else if (x.loi) loi.push(`Ô "${ten}": ${x.loi}`);
      else de[k] = PhanSo.tao(x.giaTri);
    }
  }
  if (loi.length) return { loi };
  return { kq: d.giai(boiCanh(du, laHai, { n, cach, dv }, de.lop ?? 0), de) };
}

/** Phần vẽ lên giản đồ: { duong, donBay, mocA, mocT } (hai mốc trục chỉ dùng cho hệ 2 cấu tử). null nếu bài không có hình. */
export function hinhBai(ketQua, laHai, chonDB, n) {
  const kq = ketQua?.kq;
  if (!kq || kq.khongDuoc) return null;
  const vt = laHai ? (d) => ({ a: d.a.so(), T: d.t.so() }) : (d) => ({ a: d.tp.A.so(), b: d.tp.B.so() });
  const duong = { diem: kq.hinh.diem.map((d) => ({ ky: d.ky, vai: d.vai, vt: vt(d) })), mui: kq.hinh.mui };
  const db = dsDB(kq);
  const x = db[Math.min(chonDB, db.length - 1)];
  const viTri = laHai ? (tp) => ({ a: tp.A.so(), T: x.t.so() }) : (tp) => ({ a: tp.A.so(), b: tp.B.so() });
  const khac = (ds) => ds.filter((v, i) => ds.findIndex((w) => w.soVoi(v) === 0) === i);
  const diem = laHai ? kq.hinh.diem : [];
  return {
    duong, donBay: x?.dung ? hinhDonBay(x.dung, viTri) : null,
    mocA: laHai ? khac([...diem.map((d) => d.a), ...(x?.dung ? x.dung.pha.map((p) => p.tp.A) : [])]) : [],
    mocT: khac(diem.map((d) => d.t)).map((t) => ({ T: t.so(), chu: vietGon(t, n) })),
  };
}

function veKetQua(ketQua, { dv, n, chonDB, mo, khiChonDB }) {
  if (ketQua.loi) return h('div', { class: 'bao loi' }, h('ul', {}, ketQua.loi.map((x) => h('li', {}, x))));
  const { kq } = ketQua;
  if (kq.khongDuoc) {
    return h('div', { class: 'bao canh-bao ds' }, h('strong', {}, 'Bài này không làm được'), kq.khongDuoc.map((x) => h('p', {}, x)));
  }
  const muc = (khoa, tieuDe, noiDung, macDinh = false) => h('details', { open: mo[khoa] ?? macDinh, ontoggle: (e) => { mo[khoa] = e.target.open; } },
    h('summary', {}, tieuDe), h('div', { class: 'ds' }, noiDung));
  const db = dsDB(kq);
  return h('div', { class: 'ds' },
    h('h3', { style: 'margin:0' }, 'Kết quả'),
    h('ul', { class: 'ket-qua' }, kq.ketQua.map((x) => h('li', {}, x))),
    kq.dienBien && h('h3', { style: 'margin:0' }, 'Diễn biến'), kq.dienBien && h('div', { class: 'dien-bien' }, bangBuoc(kq.dienBien)),
    db.length > 0 && h('h3', { style: 'margin:0' }, db.length === 1 && db[0].ten ? `Lượng từng pha (${db[0].ten.charAt(0).toLowerCase()}${db[0].ten.slice(1)})` : 'Lượng từng pha'),
    db.length > 0 && bangKetQua(Object.assign(db.map((x, i) => ({ ...x, khoa: String(i), ten: tenDB(x) })), { dv }), n),
    db.length > 1 && h('div', { class: 'ds' }, h('span', { class: 'phu' }, 'Đòn bẩy vẽ trên giản đồ'),
      nhomChon(db.map((x, i) => [String(i), tenDB(x)]), String(Math.min(chonDB, db.length - 1)), (v) => khiChonDB(Number(v)), 'Đòn bẩy vẽ trên giản đồ')),
    muc('buoc', 'Lời giải từng bước', dsBuoc(kq.buoc), true),
    db.map((x, i) => muc(`db${i}`, `Đòn bẩy từng bước${db.length > 1 ? `: ${tenDB(x).charAt(0).toLowerCase()}${tenDB(x).slice(1)}` : ''}`, dsBuoc(x.kq.buoc))));
}

/**
 * Khối bài tập. bai: trạng thái lưu trong phiên { dang, de: { ô: chuỗi }, dv, mo (đang hiện lời giải) } hoặc null.
 * ketQua: kết quả giaiBai đang hiện. khiNhap(): vừa gõ vào ô (chỉ cần lưu); khiDoi(baiMoi, giaiNgay): đổi dạng, đơn vị, nhiệt độ hoặc bấm Giải.
 */
export function khoiBaiTap({ du, laHai, g, bai, ketQua, chonDB, n, cach, mo, khiNhap, khiDoi, khiBo, khiChonDB, khiDoiLamTron }) {
  const d = timDang(laHai, bai?.dang);
  const dau = [
    h('h2', { style: 'margin:0' }, 'Bài tập'),
    oNhap('Dạng bài', luaChon([['', 'Chọn dạng bài'], ...dsDang(laHai).map((x) => [x.id, x.ten])], d?.id || '', (id) => khiDoi(id ? chonDang(bai, id, g) : null, false))),
  ];
  if (!d) {
    return [...dau, h('p', { class: 'phu', style: 'margin:0' }, 'Chọn dạng bài rồi nhập số đề cho. App giải từng bước, nêu biến đổi về pha và lượng, vẽ đường đi lên giản đồ. Bài không làm được thì app nói vì sao.')];
  }
  const dv = tenDv(bai);
  const lop = Number(bai.de.lop) || 0;
  const c = boiCanh(du, laHai, { n, cach, dv }, lop);
  const doi = (k, v, veLai = false) => {
    bai.de[k] = v;
    if (veLai) khiDoi(bai, false);
    else khiNhap();
  };
  const o = d.o.map((k) => {
    const { loai, tuy } = O[k];
    const ten = nhanO(d, k, du.chat, dv);
    if (loai === 'lop') return oNhap(ten, luaChon(du.lop.map((l, i) => [String(i), `${vietNguyen(l.nhietDo)} °C`]), String(lop), (v) => doi(k, v, true)));
    if (loai === 'ran') {
      const ds = (d.chon ? d.chon(c) : []).map((x) => [x.khoa, x.ten]);
      if (!ds.some(([v]) => v === bai.de[k])) bai.de[k] = ds[0]?.[0] || '';
      return oNhap(ten, ds.length ? luaChon(ds, bai.de[k], (v) => doi(k, v)) : h('span', { class: 'phu' }, 'Bảng chưa có chất rắn hợp với dạng này'));
    }
    return oNhap(ten, h('input', { type: 'text', inputmode: loai === 'nhiet' ? 'text' : 'decimal', autocomplete: 'off', value: bai.de[k] ?? '', 'aria-label': ten,
      placeholder: tuy ? 'để trống được' : '', oninput: (e) => doi(k, e.target.value) }));
  });
  const coLuong = d.o.some((k) => O[k].loai === 'luong');
  const canHai = d.hai && (!Array.isArray(du.lop) || du.lop.length < 2);
  const form = h('form', { class: 'ds', onsubmit: (e) => { e.preventDefault(); khiDoi({ ...bai, mo: true }, true); } },
    h('div', { class: 'bai-luoi' }, o,
      coLuong && oNhap('Đơn vị khối lượng', luaChon(Object.entries(KHOI_LUONG).map(([k, v]) => [k, v.ten]), bai.dv || 'g', (v) => { bai.dv = v; khiDoi(bai, false); }))),
    canHai && h('p', { class: 'bao canh-bao' }, 'Dạng này cần hai nhiệt độ: chọn thêm nhiệt độ thứ hai ở thanh phía trên giản đồ.'),
    h('div', { class: 'bai-nut' }, h('button', { class: 'nut chinh' }, 'Giải'), bai.mo && h('button', { type: 'button', class: 'nut', onclick: khiBo }, 'Bỏ bài')));
  const lamTron = h('div', { class: 'lam-tron' },
    h('div', { class: 'o' }, h('span', {}, 'Làm tròn'), nhomChon([['hien', 'Khi hiện số'], ['buoc', 'Từng bước']], cach, (v) => khiDoiLamTron({ lamTron: v }), 'Cách làm tròn')),
    h('label', { class: 'o' }, h('span', {}, 'Số chữ số'), luaChon([0, 1, 2, 3, 4, 5, 6].map((x) => [String(x), String(x)]), String(n), (v) => khiDoiLamTron({ soChuSo: Number(v) }))));
  const hienBai = bai.mo && ketQua?.kq && !ketQua.kq.khongDuoc;
  return [...dau, form, lamTron,
    hienBai && g.M && h('p', { class: 'phu', style: 'margin:0' }, 'Đang vẽ bài tập nên điểm M và đòn bẩy tại M tạm ẩn. Bấm "Bỏ bài" để xem lại.'),
    bai.mo && ketQua && veKetQua(ketQua, { dv, n, chonDB, mo, khiChonDB })];
}
