// Cấu trúc một hệ 2 hoặc 3 cấu tử và các thao tác nhỏ trên nó.
// he = { id, soCauTu: 2 | 3, ten, muoiA, muoiB ('' khi 2 cấu tử), phaRan: { khóa: { congThuc, ten, mau } }, bang: [bang], taoLuc, suaLuc }
// Hệ 3 cấu tử, mỗi bảng một nhiệt độ: bang = { id, nhietDo: '25', donVi: 'pt' | 'g100' | 'mol1000', nguon, dong: [{ a, b, pha }],
//   ran: [{ pha, a, b, trangThai: 'ben' | 'thamChieu' }], giaBen? }
//   dong là bảng điểm dung dịch; ran là bảng pha rắn, chỉ lưu dòng người dùng thêm hoặc sửa (a, b là % ghi đè, trống thì tính từ công thức),
//   pha ghi ở cột pha rắn của dong tự có trong bảng pha rắn. giaBen: cho phép dùng pha "chỉ tham chiếu" (giả bền). Bảng chưa có ran là bảng cũ.
// Hệ 2 cấu tử, nhiệt độ ở từng dòng:  bang = { id, nhietDo: '', donVi, nguon, dong: [{ t, a, pha }] }, các bảng gộp lại khi vẽ
// t, a, b, pha giữ nguyên chữ đã nhập.
import { hienCongThuc, khaiTrien } from '../tinh/cong-thuc.js';
import { docSo, vietNguyen } from '../tinh/lam-tron.js';
import { KHOA_NUOC } from '../tinh/vung.js';
import { docPhaRan } from './doc-pha-ran.js';

// Bảng màu đã kiểm tra cho người mù màu, gán theo thứ tự cố định: muối A, muối B, rồi các pha khác.
export const MAU_NUOC = '#257de0';
export const BANG_MAU = ['#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
export const MAU_THUA = '#7a7a7a';

export const taoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** Không có muối B thì là hệ 2 cấu tử. */
export function taoHe(muoiA = '', muoiB = '', ten = '') {
  const luc = new Date().toISOString();
  return { id: taoId(), soCauTu: muoiB ? 3 : 2, ten, muoiA, muoiB, phaRan: {}, bang: [], taoLuc: luc, suaLuc: luc };
}

export const laHai = (he) => he.soCauTu === 2;
/** Công thức các cấu tử, nước ở cuối. */
export const cauTu = (he) => [he.muoiA, ...(laHai(he) ? [] : [he.muoiB]), 'H2O'];

export const taoBang = (nhietDo = '', donVi = 'pt') => ({ id: taoId(), nhietDo, donVi, nguon: '', dong: [], ran: [] });

export const tenHe = (he) => he.ten?.trim() || cauTu(he).map((c) => hienCongThuc(c) || '?').join(' – ');

/** Khóa của các muối khan, undefined nếu công thức còn gõ dở. */
export const khoaMuoi = (he) => cauTu(he).slice(0, -1).map((m) => docPhaRan(m).pha[0]?.khoa);

/** Giá trị số của nhiệt độ đã nhập, null nếu chưa đúng. */
export const soNhietDo = (t) => {
  const d = docSo(t);
  return d.giaTri === undefined ? null : Number(d.giaTri);
};

export const vietNhietDo = (t) => `${vietNguyen(docSo(t).giaTri ?? t)} °C`;

/** Các bảng có nhiệt độ hợp lệ, xếp tăng dần (hệ 3 cấu tử). */
export const bangTheoNhietDo = (he) =>
  he.bang.filter((b) => soNhietDo(b.nhietDo) !== null).sort((p, q) => soNhietDo(p.nhietDo) - soNhietDo(q.nhietDo));

/** "từ −5 °C đến 100 °C" của các dòng trong những bảng này (hệ 2 cấu tử), '' nếu chưa có dòng nào. */
export function khoangNhietDo(dsBang) {
  const ds = dsBang.flatMap((b) => b.dong.map((d) => d.t)).filter((t) => soNhietDo(t) !== null).sort((p, q) => soNhietDo(p) - soNhietDo(q));
  if (!ds.length) return '';
  const [p, q] = [vietNhietDo(ds[0]), vietNhietDo(ds[ds.length - 1])];
  return p === q ? p : `từ ${p} đến ${q}`;
}

const maMau = (m) => /^#[0-9a-f]{6}$/i.test(m || '');

/** Màu của một pha rắn: màu đã lưu, hoặc màu theo thứ tự xuất hiện. */
export function mauPha(he, khoa) {
  if (khoa === KHOA_NUOC) return MAU_NUOC;
  const luu = he.phaRan[khoa]?.mau;
  return maMau(luu) ? luu : MAU_THUA;
}

/**
 * Ghi vào he.phaRan mọi pha rắn đang có trong các bảng, kèm màu chưa dùng. Giữ nguyên pha đã có.
 * Pha không còn dòng nào dùng thì bỏ, trừ khi người dùng đã đặt tên hoặc chọn màu cho nó.
 */
export function capNhatPhaRan(he) {
  const dung = new Map();
  const lay = (chuoi, ds) => docPhaRan(chuoi, ds).pha.forEach((p) => p.khoa !== KHOA_NUOC && dung.set(p.khoa, p.congThuc));
  for (const m of cauTu(he).slice(0, -1)) lay(m, {});
  for (const b of he.bang) {
    for (const d of b.dong) lay(d.pha, he.phaRan);
    for (const r of laHai(he) ? [] : b.ran || []) lay(r.pha, he.phaRan);
  }
  for (const [k, p] of Object.entries(he.phaRan)) if (!dung.has(k) && !p.ten && !p.giuMau) delete he.phaRan[k];
  const mauDung = new Set(Object.values(he.phaRan).map((p) => p.mau));
  for (const [khoa, congThuc] of dung) {
    if (he.phaRan[khoa] || !taoDuoc(congThuc, he)) continue;
    const mau = BANG_MAU.find((m) => !mauDung.has(m)) || MAU_THUA;
    mauDung.add(mau);
    he.phaRan[khoa] = { congThuc, ten: '', mau };
  }
  return he;
}

function taoDuoc(congThuc, he) {
  try {
    return !!khaiTrien(congThuc, cauTu(he));
  } catch {
    return false;
  }
}
