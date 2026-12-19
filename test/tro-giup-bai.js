// Hàm dùng chung cho test các dạng bài tập: giải một dạng, gom chữ của lời giải, kiểm tra 5 bước và kiểm tra chéo.
import { bang, dung } from './bo-chay.js';
import { chuanGianDo, dungLop, dungLop2 } from '../js/du-lieu/gian-do.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { O, boi2, boi3, tenDiem, timDang } from '../js/tinh/dang-bai.js';

const P = PhanSo.tao;
export const BO = layBo();
/** Số đề cho viết như người dùng gõ → giá trị đưa vào hàm giải (giống giaiBai ở màn bài tập). */
const doc1 = (k, v) => {
  const loai = O[k]?.loai;
  if (loai === 'chu') return tenDiem(v, O[k].macDinh);
  return k === 'tim' || ['ran', 'chon', 'chat'].includes(loai) ? v : P(v);
};
const soDe = (de) => Object.fromEntries(Object.entries(de).filter(([k]) => k !== 'lop').map(([k, v]) => [k, doc1(k, v)]));

const DU2 = new Map();
/** Giải dạng id của hệ 2 cấu tử he; số đề cho viết như người dùng gõ. */
export function giai2(he, id, de, tuy = {}) {
  if (!DU2.has(he.id)) DU2.set(he.id, dungLop2(he, BO));
  const { lop, chat } = DU2.get(he.id);
  return timDang(true, id).giai(boi2(lop, chat, tuy), soDe(de));
}

/** Dựng các lớp của giản đồ 3 cấu tử; g chọn bảng (mặc định bảng đầu). */
export const du3 = (he, g = chuanGianDo({})) => dungLop(he, g, BO);
/** Giải dạng id của hệ 3 cấu tử he; de.lop là chỉ số nhiệt độ trong giản đồ g. */
export function giai3(he, id, de, tuy = {}, g = undefined) {
  return timDang(false, id).giai(boi3(du3(he, g), { ...tuy, lop: de.lop ?? 0 }), soDe(de));
}

/** Mọi chữ của kết quả: đề, đáp số, lý do, 5 bước (cả phần phụ), kiểm tra chéo. */
export const het = (kq) => [kq.de || '', ...(kq.ketQua || []), ...(kq.khongDuoc || []),
  ...(kq.buoc || []).flatMap((b) => [b.ten, ...b.giai, ...b.dong, ...(b.doan || []).flatMap((d) => [...d.giai, ...d.dong]),
    ...(b.phu || []).flatMap((p) => [p.ten, ...(p.giai || []), ...(p.dong || [])])]),
  ...(kq.kiemCheo?.buoc || []).flatMap((b) => [b.ten, ...(b.giai || []), ...(b.dong || [])]), kq.kiemCheo?.ket || ''].join('\n');
export const co = (kq, ...doan) => doan.forEach((d) => dung(het(kq).includes(d), `thiếu "${d}" trong:\n${het(kq)}`));
export const khongCo = (kq, ...doan) => doan.forEach((d) => dung(!het(kq).includes(d), `không được có "${d}" trong:\n${het(kq)}`));
/** Lời giải đủ 5 bước, không bước nào trống, kiểm tra chéo khớp, không rút gọn "dung dịch" thành "dịch". */
export function namBuocKhop(kq) {
  dung(!kq.khongDuoc, het(kq));
  dung(!!kq.de, 'thiếu đề bài bằng lời');
  bang(kq.buoc.map((b) => b.ten.slice(0, 7)), ['Bước 1.', 'Bước 2.', 'Bước 3.', 'Bước 4.', 'Bước 5.']);
  dung(kq.buoc.every((b) => b.giai.length > 0 || b.doan?.some((d) => d.giai.length)), `có bước trống:\n${het(kq)}`);
  dung(kq.kiemCheo?.khop, `kiểm tra chéo không khớp:\n${het(kq)}`);
  dung(!het(kq).replace(/dung dịch|dịch chuyển/gi, '').includes('dịch'), `có chữ "dịch" đứng riêng:\n${het(kq)}`);
}
/** Lượng từng pha của một mục đòn bẩy: ["ký hiệu: lượng"]. */
export const luong = (x) => x.kq.pha.map((p) => `${p.ky}: ${p.m.chuoi(2)}`);
/** Lượng pha có khóa chất khoa (hoặc ký hiệu ky) trong mục đòn bẩy x, số thực. */
export const luongCua = (x, khoa) => x.kq.pha.find((p) => p.khoa === khoa || p.ky === khoa).m.so();
