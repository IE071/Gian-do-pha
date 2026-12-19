// Khung lời giải 5 bước dùng chung cho mọi dạng bài, hệ 2 và 3 cấu tử:
// (1) điểm đầu nằm ở đâu, (2) thao tác đưa điểm hệ đi theo đường nào, (3) dừng ở đâu và vì sao,
// (4) tính lượng bằng quy tắc đòn bẩy, (5) kết luận bằng lời. Mỗi bước { ten, giai, dong, doan?, phu?, bang? };
// doan là các đoạn hiện tiếp theo, mỗi đoạn câu chữ rồi tới phép tính của nó: [{ giai, dong }];
// phu là các phần tính phụ (nội suy, giải giao điểm) hiện thu gọn: [{ ten, giai, dong, bang? }].
import { hienCongThuc } from './cong-thuc.js';
import { KHOA_NUOC } from './vung.js';
import { hoaDau } from './bai-chung.js';

export const TEN_BUOC = ['Điểm hệ ban đầu nằm ở đâu', 'Thao tác đưa điểm hệ đi theo đường nào', 'Điểm hệ dừng ở đâu, vì sao',
  'Tính lượng bằng quy tắc đòn bẩy', 'Kết luận'];

/** Ghép năm phần thành năm bước có tên cố định. Phần nào thiếu thì để trống. */
export const namBuoc = (...b) => TEN_BUOC.map((ten, i) => ({ giai: [], dong: [], phu: [], ...(b[i] || {}), ten: `Bước ${i + 1}. ${ten}` }));

/** Gộp nhiều phần { giai, dong, phu } thành một bước: mỗi phần thành một đoạn, giữ câu chữ đi liền phép tính của nó. */
export function gop(...ds) {
  const kq = { giai: [], dong: [], doan: [], phu: [] };
  for (const x of ds.filter(Boolean)) {
    if (x.giai?.length || x.dong?.length) kq.doan.push({ giai: x.giai || [], dong: x.dong || [] });
    kq.doan.push(...(x.doan || []));
    kq.phu.push(...(x.phu || []));
  }
  return kq;
}

/** Tên chất rắn kèm công thức: "mirabilit (Na₂SO₄·10H₂O)"; chưa có tên khoáng thì chỉ công thức. */
export function tenDayDu(lop, khoa) {
  if (khoa === KHOA_NUOC) return 'nước đá';
  const r = lop.ran.get(khoa);
  if (!r) return '';
  const ct = hienCongThuc(r.congThuc);
  return r.ten && r.ten !== ct ? `${r.ten} (${ct})` : ct;
}

/** Tên một pha của kết quả đòn bẩy, viết bằng lời: "dung dịch E", "tinh thể halit (NaCl)", "nước đá". */
export function goiPha(c, p) {
  if (p.loai === 'L') return p.ky && p.ky !== 'L' ? `dung dịch ${p.ky}` : 'dung dịch';
  return p.khoa === KHOA_NUOC ? 'nước đá' : `tinh thể ${c.goi(p.khoa)}`;
}

/** "dung dịch L 29,76 kg (67,20 % KNO₃) + tinh thể diêm tiêu kali (KNO₃) 70,24 kg". */
export function vietCacPha(c, kq, coTp = true) {
  return kq.pha.map((p) => `${goiPha(c, p)} ${c.so.viet(p.m)} ${c.dv}${coTp && p.loai === 'L' ? ` (${c.vietTp(p.tp)})` : ''}`).join(' + ');
}

/** Câu kết luận về các pha ở một điểm: x là một mục donBay2 / donBay3. */
export function cauPha(c, x, ky) {
  const kq = x?.kq;
  if (!kq || kq.loi || !kq.pha) return `Ở ${ky} chưa tính được lượng từng pha.`;
  if (kq.pha.length === 1) return `Ở ${ky} cả hệ ${c.so.viet(kq.tong)} ${c.dv} là ${vietCacPha(c, kq)}.`;
  return `Ở ${ky} hệ gồm ${vietCacPha(c, kq)}.`;
}

/**
 * Phần đòn bẩy của bước 4, lấy từ lời giải giaiDonBay của một mục donBay: các dòng đo đoạn và chia lượng.
 * Cách đọc các điểm (nội suy, giao điểm) và cách tìm điểm trung gian K để ở phần phụ.
 */
export function phanDonBay(c, x, ky) {
  const kq = x?.kq;
  if (!kq || kq.loi || !kq.pha) return { giai: [`Ở ${ky} chưa chia được lượng từng pha${kq?.loi ? `: ${kq.loi}` : ''}.`] };
  if (kq.pha.length === 1) return { giai: [`Ở ${ky} chỉ có một pha (${goiPha(c, kq.pha[0])}) nên không cần chia: cả ${c.so.viet(kq.tong)} ${c.dv} đều là pha đó.`] };
  const doc = kq.buoc.find((b) => b.ten === 'Đọc các điểm trên giản đồ');
  const K = kq.buoc.find((b) => b.ten === 'Tìm điểm trung gian K');
  const giai = [`Ở ${ky} hệ gồm ${kq.pha.map((p) => `${goiPha(c, p)} (điểm ${p.ky})`).join(', ')}. Chia ${c.so.viet(kq.tong)} ${c.dv} cho các pha bằng quy tắc đòn bẩy: lượng của mỗi đầu đo bằng đoạn ở phía đối diện.`];
  if (K) giai.push(K.giai[0], K.giai[1]);
  const dong = kq.buoc.filter((b) => /đo các đoạn|đòn bẩy/i.test(b.ten)).flatMap((b) => b.dong);
  const phu = [];
  if (doc) phu.push({ ten: `Thành phần các điểm dùng ở ${ky}`, giai: doc.giai, dong: doc.dong, bang: doc.bang });
  if (K) phu.push({ ten: 'Cách tìm điểm trung gian K', giai: [], dong: K.dong });
  return { giai, dong, phu };
}

/** Lượng từng pha lúc đầu, cho bước 1 khi điểm đầu đã có hơn một pha; phép chia đòn bẩy để thu gọn. Một pha thì null. */
export function luongDau(c, x, ky) {
  if (!(x?.kq?.pha?.length > 1)) return null;
  const { giai, dong } = phanDonBay(c, x, ky);
  return { giai: [cauPha(c, x, ky)], phu: [{ ten: `Cách tính lượng từng pha ở ${ky}`, giai, dong }] };
}

/** Tên thao tác viết thường, để ghép câu. */
export const thuong = (s) => s.charAt(0).toLowerCase() + s.slice(1);
export { hoaDau };
