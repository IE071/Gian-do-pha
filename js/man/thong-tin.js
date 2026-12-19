// Cột thông tin cạnh giản đồ: đối tượng đang chọn, tổng lượng, chú thích, kiểu hình.
import { h, s, luaChon, nhomChon, oNhap } from '../giao-dien/dom.js';
import { doiKhoiLuong, KHOI_LUONG } from '../tinh/don-vi.js';
import { PhanSo } from '../tinh/phan-so.js';
import { docSo, vietNguyen, vietSo } from '../tinh/lam-tron.js';
import { nhietDo, tenPha, tenVung } from '../tinh/mo-ta.js';
import { tenPha2, tenVung2 } from '../tinh/mo-ta-2ct.js';
import { TEN_VI_TRI } from '../tinh/toa-do.js';
import { KHOA_NUOC } from '../tinh/vung.js';
import { toVung } from '../ve/ve-gian-do.js';
import { toVung2 } from '../ve/ve-2ct.js';
import { MUC, veSoc } from '../ve/nen-ve.js';

const LOP_TT = { 'Đã kết tinh': 'kt', 'Không còn dung dịch': 'kl', 'Không có số liệu': 'kl', 'Chỉ có chất rắn': 'kl' };
const theTrangThai = (t) => h('span', { class: `the-tt ${LOP_TT[t] || ''}` }, t);

/** Bảng % từng chất, kèm khối lượng nếu đã nhập tổng lượng. chat: { A, B?, W }. */
export function bangThanhPhan(tp, chat, n, tong) {
  return h('table', { class: 'bang-gon' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Chất'), h('th', { class: 'so' }, '%'), tong && h('th', { class: 'so' }, KHOI_LUONG[tong.dv].ten))),
    h('tbody', {}, Object.keys(chat).map((k) => h('tr', {}, h('td', {}, chat[k].ten), h('td', { class: 'so' }, vietSo(tp[k], n)),
      tong && h('td', { class: 'so' }, vietSo(PhanSo.tao(tong.so).nhan(typeof tp[k] === 'number' ? Number(tp[k].toPrecision(13)) : tp[k]).chia(100), n))))));
}

/** Ô nhập tổng lượng, đổi đơn vị thì quy đổi luôn con số. tl = { so: chuỗi, dv }. */
export function oTongLuong(tl, khiDoi) {
  const o = h('input', { type: 'text', inputmode: 'decimal', value: vietNguyen(tl.so), placeholder: 'vd 1000',
    onchange: (e) => khiDoi({ so: docSo(e.target.value).giaTri ?? e.target.value.trim(), dv: tl.dv }) });
  const d = docSo(tl.so);
  const loi = d.loi || (d.giaTri !== undefined && Number(d.giaTri) < 0 ? 'Khối lượng không thể âm' : '');
  if (loi) o.setAttribute('aria-invalid', 'true');
  return h('div', { class: 'ds' }, h('div', { class: 'tong' }, oNhap('Tổng lượng', o),
    oNhap('Đơn vị', luaChon(Object.entries(KHOI_LUONG).map(([k, v]) => [k, v.ten]), tl.dv, (dv) => {
      const moi = d.giaTri === undefined ? tl.so : doiKhoiLuong(d.giaTri, tl.dv, dv);
      khiDoi({ so: typeof moi === 'string' ? moi : String(moi.so()), dv });
    }))),
  loi && h('p', { class: 'bao loi' }, loi));
}

export const tongHopLe = (tl) => {
  const d = docSo(tl.so);
  return d.giaTri !== undefined && Number(d.giaTri) > 0 ? { so: d.giaTri, dv: tl.dv } : null;
};

const gom = (trangThai, pha) => h('div', { class: 'gom' }, theTrangThai(trangThai), pha?.length > 0 && h('span', {}, `Gồm ${pha.join(' + ')}`));

/**
 * Phần giải thích đối tượng đang chọn. mt: kết quả moTa / moTa2; có thể kèm truong (hai trường hợp ở nhiệt độ eutecti, chuyển pha),
 * khac (cùng thành phần ở từng nhiệt độ đang chồng), nutM (chữ của nút đặt M tại đây, bấm thì gọi khiDatM).
 */
export function khoiThongTin({ mt, chat, n, tongLuong, khiDoiTong, khiDatM }) {
  return h('div', { class: 'tt' },
    h('div', { class: 'tt-dau' }, mt.mau && h('span', { class: 'mau', style: `background:${mt.mau}` }), h('div', {}, h('h2', {}, mt.tieuDe), mt.phu && h('div', { class: 'phu' }, mt.phu))),
    mt.trangThai && gom(mt.trangThai, mt.pha),
    mt.truong?.length > 0 && h('div', { class: 'ds' }, mt.truong.map((x) => h('div', { class: 'ds truong' }, h('h3', { style: 'margin:0' }, x.ten), gom(x.trangThai, x.pha)))),
    (mt.yNghia || []).map((y) => h('p', {}, y)),
    mt.nutM && h('button', { type: 'button', class: 'nut nho', style: 'justify-self:start', onclick: khiDatM }, mt.nutM),
    mt.tp && [bangThanhPhan(mt.tp, chat, n, tongHopLe(tongLuong)), oTongLuong(tongLuong, khiDoiTong)],
    mt.khac?.length > 0 && h('div', { class: 'ds' }, h('h3', {}, mt.tieuDeKhac),
      mt.khac.map((t) => h('div', { class: 'gom' }, h('span', { class: 'so' }, t.ten), theTrangThai(t.trangThai), t.pha.length > 0 && h('span', {}, t.pha.join(' + '))))),
    (mt.ghiChu || []).map((g) => h('p', { class: 'phu' }, g)));
}

const oMau = (...con) => s('svg', { width: 30, height: 18, viewBox: '0 0 30 18', 'aria-hidden': 'true' }, con);
const oVung = (t) => () => [t.soc && s('defs', {}, veSoc(t.soc)), s('rect', { x: 0.5, y: 0.5, width: 29, height: 17, rx: 3, fill: t.fill, stroke: '#a9b5b1' })];
const net = (mau, dut) => s('line', { x1: 1, y1: 9, x2: 29, y2: 9, stroke: mau, 'stroke-width': 3, 'stroke-dasharray': dut ? '7 4' : null });
const diemSoLieu = { chu: 'Điểm số liệu. Đoạn nối giữa hai điểm là nội suy thẳng', ve: () => [s('circle', { cx: 15, cy: 9, r: 4, fill: '#fff', stroke: '#17211f', 'stroke-width': 2 })] };

/** Các dòng chú thích dùng chung cho cột bên và ảnh PNG: [{ ve: () => [SVG trong ô 30×18], chu }]. */
export function dongChuThich(lop, chat, ma) {
  const [chinh, phu] = lop;
  const kq = [];
  for (const v of chinh.dn.vung) {
    const t = toVung(v, chinh, chat, `${ma}-${v.khoa.replace(/\W/g, '')}`);
    const chu = { L: 'L: dung dịch chưa bão hòa', R: 'Chỉ có chất rắn' }[v.loai]
      || `${tenVung(chinh, v)}: dung dịch và ${v.pha.map((k) => tenPha(chinh, k)).join(', ')} rắn`;
    kq.push({ chu, ve: oVung(t) });
  }
  const pha = new Map();
  for (const l of lop) for (const nh of l.dn.nhanh) pha.set(nh.pha, l);
  for (const [k, l] of pha) kq.push({ chu: `Đường bão hòa ${tenPha(l, k)}`, ve: () => [net(l.ran.get(k).mau)] });
  if (phu) {
    kq.push({ chu: `Nét liền, có tô màu: ${nhietDo(chinh)}`, ve: () => [net('#17211f')] }, { chu: `Nét đứt: ${nhietDo(phu)}`, ve: () => [net('#17211f', true)] });
  }
  kq.push(diemSoLieu);
  return kq;
}

/** Chú thích của giản đồ 2 cấu tử, cùng dạng với dongChuThich. Các vùng cùng tên (một chất rắn ở cả hai phía) chỉ ghi một lần. */
export function dongChuThich2(lop, chat, ma) {
  const kq = [];
  const daCo = new Set();
  const ran = (k) => (k === KHOA_NUOC ? 'nước đá' : `${tenPha2(lop, k)} rắn`);
  for (const v of lop.gd.vung) {
    const chu = v.loai === 'L' ? 'L: dung dịch chưa bão hòa' : `${tenVung2(lop, v)}: ${v.loai === 'L1' ? `dung dịch và ${ran(v.pha[0])}` : 'chỉ có chất rắn'}`;
    if (daCo.has(chu)) continue;
    daCo.add(chu);
    kq.push({ chu, ve: oVung(toVung2(v, lop, chat, `${ma}-${v.khoa.replace(/\W/g, '')}`)) });
  }
  for (const k of new Set(lop.gd.nhanh.map((x) => x.pha))) {
    kq.push({ chu: k === KHOA_NUOC ? 'Đường nước đá: dung dịch bắt đầu đóng băng' : `Đường bão hòa ${tenPha2(lop, k)}`, ve: () => [net(lop.ran.get(k).mau)] });
  }
  for (const v of lop.gd.vach) {
    kq.push({ chu: `Vạch ${tenPha2(lop, v.pha)}: chất rắn ngậm nước, thành phần cố định`, ve: () => [s('line', { x1: 15, y1: 1, x2: 15, y2: 17, stroke: lop.ran.get(v.pha).mau, 'stroke-width': 3 })] });
  }
  const loai = [...new Set(lop.gd.baPha.map((b) => b.loai))].map((l) => (l === 'eutecti' ? 'E: eutecti' : 'P: chuyển pha'));
  if (loai.length) {
    kq.push({ chu: `Đoạn ngang: nhiệt độ có ba pha cùng lúc (${loai.join(', ')})`,
      ve: () => [s('line', { x1: 1, y1: 9, x2: 29, y2: 9, stroke: '#4b5a57', 'stroke-width': 1.6 }), s('circle', { cx: 15, cy: 9, r: 4.5, fill: MUC, stroke: '#fff', 'stroke-width': 1.5 })] });
  }
  kq.push(diemSoLieu);
  return kq;
}

/** dong: kết quả dongChuThich hoặc dongChuThich2. */
export const khoiChuThich = (dong) =>
  h('ul', { class: 'chu-thich' }, dong.map((d) => h('li', {}, oMau(d.ve()), h('span', {}, d.chu))));

const oChon = (chu, gt, doi) => h('label', { class: 'chon' }, h('input', { type: 'checkbox', checked: gt, onchange: (e) => doi(e.target.checked) }), chu);
const khoiLuoiNhan = ({ luoi, nhan, coNhanKeo, khiDoi }) => [
  h('div', {}, oChon('Hiện lưới', luoi, (v) => khiDoi({ luoi: v })), oChon('Hiện nhãn vùng và điểm', nhan, (v) => khiDoi({ nhan: v }))),
  coNhanKeo && h('button', { type: 'button', class: 'nut nho', onclick: () => khiDoi({ nhanKeo: {} }) }, 'Xếp lại nhãn tự động')];

/** Hệ 2 cấu tử: trục nước bên trái hay bên phải, lưới, nhãn. */
export const khoiKieuHinh2 = ({ nuocPhai, ...tuy }) => h('div', {},
  h('div', {}, h('h3', {}, 'Trục 100 % nước nằm ở'), nhomChon([[false, 'Bên trái'], [true, 'Bên phải']], nuocPhai, (v) => tuy.khiDoi({ nuocPhai: v }), 'Bên của trục nước')),
  khoiLuoiNhan(tuy));

/** Chọn vị trí từng chất, góc vuông, tỉ lệ, lưới, nhãn. */
export function khoiKieuHinh({ tamGiac, dinh, luoi, nhan, coNhanKeo, chat, khiDoi }) {
  const doiCho = (vt, k) => {
    const cu = dinh[vt];
    const kia = Object.keys(dinh).find((x) => dinh[x] === k);
    khiDoi({ dinh: { ...dinh, [vt]: k, [kia]: cu } });
  };
  return h('div', {},
    h('div', {}, h('h3', {}, 'Chất ở từng đỉnh'), h('div', { class: 'dat-dinh' }, ['trai', 'tren', 'phai'].map((vt) =>
      oNhap(TEN_VI_TRI[vt], luaChon(['W', 'A', 'B'].map((k) => [k, chat[k].ten]), dinh[vt], (k) => doiCho(vt, k)))))),
    tamGiac.kieu === 'vuong' && h('div', {}, h('h3', {}, 'Góc vuông nằm ở'),
      nhomChon([['trai', 'Dưới trái'], ['phai', 'Dưới phải']], tamGiac.gocVuong, (v) => khiDoi({ gocVuong: v }), 'Góc vuông')),
    tamGiac.kieu === 'can' && h('label', { class: 'o' }, h('span', {}, `Chiều cao so với cạnh đáy: ${vietSo(tamGiac.tiLe, 2)}`),
      h('input', { type: 'range', min: 0.4, max: 1.6, step: 0.05, value: tamGiac.tiLe, oninput: (e) => {
        e.target.previousSibling.textContent = `Chiều cao so với cạnh đáy: ${vietSo(e.target.value, 2)}`;
        khiDoi({ tiLe: Number(e.target.value) }, true);
      } })),
    khoiLuoiNhan({ luoi, nhan, coNhanKeo, khiDoi }));
}
