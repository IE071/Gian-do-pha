// Lời giải thích cho từng điểm, đường, vùng trên giản đồ 3 cấu tử. Không chứa số liệu, chỉ diễn giải hình đã dựng.
import { hienCongThuc, khoaChat } from './cong-thuc.js';
import { vietNguyen, vietSo } from './lam-tron.js';
import { tenChat, tenKhoang } from './ten-chat.js';
import { chatRanTai, kieuDiemHaiPha, KHOA_NUOC, phaKhiHoaTan, phanB, xacDinh } from './vung.js';

const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const nhietDo = (lop) => `${vietNguyen(lop.nhietDo)} °C`;
export const tenPha = (lop, khoa) => (khoa === KHOA_NUOC ? 'nước đá' : hienCongThuc(lop.ran.get(khoa).congThuc));
const ranCua = (lop, khoa) => (khoa === KHOA_NUOC ? 'nước đá' : `${tenPha(lop, khoa)} rắn`);

/** E nếu chỉ có một điểm hai pha, E₁, E₂... (từ phía muối A sang muối B) nếu có nhiều. */
export function tenE(dn, e) {
  const ds = [...dn.haiPha].sort((p, q) => phanB(p) - phanB(q));
  return ds.length < 2 ? 'E' : `E${'₁₂₃₄₅₆₇₈₉'[ds.indexOf(e)] || ds.indexOf(e) + 1}`;
}

/** Nhãn ghi trong vùng. */
export function tenVung(lop, v) {
  if (v.loai === 'L') return 'L';
  if (v.loai === 'R') return 'Chất rắn';
  return ['L', ...v.pha.map((k) => (k === KHOA_NUOC ? 'nước đá' : lop.ran.get(k).kyHieu))].join(' + ');
}

/** Vùng toàn rắn. Có p = { a, b } thì nói đúng những chất rắn có ở p, không thì liệt kê các tam giác. */
function moTaRanKho(lop, p) {
  const chung = 'Nước quá ít nên không còn dung dịch, nước còn lại nằm trong tinh thể ngậm nước.';
  const kho = { tieuDe: 'Vùng chỉ có chất rắn', trangThai: 'Không còn dung dịch', pha: ['chất rắn'] };
  const tamGiac = lop.dn.ranKho?.tamGiac || [];
  if (!tamGiac.length) {
    return { ...kho, yNghia: `${chung} Bảng độ tan chỉ cho biết chất rắn nằm cân bằng với dung dịch, nên chưa kết luận được ở đây gồm những chất rắn nào.` };
  }
  const ds = (p && chatRanTai(lop.dn, p)) || null;
  const ten = (t) => t.map((x) => tenPha(lop, x.khoa));
  const coDinhHinhThuc = (ds || tamGiac.flat()).find((x) => lop.ran.get(x.khoa).hinhThuc);
  let ghiThem = '';
  if (coDinhHinhThuc) {
    const muoi = tenPha(lop, coDinhHinhThuc.khoa);
    ghiThem = ` ${muoi} khan ở đây chỉ là đầu mút hình thức: bảng ${nhietDo(lop)} không có hydrat nào ít nước hơn, nên trong thực tế phần này có thể là một hydrat thấp hơn mà số liệu không có.`;
  }
  const quyUoc = 'Cách chia tam giác (đường nét đứt) theo quy ước giáo trình, bảng độ tan không đo cân bằng giữa các chất rắn.';
  if (!ds) {
    return { ...kho, yNghia: `${chung} Vùng này chia thành các tam giác ${tamGiac.map((t) => ten(t).join(' – ')).join('; ')}: điểm nằm trong tam giác nào thì gồm ba chất rắn ở ba đỉnh đó. ${quyUoc}${ghiThem}` };
  }
  const moTa = ten(ds);
  const gon = ds.map((x) => tenGon(lop, x.khoa));
  const viTri = ['', `trùng điểm ${moTa[0]}`, `trên đoạn nối ${moTa.join(' – ')}`, `trong tam giác ${moTa.join(' – ')}`][ds.length];
  return { ...kho, tieuDe: `Vùng toàn rắn (${gon.join(' + ')})`, pha: moTa.map((x) => `${x} rắn`),
    yNghia: `${chung} Điểm nằm ${viTri}, nên hệ gồm ${moTa.length === 1 ? 'chất rắn đó' : `${moTa.length} chất rắn đó; lượng từng chất tính bằng đòn bẩy trong hình`}. ${quyUoc}${ghiThem}` };
}

/** Tên chất rắn trong tên vùng: muối khan ghi công thức, hydrat và muối kép ghi tên khoáng hoặc tên người dùng đặt. */
function tenGon(lop, khoa) {
  const r = lop.ran.get(khoa);
  if (khoa === KHOA_NUOC) return 'nước đá';
  const khan = r.tp.W.laKhong() && (r.tp.A.laKhong() || r.tp.B.laKhong());
  return khan ? hienCongThuc(r.congThuc) : r.ten || hienCongThuc(r.congThuc);
}

/** Giải thích một vùng: { tieuDe, trangThai, pha: [...], yNghia }. p (tùy chọn): điểm đang xét. */
export function moTaVung(lop, v, p = null) {
  const t = nhietDo(lop);
  const [r1, r2] = v.pha.map((k) => tenPha(lop, k));
  if (v.loai === 'L') {
    return { tieuDe: 'Vùng 1 pha (chưa bão hòa)', trangThai: 'Chưa bão hòa', pha: ['dung dịch (L)'],
      yNghia: `Ở ${t} hai muối tan hết và vẫn hòa tan thêm được. Muốn có tinh thể phải bay hơi nước, thêm muối hoặc đổi nhiệt độ.` };
  }
  if (v.loai === 'L1') {
    return { tieuDe: `Vùng rắn + lỏng (${tenGon(lop, v.pha[0])})`, trangThai: 'Đã kết tinh', pha: [`dung dịch bão hòa ${r1}`, ranCua(lop, v.pha[0])],
      yNghia: `Hỗn hợp tự tách thành dung dịch và ${ranCua(lop, v.pha[0])}. Kẻ đường thẳng từ điểm ${r1} qua điểm đang xét, gặp đường bão hòa ở đâu thì đó là dung dịch.` };
  }
  if (v.loai === 'L2') {
    const e = tenE(lop.dn, v.e);
    return { tieuDe: `Vùng 3 pha (${tenGon(lop, v.pha[0])} + ${tenGon(lop, v.pha[1])} + dung dịch ${e})`, trangThai: 'Đã kết tinh', pha: [`dung dịch ${e}`, ...v.pha.map((k) => ranCua(lop, k))],
      yNghia: `Ba pha cùng có mặt. Ở ${t} dung dịch luôn có thành phần của điểm ${e}; đi lại trong tam giác này chỉ làm đổi lượng của từng pha.` };
  }
  return moTaRanKho(lop, p);
}

/** Trạng thái của hỗn hợp có thành phần p = { a, b } ở một nhiệt độ. */
export function trangThai(lop, p, saiSo) {
  const { vung, nhanh, e } = xacDinh(lop.dn, p, saiSo);
  if (e) {
    const [r1, r2] = e.pha.map((k) => tenPha(lop, k));
    return { vung, trangThai: 'Bão hòa', tomTat: `Bão hòa cả ${r1} và ${r2}`, pha: [`dung dịch ${tenE(lop.dn, e)}`],
      yNghia: 'Điểm nằm đúng ở chỗ hai đường bão hòa gặp nhau: bớt chút nước là hai chất bắt đầu tách ra.' };
  }
  if (nhanh) {
    const r = tenPha(lop, nhanh.pha);
    return { vung, trangThai: 'Bão hòa', tomTat: `Vừa bão hòa ${r}`, pha: ['dung dịch'],
      yNghia: `Điểm nằm trên đường bão hòa ${r}: dung dịch vừa đủ no, chưa có tinh thể.` };
  }
  if (!vung) {
    return { vung: null, trangThai: 'Không có số liệu', tomTat: `Bảng ${nhietDo(lop)} chưa đủ số liệu cho chỗ này`, pha: [],
      yNghia: 'Phần này của giản đồ để trống vì bảng độ tan còn thiếu điểm.' };
  }
  const m = moTaVung(lop, vung, p);
  return { vung, ...m, tomTat: m.trangThai };
}

function moTaRan(lop, khoa, chat) {
  const r = lop.ran.get(khoa);
  const ten = [r.tenHoaHoc, r.ten].filter(Boolean).join(', ');
  const kq = { tieuDe: hienCongThuc(r.congThuc), phu: ten, mau: r.mau, tp: r.tp, yNghia: [] };
  const coA = !r.tp.A.laKhong();
  const coB = !r.tp.B.laKhong();
  const nuoc = !r.tp.W.laKhong();
  if (coA !== coB && !nuoc) kq.yNghia.push('Chất rắn nguyên chất nên nằm ngay ở đỉnh tam giác.');
  else if (coA !== coB) {
    const m = coA ? 'A' : 'B';
    kq.yNghia.push(`Muối ngậm nước. Nằm trên cạnh ${chat[m].ten}–H₂O vì chỉ gồm hai chất này; càng nhiều nước kết tinh thì điểm càng gần đỉnh nước.`);
  } else {
    kq.yNghia.push(nuoc ? 'Muối kép ngậm nước, nằm bên trong tam giác vì có cả hai muối và nước.' : `Muối kép khan, nằm trên cạnh ${chat.A.ten}–${chat.B.ten} vì không có nước.`);
    const gap = phaKhiHoaTan(lop.dn, r);
    if (gap === khoa) {
      kq.yNghia.push(`Ở ${nhietDo(lop)} đây là muối kép bền: đường thẳng từ đỉnh nước tới điểm này cắt đúng đường bão hòa của nó, nên hòa tan vào nước không bị phân hủy.`);
    } else if (gap) {
      kq.yNghia.push(`Ở ${nhietDo(lop)} đây là muối kép không bền: đường thẳng từ đỉnh nước tới điểm này cắt đường bão hòa ${tenPha(lop, gap)}, nên gặp nước thì nó phân hủy và tách ra ${tenPha(lop, gap)}.`);
    }
  }
  return kq;
}

function moTaDiem(lop, d, chat, n) {
  const t = nhietDo(lop);
  const ghiChu = [`Có trong bảng số liệu ${t}, dòng ${d.so}.`];
  if (d.pha.length === 2) {
    const [r1, r2] = d.pha.map((k) => tenPha(lop, k));
    const e = tenE(lop.dn, d);
    const k = kieuDiemHaiPha(d, ...d.pha.map((x) => lop.ran.get(x)));
    const yNghia = [`Dung dịch bão hòa cùng lúc ${r1} và ${r2}. Ở một nhiệt độ chỉ có đúng một thành phần như vậy nên điểm này cố định.`];
    if (k?.cungKetTinh) yNghia.push(`Bay hơi tiếp ở ${t}: hai chất cùng tách ra, thành phần dung dịch giữ nguyên cho tới khi khô.`);
    else if (k) {
      const [tan, kt] = k.tanLai === 0 ? [r1, r2] : [r2, r1];
      yNghia.push(`Đây là điểm chuyển tiếp. Bay hơi tiếp ở ${t}: ${tan} tan trở lại, ${kt} kết tinh, thành phần dung dịch giữ nguyên cho tới khi hết ${tan} hoặc hết dung dịch.`);
    }
    return { tieuDe: `Điểm ${e}: bão hòa ${r1} và ${r2}`, trangThai: 'Bão hòa', pha: ['dung dịch'], tp: d.tp, yNghia, ghiChu };
  }
  const r = tenPha(lop, d.pha[0]);
  const canh = d.b === 0 ? 'A' : d.a === 0 ? 'B' : null;
  if (canh && d.pha[0] !== KHOA_NUOC) {
    const tren100 = d.tp[canh].nhan(100).chia(d.tp.W);
    return { tieuDe: `Độ tan của ${chat[canh].ten} trong nước ở ${t}`, trangThai: 'Bão hòa', pha: ['dung dịch'], tp: d.tp, ghiChu,
      yNghia: [`Dung dịch bão hòa, nằm cân bằng với ${r}. Quy ra ${vietSo(tren100, n)} g ${chat[canh].ten} trong 100 g nước.`] };
  }
  return { tieuDe: `Điểm số liệu trên đường bão hòa ${r}`, trangThai: 'Bão hòa', pha: ['dung dịch'], tp: d.tp, ghiChu,
    yNghia: [`Ở ${t} dung dịch có thành phần này vừa đủ bão hòa ${r}.`] };
}

/**
 * Giải thích đối tượng đã chọn. chon = { loai, lop, vat, tp }:
 * ran (vat: khóa), nuoc, dinh (vat: 'A'|'B'), diem (vat: dòng số liệu), nhanh (vat: { nhanh, i }), noi (vat), canh (vat: [x, y]), vung.
 * Trả về { tieuDe, phu, mau, trangThai, pha, tp, yNghia: [...], ghiChu: [...] }.
 */
export function moTa(chon, lop, chat, n, saiSo) {
  const { loai, vat, tp } = chon;
  if (loai === 'ran') return moTaRan(lop, vat, chat);
  if (loai === 'thamChieu') return moTaThamChieu(lop, vat);
  if (loai === 'diem') return moTaDiem(lop, vat, chat, n);
  if (loai === 'nuoc') {
    return { tieuDe: 'H₂O', phu: 'nước', mau: chat.W.mau, tp,
      yNghia: ['Đỉnh 100% nước. Thêm nước thì điểm hỗn hợp chạy thẳng về phía đỉnh này, bay hơi nước thì chạy thẳng ra xa, vì tỉ lệ giữa hai muối không đổi.'] };
  }
  if (loai === 'dinh') {
    return { tieuDe: chat[vat].ten, phu: [tenChat(chat[vat].congThuc), tenKhoang(chat[vat].congThuc)].filter(Boolean).join(', '), tp,
      yNghia: [`Đỉnh 100% ${chat[vat].ten} khan. Bảng ${nhietDo(lop)} không có ${chat[vat].ten} khan nằm cân bằng với dung dịch.`] };
  }
  if (loai === 'nhanh') {
    const r = tenPha(lop, vat.nhanh.pha);
    const [p, q] = [vat.nhanh.diem[vat.i], vat.nhanh.diem[vat.i + 1]];
    return { tieuDe: `Đường bão hòa ${r}`, trangThai: 'Bão hòa', pha: ['dung dịch'], mau: lop.ran.get(vat.nhanh.pha).mau, tp,
      yNghia: [`Mọi dung dịch trên đường này vừa đủ bão hòa ${r} ở ${nhietDo(lop)}. Phía đỉnh nước là chưa bão hòa, phía ${r} là đã có tinh thể.`],
      ghiChu: [`Nội suy: chỗ này nằm giữa dòng ${p.so} và dòng ${q.so} của bảng, app nối thẳng hai điểm. Không phải số có trong bảng.`] };
  }
  if (loai === 'noi') {
    const ds = vat.pha.map((k) => tenPha(lop, k));
    const e = tenE(lop.dn, vat.e);
    return vat.loai === 'ran-ran'
      ? { tieuDe: `Đường nối ${ds[0]} và ${ds[1]}`, trangThai: 'Không còn dung dịch', pha: vat.pha.map((k) => ranCua(lop, k)), tp,
        yNghia: ['Hỗn hợp nằm trên đường này chỉ gồm hai chất rắn. Phía đỉnh nước thì bắt đầu có dung dịch.'] }
      : { tieuDe: `Đường nối ${e} và ${ds[0]}`, trangThai: 'Đã kết tinh', pha: [`dung dịch ${e}`, ranCua(lop, vat.pha[0])], tp,
        yNghia: [`Ranh giới giữa vùng kết tinh riêng ${ds[0]} và vùng kết tinh cả ${vat.e.pha.map((k) => tenPha(lop, k)).join(' và ')}. Hỗn hợp nằm trên đường này gồm dung dịch ${e} và ${ranCua(lop, vat.pha[0])}.`] };
  }
  if (loai === 'canh') {
    const [x, y] = vat;
    const con = ['A', 'B', 'W'].find((k) => !vat.includes(k));
    const tt = trangThai(lop, { a: tp.A, b: tp.B }, saiSo);
    return { tieuDe: `Cạnh ${chat[x].ten} – ${chat[y].ten}`, tp, trangThai: tt.trangThai, pha: tt.pha,
      yNghia: [con === 'W' ? 'Hỗn hợp khô, không có nước.' : `Hỗn hợp chỉ có ${chat[x].ten} và ${chat[y].ten}, không có ${chat[con].ten}.`] };
  }
  const tt = trangThai(lop, { a: tp.A, b: tp.B }, saiSo);
  const v = tt.vung && !/^Bão hòa|^Vừa/.test(tt.tomTat) ? moTaVung(lop, tt.vung, { a: tp.A, b: tp.B }) : null;
  return { tieuDe: v ? v.tieuDe : hoa(tt.tomTat), trangThai: tt.trangThai, pha: tt.pha, tp, yNghia: [tt.yNghia],
    mau: tt.vung?.loai === 'L' ? chat.W.mau : tt.vung?.pha.length === 1 ? lop.ran.get(tt.vung.pha[0]).mau : null };
}

/** Pha "chỉ tham chiếu" của bảng pha rắn: chỉ đánh dấu, không dùng để vẽ hay tính. */
function moTaThamChieu(lop, khoa) {
  const r = lop.thamChieu.find((x) => x.khoa === khoa);
  return {
    tieuDe: `${r.ten || hienCongThuc(r.congThuc)} (chỉ tham chiếu)`, phu: [hienCongThuc(r.congThuc), r.tenHoaHoc].filter(Boolean).join(', '),
    mau: r.mau, tp: r.tp, trangThai: 'Chỉ tham chiếu', pha: [],
    yNghia: [`Pha này ghi ở bảng pha rắn ${nhietDo(lop)} với trạng thái “chỉ tham chiếu” (vd giả bền ở nhiệt độ này). App chỉ đánh dấu mờ, không dùng nó để vẽ đường bão hòa, tam giác cân bằng hay để tính.`,
      'Muốn dùng thì bật “Cho phép dùng pha giả bền” ở bảng pha rắn của nhiệt độ này.'],
    ghiChu: [r.ghiDe ? 'Thành phần ghi tay ở bảng pha rắn.' : 'Thành phần tính từ công thức.'],
  };
}

/** Pha rắn của muối khan A hoặc B có trong bảng không. */
export const coRanKhan = (lop, congThuc) => lop.ran.has(khoaChat(congThuc));
