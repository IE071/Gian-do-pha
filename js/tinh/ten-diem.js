// Tên điểm do người dùng đặt, lưu trong giản đồ: { khóa: tên }. Khóa theo thành phần điểm nên không phụ thuộc thứ tự dòng.
// Các bộ tính luôn dùng tên mặc định; app chỉ thay tên lúc hiện (chữ trên giản đồ, lời giải, chú thích).
import { tenE } from './mo-ta.js';
import { tenBaPha } from './mo-ta-2ct.js';
import { kieuDiemHaiPha } from './vung.js';

/** Khóa của một điểm số liệu (hệ 3 cấu tử: a, b; hệ 2 cấu tử: a, T). */
export const khoaDiemSo = (d) => `diem:${d.a},${d.T ?? d.b}`;
export const khoaRan = (khoa) => `ran:${khoa}`;
export const khoaDinhDiem = (k) => `dinh:${k}`;
export const khoaBai = (ky) => (ky === 'M' ? 'M' : `bai:${ky}`);

/** Khóa tên của đối tượng đang chọn trên giản đồ, null nếu đối tượng không phải điểm. */
export function khoaCua(chon) {
  if (chon?.loai === 'diem') return khoaDiemSo(chon.vat);
  if (chon?.loai === 'ran' || chon?.loai === 'thamChieu') return khoaRan(chon.vat);
  if (chon?.loai === 'dinh') return khoaDinhDiem(chon.vat);
  if (chon?.loai === 'nuoc') return khoaDinhDiem('W');
  return chon?.loai === 'vung' ? 'M' : null;
}

/** Các điểm ba pha hoặc hai pha đang có tên mặc định: [{ d: điểm, mac: tên mặc định, cungKetTinh }]. lops: lớp 3 cấu tử hoặc [lớp 2 cấu tử]. */
function diemBatBien(lops, hai) {
  return lops.flatMap((lp) => (hai
    ? lp.gd.baPha.map((b) => ({ d: b.e, mac: tenBaPha(lp.gd, b), cungKetTinh: b.loai === 'eutecti' }))
    : lp.dn.haiPha.map((d) => ({ d, mac: tenE(lp.dn, d), cungKetTinh: kieuDiemHaiPha(d, ...d.pha.map((k) => lp.ran.get(k)))?.cungKetTinh !== false }))));
}

/** Bảng thay tên: Map tên mặc định → tên người dùng đặt. */
export function bangTen(ten, lops, hai) {
  const kq = new Map();
  for (const [khoa, moi] of Object.entries(ten)) {
    if (khoa === 'M') kq.set('M', moi);
    if (khoa.startsWith('bai:')) kq.set(khoa.slice(4), moi);
  }
  for (const { d, mac } of diemBatBien(lops, hai)) if (ten[khoaDiemSo(d)]) kq.set(mac, ten[khoaDiemSo(d)]);
  return kq;
}

/** Ký tự nằm trong một tên điểm hoặc trong dãy tên viết liền (đoạn "MK", "S₁M"). */
const DAY = /[\p{L}\p{N}′]+/gu;
/** Mọi tên mặc định app có thể viết liền nhau, để tách đúng một đoạn như "A₄M′". */
const TEN_APP = ['M', 'K', 'E', 'P', 'S', 'B', 'Q', 'D', 'G', 'H', 'N', 'R', 'A', 'L'].flatMap((c) => ['', '′', '₁', '₂', '₃', '₄', '₅'].map((s) => c + s));

/**
 * Hàm thay tên trong một đoạn chữ. Chỉ thay khi cả dãy chữ ghép được từ các tên điểm nên chữ thường và công thức không đổi.
 * Thay cùng một lượt nên đổi chéo hai tên vẫn đúng.
 */
export function doiChu(doi) {
  if (!doi.size) return (x) => x;
  const ten = [...new Set([...doi.keys(), ...TEN_APP])].sort((p, q) => q.length - p.length);
  const tach = (chu) => {
    const kq = [];
    for (let i = 0; i < chu.length;) {
      const t = ten.find((n) => chu.startsWith(n, i));
      if (!t) return null;
      kq.push(t);
      i += t.length;
    }
    return kq;
  };
  return (s) => String(s).replace(DAY, (day) => tach(day)?.map((t) => doi.get(t) ?? t).join('') ?? day);
}

/** Đặt tên hàng loạt kiểu sách: a, b cho điểm độ tan ở hai cạnh; E, P cho điểm eutecti, chuyển tiếp; A1, A2… cho các điểm của bài. */
export function tenTheoSach(lops, hai, diemBai = []) {
  const kq = {};
  const dem = (ds, chu) => ds.forEach((d, i) => { kq[khoaDiemSo(d)] = ds.length > 1 ? `${chu}${i + 1}` : chu; });
  if (!hai) {
    const haiCauTu = (loc) => lops.flatMap((lp) => lp.dn.diem.filter((d) => d.pha.length === 1 && loc(d)));
    dem(haiCauTu((d) => Number(d.b) === 0), 'a');
    dem(haiCauTu((d) => Number(d.a) === 0), 'b');
  }
  const bb = diemBatBien(lops, hai);
  dem(bb.filter((x) => x.cungKetTinh).map((x) => x.d), 'E');
  dem(bb.filter((x) => !x.cungKetTinh).map((x) => x.d), 'P');
  diemBai.filter((d) => d.ky !== 'M').forEach((d, i) => { kq[khoaBai(d.ky)] = `A${i + 1}`; });
  return kq;
}
