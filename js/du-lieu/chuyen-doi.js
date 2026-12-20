// Chuyển hệ lưu ở cấu trúc cũ sang cấu trúc hai bảng (điểm dung dịch, pha rắn) của hệ 3 cấu tử.
// Bảng 3 cấu tử chưa có mảng `ran` là bảng cũ: mọi dòng đều bị coi là điểm dung dịch, kể cả dòng chép thành phần pha rắn.
// Dòng có vẻ là thành phần pha rắn thì hỏi người dùng (hop-chuyen-doi.js), không tự chuyển lặng lẽ.
import { docSo, vietSo } from '../tinh/lam-tron.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { sangPhanTram } from '../tinh/don-vi.js';
import { layBo } from '../tinh/nguyen-tu-khoi.js';
import { tenKhoang } from '../tinh/ten-chat.js';
import { KHOA_NUOC } from '../tinh/vung.js';
import { docPhaRan } from './doc-pha-ran.js';
import { laHai, vietNhietDo } from './he.js';
import { phanTichHe, thanhPhanRan, thu } from './kiem-tra-bang.js';

/** Lệch tối đa (theo %, từng muối) so với thành phần tính từ công thức: CHAC thì chắc là pha rắn, NGHI thì hỏi lại. */
export const CHAC = 0.5;
export const NGHI = 3;

export const laBangCu = (he, bang) => !laHai(he) && !Array.isArray(bang.ran);

export const tenGoi = (he, khoa, congThuc) => he.phaRan[khoa]?.ten || tenKhoang(congThuc) || hienCongThuc(congThuc);

/** Thành phần % của một dòng (PhanSo), null nếu số chưa đúng. */
function tpDong(he, bang, d, M) {
  const [a, b] = [docSo(d.a), docSo(d.b)];
  if (a.giaTri === undefined || b.giaTri === undefined) return null;
  if (bang.donVi === 'mol1000' && (!M.A || !M.B)) return null;
  return thu(() => sangPhanTram(a.giaTri, b.giaTri, bang.donVi, M)).kq || null;
}

/** Thành phần một pha theo bộ đang dùng và cả hai bộ có sẵn (số liệu chép từ tài liệu có thể theo bộ nào cũng được). */
function tpCacBo(congThuc, he, bo) {
  return [bo, layBo({ bo: 'lop' }), layBo({ bo: 'iupac' })].map((x) => thu(() => thanhPhanRan(congThuc, he, x)).kq).filter(Boolean);
}

const lech = (tp, ds) => Math.min(...ds.map((q) => Math.max(Math.abs(tp.A.so() - q.A.so()), Math.abs(tp.B.so() - q.B.so()))));
const vietTp = (tp, ten) => `${vietSo(tp.A, 2)} % ${ten.A}; ${vietSo(tp.B, 2)} % ${ten.B}`;

/**
 * Các dòng của bảng có vẻ là thành phần pha rắn: [{ i, khoa, congThuc, pha (chữ sẽ ghi vào bảng pha rắn), chac, lyDo, trangThai, lyDoTrangThai }].
 * chac: số trùng thành phần tính từ công thức của chính pha ghi ở dòng đó. Còn lại là nghi, để người dùng tự quyết.
 * trangThai đề nghị: bền nếu pha có ở một điểm dung dịch khác của bảng, không thì chỉ tham chiếu.
 */
export function doanDongRan(he, bang, bo) {
  const { M } = phanTichHe(he, bo);
  const ten = { A: hienCongThuc(he.muoiA), B: hienCongThuc(he.muoiB) };
  const phaDong = bang.dong.map((d) => docPhaRan(d.pha, he.phaRan).pha);
  const ung = new Map();
  for (const p of [...phaDong.flat(), ...Object.entries(he.phaRan).map(([khoa, p]) => ({ khoa, congThuc: p.congThuc }))]) {
    if (p.khoa === KHOA_NUOC || ung.has(p.khoa)) continue;
    const ds = tpCacBo(p.congThuc, he, bo);
    if (ds.length) ung.set(p.khoa, { ...p, ds });
  }
  const kq = [];
  bang.dong.forEach((d, i) => {
    const tp = tpDong(he, bang, d, M);
    const pha = phaDong[i];
    if (!tp || pha.some((p) => p.khoa === KHOA_NUOC)) return;
    const mot = pha.length === 1 ? ung.get(pha[0].khoa) : null;
    const goi = (u) => `${tenGoi(he, u.khoa, u.congThuc)} (${hienCongThuc(u.congThuc)})`;
    const them = (u, chac, lyDo, giuChu) => kq.push({ i, khoa: u.khoa, congThuc: u.congThuc, pha: giuChu ? d.pha : u.congThuc, chac, lyDo });
    if (mot) {
      const x = lech(tp, mot.ds);
      if (x <= CHAC) return them(mot, true, `số trùng thành phần ${goi(mot)} tính từ công thức (${vietTp(mot.ds[0], ten)})`, true);
      if (x <= NGHI) return them(mot, false, `số gần thành phần ${goi(mot)} tính từ công thức (${vietTp(mot.ds[0], ten)}), lệch ${vietSo(x, 2)} %`, true);
    }
    const khac = [...ung.values()].find((u) => !pha.some((p) => p.khoa === u.khoa) && lech(tp, u.ds) <= CHAC);
    if (khac) return them(khac, false, `số trùng thành phần ${goi(khac)} tính từ công thức, nhưng cột pha rắn ghi “${String(d.pha).trim()}”`, false);
    if (mot && tp.W.soVoi(0) <= 0) return them(mot, false, 'tổng hai muối bằng 100 % nên không còn nước, không thể là dung dịch', true);
    return undefined;
  });
  const laRan = new Set(kq.map((x) => x.i));
  for (const x of kq) {
    const coDiem = phaDong.some((ds, j) => !laRan.has(j) && ds.some((p) => p.khoa === x.khoa));
    x.trangThai = coDiem ? 'ben' : 'thamChieu';
    x.lyDoTrangThai = coDiem ? `có điểm dung dịch ở ${vietNhietDo(bang.nhietDo)} cân bằng với pha này`
      : `không có điểm dung dịch nào ở ${vietNhietDo(bang.nhietDo)} cân bằng với pha này`;
  }
  return kq;
}

/** Trạng thái đề nghị cho pha khoa đưa vào bảng pha rắn: bền nếu có điểm dung dịch của bảng cân bằng với nó, không thì chỉ tham chiếu. */
export const deNghiTrangThai = (he, bang, khoa) =>
  (bang.dong.some((d) => docPhaRan(d.pha, he.phaRan).pha.some((p) => p.khoa === khoa)) ? 'ben' : 'thamChieu');

/**
 * Chuyển cấu trúc một hệ (sửa thẳng vào he). Bảng cũ không có dòng nào đáng ngờ thì chỉ thêm bảng pha rắn rỗng, số liệu giữ nguyên.
 * Trả về { doi: có bảng nào vừa chuyển, hoi: [{ he, bang, dong: kết quả doanDongRan }] } là các bảng cần hỏi người dùng.
 */
export function chuyenHe(he, bo) {
  let doi = false;
  const hoi = [];
  for (const bang of he.bang) {
    if (!laBangCu(he, bang)) continue;
    const dong = doanDongRan(he, bang, bo);
    if (dong.length) hoi.push({ he, bang, dong });
    else {
      bang.ran = [];
      doi = true;
    }
  }
  return { doi, hoi };
}

/**
 * Đưa các dòng đã chọn ([{ i, pha, trangThai }], i là chỉ số trong bang.dong) sang bảng pha rắn, giữ số làm số ghi đè (đổi ra % nếu bảng
 * dùng đơn vị khác). Dòng không chọn giữ nguyên là điểm dung dịch. Sau khi gọi, bảng đã ở cấu trúc mới.
 */
export function tachDong(he, bang, chon, bo) {
  const { M } = phanTichHe(he, bo);
  const moi = chon.map(({ i, pha, trangThai }) => {
    const d = bang.dong[i];
    const tp = bang.donVi === 'pt' ? null : tpDong(he, bang, d, M);
    const luu = (x) => docSo(x.chuoi(4)).giaTri; // dạng lưu: dấu chấm thập phân, như các ô số khác
    return { pha, a: tp ? luu(tp.A) : d.a, b: tp ? luu(tp.B) : d.b, trangThai: trangThai === 'thamChieu' ? 'thamChieu' : 'ben' };
  });
  const bo2 = new Set(chon.map((x) => x.i));
  const khoa = (r) => docPhaRan(r.pha, he.phaRan).pha[0]?.khoa;
  // Pha đã có ở bảng pha rắn (người dùng ghi) thì giữ dòng đó; hai dòng cùng pha thì lấy dòng đầu.
  const daCo = new Set((bang.ran || []).map(khoa));
  const them = moi.filter((r) => !daCo.has(khoa(r)) && daCo.add(khoa(r)));
  bang.dong = bang.dong.filter((_, i) => !bo2.has(i));
  bang.ran = [...(bang.ran || []), ...them];
  return bang;
}
