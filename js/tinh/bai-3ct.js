// Dạng bài hệ 3 cấu tử (hai muối chung ion và nước) ở một nhiệt độ: mô tả điểm hệ, bay hơi, thêm nước, thêm muối,
// phân hủy muối kép, trộn. Mỗi bài đi theo một đoạn thẳng trên tam giác; dạng cần hai nhiệt độ ở bai-3ct-hai.js.
// Kết quả cùng dạng với bài 2 cấu tử (bai-2ct.js), điểm vẽ ghi bằng thành phần tp = { A, B, W }.
import { PhanSo } from './phan-so.js';
import { giaiDonBay, giaoDuong } from './don-bay.js';
import { phaDonBay3 } from './pha-don-bay.js';
import { hienCongThuc } from './cong-thuc.js';
import { phaTai3 } from './pha-3ct.js';
import { KHOA_NUOC, phaKhiHoaTan } from './vung.js';
import { nhietDo, tenE, tenPha, trangThai } from './mo-ta.js';
import { coLong, coMuoiRan, keDoi, kiemLuong, kyM, ranCuaTh, sai } from './bai-2ct.js';
import { hoaDau, taoSo } from './bai-chung.js';
import { diTheo3, phaVung3, tp3, tpCua } from './duong-3ct.js';

const KHONG = PhanSo.KHONG;
const TRAM = PhanSo.TRAM;
export const NUOC3 = tp3(KHONG, KHONG);
export const TT3 = { L: 'Chưa bão hòa', 'bao-hoa': 'Bão hòa', L1: 'Đã kết tinh', L2: 'Đã kết tinh', R: 'Chỉ có chất rắn', ran: 'Không còn dung dịch' };
const soMuoi = (th) => ranCuaTh(th).filter((k) => k !== KHOA_NUOC).length;
/** Viết thường chữ đầu (câu mở đầu bằng chữ, không bằng công thức). */
const thuong = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/** Bối cảnh giải ở nhiệt độ thứ i trong du.lop. du = { lop: [...], chat } như dungLop trả về. */
export function taoBoi3(du, i = 0, tuy = {}) {
  const lop = du.lop[i];
  const ten = { A: du.chat.A.ten, B: du.chat.B.ten, W: 'H₂O' };
  const n = tuy.n ?? 2;
  return { du, i, lop, dn: lop.dn, ran: lop.ran, so: taoSo(n, tuy.cach || 'hien'), dv: tuy.dv || 'g', tuy, ten, T: nhietDo(lop),
    mauNuoc: du.chat.W.mau, chatDB: ['A', 'B', 'W'].map((k) => ({ k, ten: ten[k] })), saiSo: 0.5 * 10 ** -n };
}
/** Bối cảnh theo nhiệt độ người dùng chọn (ô "lop"), mặc định là nhiệt độ đầu. */
export const boi3 = (du, tuy = {}) => taoBoi3(du, Math.max(0, Math.min(Number(tuy.lop) || 0, du.lop.length - 1)), tuy);

// ---- Viết số, kiểm tra đề
export const vietTp = (c, tp, gon = false) => ['A', 'B'].map((k) => `${(gon ? c.so.gon : c.so.viet)(tp[k])} % ${c.ten[k]}`).join(', ');
const lamTp = (c, tp) => (c.so.buoc ? tp3(c.so.lam(tp.A), c.so.lam(tp.B)) : tp);
export function kiemTp3(c, a, b, ten = 'Điểm hệ') {
  if (a.soVoi(0) < 0 || b.soVoi(0) < 0) return `${ten}: phần trăm không thể âm.`;
  return a.cong(b).soVoi(100) > 0 ? `${ten}: tổng hai muối là ${c.so.gon(a.cong(b))} %, quá 100.` : null;
}
export const khongCoSo3 = (c, ky) => `${ky} rơi vào phần bảng ${c.T} chưa có số liệu, nên không biết hệ có những pha nào.`;

/** Các chất rắn chọn được: pha rắn trong bảng (trừ nước đá), thêm hai muối khan nếu bảng chưa có. */
export function chatRan3(c) {
  const ds = [...c.ran].filter(([k]) => k !== KHOA_NUOC).map(([khoa, r]) => ({ khoa, ten: tenPha(c.lop, khoa), tp: r.tp }));
  for (const k of ['A', 'B']) {
    if (!ds.some((d) => d.tp[k].soVoi(100) === 0)) {
      ds.push({ khoa: `khan-${k}`, ten: `${hienCongThuc(c.du.chat[k].congThuc)} khan`, tp: k === 'A' ? tp3(TRAM, KHONG) : tp3(KHONG, TRAM) });
    }
  }
  return ds;
}

// ---- Pha, lượng
export function dsPha3(c, th) {
  return th.pha.map((p) => {
    if (p.loai === 'R') return p.khoa === KHOA_NUOC ? 'nước đá' : `${tenPha(c.lop, p.khoa)} rắn`;
    const e = p.tan?.p && p.tan.p === p.tan.q && p.tan.p.pha?.length === 2 ? p.tan.p : null;
    return e ? `dung dịch ${tenE(c.dn, e)}` : 'dung dịch';
  });
}
export const moTaTh3 = (c, th, thuong = false) => `${thuong ? TT3[th.loai].toLowerCase() : TT3[th.loai]}: ${th.pha.length ? dsPha3(c, th).join(' + ') : 'chưa rõ là những chất rắn nào'}`;

/** Đòn bẩy cho trường hợp th tại M khi cả hệ nặng m. Chỉ có chất rắn mà không rõ chất nào thì không chia được (kq null). */
export function donBay3(c, th, M, m, ten = '') {
  if (!th?.pha.length) return { ten, th, M, kq: null, dung: null };
  const de = { M, chat: c.chatDB, pha: phaDonBay3(c.lop, th, c.mauNuoc), tong: m, dv: c.dv, n: c.so.n };
  const kq = giaiDonBay({ ...de, cach: c.so.cach });
  const dung = c.so.cach === 'hien' ? kq : giaiDonBay({ ...de, cach: 'hien' });
  return { ten, th, M, kq, dung: dung.loi ? null : dung };
}
export function keLuong3(c, x) {
  if (!x.th.pha.length) return 'chất rắn, chưa rõ những chất nào';
  const ten = dsPha3(c, x.th);
  return !x.kq || x.kq.loi ? ten.join(' + ') : x.kq.pha.map((p, i) => `${ten[i]} ${c.so.viet(p.m)} ${c.dv}`).join(' + ');
}
const keCuoi3 = (c, x) => `Ở ${c.T}: ${TT3[x.th.loai].toLowerCase()}, ${keLuong3(c, x)}.`;

/** Chất rắn p (một pha của kết quả đòn bẩy) chứa bao nhiêu từng muối, so với lượng muối đó lúc đầu (M0, m). */
function phanThu(c, p, M0, m) {
  return ['A', 'B'].filter((k) => p.tp[k].soVoi(0) > 0 && M0[k].soVoi(0) > 0).map((k) => {
    const dau = c.so.lam(m.nhan(M0[k]).chia(100));
    return `${c.so.viet(p.chat[k])} ${c.dv} ${c.ten[k]}, bằng ${c.so.viet(c.so.lam(p.chat[k].nhan(100).chia(dau)))} % lượng ${c.ten[k]} lúc đầu`;
  }).join('; ');
}
const ranTrong = (x) => x?.kq?.pha?.filter((p) => p.loai === 'R') || [];
const longTrong = (x) => x?.kq?.pha?.find((p) => p.loai === 'L') || null;

// ---- Đường đi
function keDoi3(c, a, b) {
  if (b.loai === 'ran') return 'hết dung dịch, chỉ còn chất rắn';
  if (a.loai === 'ran') return 'bắt đầu có dung dịch';
  return keDoi(c.lop, a, b);
}

function tenDinh(c, v) {
  if (v.so != null) return v.pha?.length === 2 ? `điểm ${tenE(c.dn, v)}` : `dòng ${v.so}`;
  for (const [k, r] of c.ran) if (r === v) return `điểm ${tenPha(c.lop, k)}`;
  const tp = tpCua(v);
  if (tp.W.soVoi(100) === 0) return 'đỉnh H₂O';
  return tp.A.soVoi(100) === 0 ? `đỉnh ${c.ten.A}` : tp.B.soVoi(100) === 0 ? `đỉnh ${c.ten.B}` : 'một đỉnh';
}

function duongQua(p, q, lam) {
  if (p.A.soVoi(q.A) === 0) return { a: PhanSo.MOT, b: KHONG, c: p.A };
  if (p.B.soVoi(q.B) === 0) return { a: KHONG, b: PhanSo.MOT, c: p.B };
  if (p.W.soVoi(q.W) === 0) return { a: PhanSo.MOT, b: PhanSo.MOT, c: TRAM.tru(p.W) };
  // Đổi dấu cho hệ số đầu dương, viết ra dễ đọc hơn.
  const dao = q.B.soVoi(p.B) < 0 || (q.B.soVoi(p.B) === 0 && p.A.soVoi(q.A) < 0) ? -1 : 1;
  const a = q.B.tru(p.B).nhan(dao);
  const b = p.A.tru(q.A).nhan(dao);
  return { a, b, c: lam(a.nhan(p.A).cong(b.nhan(p.B))) };
}
function vietPt(so, { a, b, c }) {
  const ve = (he, an) => `${he.triTuyetDoi().soVoi(1) === 0 ? '' : so.viet(he.triTuyetDoi())}${an}`;
  const x = a.laKhong() ? '' : `${a.soVoi(0) < 0 ? '−' : ''}${ve(a, 'x')}`;
  const y = b.laKhong() ? '' : x ? ` ${b.soVoi(0) < 0 ? '−' : '+'} ${ve(b, 'y')}` : `${b.soVoi(0) < 0 ? '−' : ''}${ve(b, 'y')}`;
  return `${x}${y} = ${so.viet(c)}`;
}
/** Giao của hai đường thẳng [tên, p, q], giải bằng hệ hai ẩn như bấm máy: { tp, dong }, null nếu song song. */
export function giao3(c, d1, d2, ky) {
  const { so } = c;
  const [p1, p2] = [d1, d2].map(([, p, q]) => duongQua(lamTp(c, p), lamTp(c, q), so.lam));
  const g = giaoDuong(p1, p2);
  if (!g) return null;
  const tp = tp3(so.lam(g.x), so.lam(g.y));
  return { tp, dong: [`${d1[0]}: ${vietPt(so, p1)}`, `${d2[0]}: ${vietPt(so, p2)}`,
    `Giải hệ hai ẩn được ${ky}: x = ${so.viet(tp.A)}, y = ${so.viet(tp.B)}, %H₂O = 100 − x − y = ${so.viet(tp.W)}`] };
}

/**
 * Các chỗ đổi pha khi đi từ P0 tới Q: [{ ky, tp (theo cách làm tròn), th (các pha ngay tại đó, tính theo vùng phía trước), truoc, sau, ke, dong }].
 * hetSo: thành phần của chỗ ra khỏi phần có số liệu, nếu có.
 */
export function suKien3(c, P0, Q, tenDuong, batDau = 1, qua = [P0, Q]) {
  const di = diTheo3(c.dn, c.ran, P0, Q);
  const su = [];
  let hetSo = null;
  for (const d of di.doi) {
    if (!d.sau.th) {
      hetSo = d.tp;
      break;
    }
    const ky = kyM(batDau + su.length);
    const [U, V] = d.canh;
    const g = giao3(c, [tenDuong, ...qua], [`Đoạn nối ${tenDinh(c, U)} và ${tenDinh(c, V)}`, tpCua(U), tpCua(V)], ky);
    const tp = g ? g.tp : lamTp(c, d.tp);
    const [truoc, sau] = [d.truoc.th, d.sau.th];
    // Đúng trên đường bão hòa hoặc đúng điểm chất rắn thì lấy trạng thái tại chỗ; còn lại tính theo vùng vừa đi qua (pha mới chưa có lượng).
    const [tai] = phaTai3(c.dn, c.ran, tp, c.saiSo);
    const th = tai && (tai.loai === 'bao-hoa' || tai.loai === 'R') ? tai : phaVung3(c.dn, c.ran, truoc, tp) || phaVung3(c.dn, c.ran, sau, tp);
    su.push({ ky, tp, truoc, sau, ke: keDoi3(c, truoc, sau), th,
      dong: g?.dong || [], cat: `đoạn nối ${tenDinh(c, U)} và ${tenDinh(c, V)}`, noiSuy: U.so != null && V.so != null });
  }
  return { su, hetSo, dau: di.khuc[0]?.th || null };
}
const hetSoLieu3 = (c, tp) => `Đi tới ${vietTp(c, tp)} thì ra khỏi phần bảng ${c.T} có số liệu, app không đoán tiếp.`;

/** Bước giải thích từng chỗ đổi pha; dongLuong(x) là các dòng tính lượng tại đó. */
const buocSuKien3 = (c, su, dongLuong) => su.map((x) => ({ ten: `${x.ky}: ${x.ke}`, dong: [...x.dong, ...dongLuong(x)],
  giai: [`Đường đi cắt ${x.cat}${x.noiSuy ? ', là một khúc đường bão hòa nằm giữa hai dòng số liệu nên tìm giao điểm là nội suy thẳng' : ''}. Đặt x = %${c.ten.A}, y = %${c.ten.B}.`] }));

/** Bảng diễn biến: mỗi điểm một dòng, có lượng cả hệ, phần đã thêm hoặc bớt, các pha và lượng. */
function bang3(c, { hang, tenDoi }) {
  const { so } = c;
  return { cot: ['Điểm', `% ${c.ten.A}`, `% ${c.ten.B}`, `Cả hệ, ${c.dv}`, `${tenDoi}, ${c.dv}`, 'Các pha', 'Diễn biến'],
    hang: hang.map((d) => [d.ky, so.viet(d.tp.A), so.viet(d.tp.B), so.viet(d.m), so.viet(d.doi), d.x ? `${TT3[d.x.th.loai]}: ${keLuong3(c, d.x)}` : '', d.ke]) };
}

/** Lượng ở từng chỗ đổi pha: gắn m, doi, x (đòn bẩy) vào mỗi mục. */
function tinhLuong(c, su, luongTai, doiTai) {
  for (const x of su) {
    x.m = luongTai(x.tp);
    x.doi = doiTai(x.tp);
    x.x = x.th && donBay3(c, x.th, x.tp, x.m, x.ky);
  }
  return su;
}

// ---- Các dạng bài

/** Mô tả điểm hệ: trạng thái, các pha và lượng từng pha. */
export function moTa3(c, { m, a, b }) {
  const loi = [kiemLuong(m), kiemTp3(c, a, b)].filter(Boolean);
  if (loi.length) return sai(...loi);
  const M = tp3(a, b);
  const [th] = phaTai3(c.dn, c.ran, M, c.saiSo);
  if (!th) return sai(khongCoSo3(c, 'Điểm hệ'));
  const tt = trangThai(c.lop, { a: a.so(), b: b.so() }, c.saiSo);
  const x = donBay3(c, th, M, m);
  return {
    ketQua: [`Ở ${c.T} điểm hệ ${tt.tieuDe ? `nằm trong ${thuong(tt.tieuDe)}, ${tt.trangThai.toLowerCase()}` : thuong(tt.tomTat)}.`,
      ...(x.kq ? [`Gồm ${keLuong3(c, x)}.`] : []), tt.yNghia].filter(Boolean),
    buoc: [{ ten: 'Điểm hệ nằm ở đâu', dong: [], giai: [`M có ${vietTp(c, M, true)}, còn lại là nước: ${c.so.viet(M.W)} % H₂O.`, `Ở ${c.T} điểm này ${moTaTh3(c, th, true)}.`,
      x.kq ? 'Lượng từng pha tính bằng quy tắc đòn bẩy, xem phần đòn bẩy ở dưới.' : 'Bảng độ tan không cho biết đó là những chất rắn nào nên không chia lượng được.'] }],
    dienBien: null, hinh: { diem: [{ ky: 'M', tp: M, vai: 'cuoi' }], mui: [] }, donBay: x.kq ? [x] : [], cuoi: { tp: M },
  };
}

/** Bay hơi đẳng nhiệt: lúc muối thứ nhất kết tinh, lúc muối thứ hai kết tinh, lúc cạn; nước tối đa để chỉ thu một muối. */
export function bayHoi3(c, { m, a, b }) {
  const loi = [kiemLuong(m), kiemTp3(c, a, b)].filter(Boolean);
  if (loi.length) return sai(...loi);
  const { so, dv, ten } = c;
  const M0 = tp3(a, b);
  const muoi0 = a.cong(b);
  if (muoi0.laKhong()) return sai('Hệ chỉ có nước, bay hơi tới đâu cũng không có muối kết tinh.');
  if (M0.W.laKhong()) return sai('Hệ không còn nước để bay hơi.');
  const [th0] = phaTai3(c.dn, c.ran, M0, c.saiSo);
  if (!th0) return sai(khongCoSo3(c, 'Điểm ban đầu M₀'));
  const Q = tp3(a.nhan(100).chia(muoi0), b.nhan(100).chia(muoi0));
  const di = suKien3(c, M0, Q, 'Đường từ đỉnh H₂O qua M₀', 1, [NUOC3, M0]);
  // Hết dung dịch thì dừng: đi tiếp là làm mất nước của tinh thể ngậm nước, giản đồ không nói tới.
  const iHet = di.su.findIndex((x) => !coLong(x.sau));
  const su = iHet < 0 ? di.su : di.su.slice(0, iHet + 1);
  const luongTai = (tp) => so.lam(m.nhan(muoi0).chia(tp.A.cong(tp.B)));
  const doiTai = (tp) => so.lam(m.tru(luongTai(tp)));
  tinhLuong(c, su, luongTai, doiTai);
  const denQ = iHet < 0 && !di.hetSo;
  // Tới Q thì dung dịch vừa cạn hết: chỉ còn các chất rắn của vùng vừa đi qua.
  const vungQ = denQ && phaVung3(c.dn, c.ran, su.length ? su[su.length - 1].sau : di.dau, Q);
  const ranQ = vungQ ? vungQ.pha.filter((p) => p.loai === 'R') : [];
  const thQ = ranQ.length ? { ...vungQ, loai: ranQ.length === 1 ? 'R' : 'ran', pha: ranQ } : vungQ;
  const cuoiQ = denQ && { ky: 'Q', tp: Q, m: luongTai(Q), doi: doiTai(Q), x: thQ && donBay3(c, thQ, Q, luongTai(Q), 'Q'), ke: 'Cạn khô' };
  const k1 = su.find((x) => soMuoi(x.truoc) === 0 && soMuoi(x.sau) > 0);
  const k2 = su.find((x) => soMuoi(x.truoc) < 2 && soMuoi(x.sau) >= 2);
  const can = iHet >= 0 ? su[iHet] : cuoiQ;
  const tenMoi = (x) => ranCuaTh(x.sau).filter((k) => k !== KHOA_NUOC && !ranCuaTh(x.truoc).includes(k)).map((k) => tenPha(c.lop, k)).join(' và ');
  const ketQua = [];
  if (coMuoiRan(th0)) ketQua.push(`Ngay từ đầu đã có ${dsPha3(c, th0).filter((x) => x.endsWith('rắn')).join(' và ')}.`);
  if (k1 && k1 === k2) ketQua.push(`${hoaDau(tenMoi(k1))} cùng bắt đầu kết tinh khi đã bay hơi ${so.viet(k1.doi)} ${dv} nước (${k1.ky}), nên không thu riêng được muối nào.`);
  else if (k1) ketQua.push(`${hoaDau(tenMoi(k1))} bắt đầu kết tinh khi đã bay hơi ${so.viet(k1.doi)} ${dv} nước (${k1.ky}).`);
  if (k2 && k2 !== k1) {
    const [S1] = ranTrong(k2.x);
    ketQua.push(`${hoaDau(tenMoi(k2))} bắt đầu kết tinh khi đã bay hơi ${so.viet(k2.doi)} ${dv} nước (${k2.ky}).`);
    if (S1) ketQua.push(`Muốn chỉ thu ${S1.goi} thì bay hơi nhiều nhất ${so.viet(k2.doi)} ${dv} nước, được ${so.viet(S1.m)} ${dv} (${phanThu(c, S1, M0, m)}).`);
  }
  if (can) ketQua.push(`Cạn (hết dung dịch) khi đã bay hơi ${so.viet(can.doi)} ${dv} nước (${can.ky}), còn ${so.viet(can.m)} ${dv} chất rắn${ranTrong(can.x).length ? `: ${ranTrong(can.x).map((p) => `${so.viet(p.m)} ${dv} ${p.goi}`).join(' + ')}` : ''}.`);
  else ketQua.push(di.hetSo ? hetSoLieu3(c, di.hetSo) : 'Bảng không cho biết lúc nào cạn.');
  const dongLuong = (x) => [`m = m_{0} × {${so.gon(a)} + ${so.gon(b)}|${so.viet(x.tp.A)} + ${so.viet(x.tp.B)}} = ${so.viet(x.m)} ${dv}`, `Nước bay hơi = ${so.gon(m)} − ${so.viet(x.m)} = ${so.viet(x.doi)} ${dv}`];
  const ds = [...su, ...(cuoiQ ? [cuoiQ] : [])];
  return {
    ketQua,
    buoc: [{ ten: 'Điểm hệ đi trên đường nào', giai: [
      `Bay hơi chỉ mất nước, tỉ lệ ${ten.A} : ${ten.B} giữ nguyên nên điểm hệ đi trên đường thẳng từ đỉnh H₂O qua M₀, ra xa đỉnh H₂O. Đi hết là tới Q trên cạnh ${ten.A}–${ten.B}: cạn khô.`,
      'Muối không bay hơi nên khối lượng cả hệ nhân với tổng % hai muối luôn bằng lượng muối lúc đầu.'],
    dong: [`Q: %${ten.A} = {${so.gon(a)}|${so.gon(a)} + ${so.gon(b)}} × 100 = ${so.viet(Q.A)}, %${ten.B} = ${so.viet(Q.B)}`] },
    ...buocSuKien3(c, su, dongLuong)],
    dienBien: bang3(c, { tenDoi: 'Nước đã bay hơi', hang: [{ ky: 'M₀', tp: M0, m, doi: KHONG, x: donBay3(c, th0, M0, m), ke: 'Ban đầu' }, ...ds.map((x) => ({ ...x, ke: x.ke === 'Cạn khô' ? x.ke : hoaDau(x.ke) }))] }),
    hinh: { diem: [{ ky: 'M₀', tp: M0, vai: 'dau' }, ...ds.map((x, i) => ({ ky: x.ky, tp: x.tp, vai: i === ds.length - 1 ? 'cuoi' : 'su-kien' }))], mui: ds.length ? [[0, ds.length]] : [] },
    donBay: [k2 !== k1 && k2, can].filter((x) => x?.x?.kq).map((x) => ({ ...x.x, ten: x === can ? `Lúc cạn (${x.ky})` : `Lúc muối thứ hai bắt đầu kết tinh (${x.ky})` })),
    cuoi: { tp: ds.length ? ds[ds.length - 1].tp : M0 },
  };
}

/** Lượng cả hệ khi thêm hoặc bớt nước: muối giữ nguyên. */
const theoMuoi = (c, m, M0) => (tp) => c.so.lam(m.nhan(M0.A.cong(M0.B)).chia(tp.A.cong(tp.B)));

/** Thêm nước để hòa tan hết một muối, giữ lại muối kia. */
export function themNuoc3(c, { m, a, b, ran }) {
  const loi = [kiemLuong(m), kiemTp3(c, a, b)].filter(Boolean);
  if (loi.length) return sai(...loi);
  const { so, dv } = c;
  const M0 = tp3(a, b);
  if (a.cong(b).laKhong()) return sai('Hệ chỉ có nước, không có muối nào để hòa tan.');
  const [th0] = phaTai3(c.dn, c.ran, M0, c.saiSo);
  if (!th0) return sai(khongCoSo3(c, 'Điểm ban đầu M₀'));
  if (!c.ran.has(ran)) return sai('Chưa chọn muối cần giữ lại.');
  const { su: tatCa, hetSo } = suKien3(c, M0, NUOC3, 'Đường từ M₀ tới đỉnh H₂O', 1, [NUOC3, M0]);
  const luongTai = theoMuoi(c, m, M0);
  const doiTai = (tp) => so.lam(luongTai(tp).tru(m));
  const i = tatCa.findIndex((x) => soMuoi(x.truoc) >= 2 && soMuoi(x.sau) === 1);
  if (i < 0) {
    if (soMuoi(th0) === 1) return sai(`Lúc đầu chỉ có ${dsPha3(c, th0).find((x) => x.endsWith('rắn'))}, không có muối thứ hai để hòa tan.`);
    if (!soMuoi(th0) && th0.loai !== 'ran') return sai(`Lúc đầu ${moTaTh3(c, th0, true)}: chưa có tinh thể muối nào.`);
    return sai(hetSo ? hetSoLieu3(c, hetSo) : 'Thêm nước tới đỉnh H₂O mà bảng không cho thấy lúc nào chỉ còn đúng một muối rắn.');
  }
  const k = tatCa[i];
  const con = ranCuaTh(k.sau).find((x) => x !== KHOA_NUOC);
  const tan = ranCuaTh(k.truoc).filter((x) => x !== KHOA_NUOC && x !== con).map((x) => tenPha(c.lop, x)).join(' và ');
  const tenCon = tenPha(c.lop, con);
  if (con !== ran) {
    return sai(`Thêm nước thì ${tenPha(c.lop, ran)} tan hết trước (ở ${k.ky}), còn lại ${tenCon}: ở ${c.T} không giữ lại được ${tenPha(c.lop, ran)} bằng cách thêm nước.`,
      `Muốn tách ${tenPha(c.lop, ran)} phải đổi cách, vd đổi nhiệt độ hoặc bay hơi.`);
  }
  const sau = tatCa.slice(i + 1).find((x) => !coMuoiRan(x.sau));
  const su = tatCa.slice(0, i + 1);
  tinhLuong(c, su, luongTai, doiTai);
  k.x = donBay3(c, phaVung3(c.dn, c.ran, k.sau, k.tp), k.tp, k.m, k.ky);
  const [S] = ranTrong(k.x);
  const L = longTrong(k.x);
  const dongLuong = (x) => [`m = m_{0} × {${so.gon(a)} + ${so.gon(b)}|${so.viet(x.tp.A)} + ${so.viet(x.tp.B)}} = ${so.viet(x.m)} ${dv}`, `Nước thêm = ${so.viet(x.m)} − ${so.gon(m)} = ${so.viet(x.doi)} ${dv}`];
  return {
    ketQua: [`Thêm ${so.viet(k.doi)} ${dv} nước thì ${tan} vừa tan hết (${k.ky}), còn lại ${S ? `${so.viet(S.m)} ${dv} ${tenCon} rắn` : tenCon}${L ? ` và ${so.viet(L.m)} ${dv} dung dịch` : ''}.`,
      `Đó là lượng nước vừa đủ: ít hơn thì ${tenCon} còn lẫn ${tan}, nhiều hơn thì ${tenCon} tan bớt.`,
      ...(S ? [`Phần rắn giữ lại chứa ${phanThu(c, S, M0, m)}.`] : []),
      ...(sau ? [`Thêm quá ${so.viet(doiTai(sau.tp))} ${dv} nước thì ${tenCon} cũng tan hết.`] : [])],
    buoc: [{ ten: 'Điểm hệ đi trên đường nào', dong: [], giai: ['Thêm nước thì tỉ lệ hai muối giữ nguyên, điểm hệ đi trên đường thẳng từ M₀ về đỉnh H₂O.',
      'Lượng muối không đổi nên khối lượng cả hệ nhân với tổng % hai muối luôn bằng lượng muối lúc đầu.'] }, ...buocSuKien3(c, su, dongLuong)],
    dienBien: bang3(c, { tenDoi: 'Nước đã thêm', hang: [{ ky: 'M₀', tp: M0, m, doi: KHONG, x: donBay3(c, th0, M0, m), ke: 'Ban đầu' }, ...su.map((x) => ({ ...x, ke: hoaDau(x.ke) }))] }),
    hinh: { diem: [{ ky: 'M₀', tp: M0, vai: 'dau' }, ...su.map((x, j) => ({ ky: x.ky, tp: x.tp, vai: j === su.length - 1 ? 'cuoi' : 'su-kien' }))], mui: [[0, su.length]] },
    donBay: k.x.kq ? [{ ...k.x, ten: `Lúc ${tan} vừa tan hết (${k.ky})` }] : [], cuoi: { tp: k.tp },
  };
}

/** Thêm một chất rắn vào hệ: chất nào kết tinh, lúc nào. */
export function themMuoi3(c, { m, a, b, ran }) {
  const loi = [kiemLuong(m), kiemTp3(c, a, b)].filter(Boolean);
  if (loi.length) return sai(...loi);
  const { so, dv } = c;
  const X = chatRan3(c).find((d) => d.khoa === ran);
  if (!X) return sai('Chưa chọn chất rắn thêm vào.');
  const M0 = tp3(a, b);
  const [th0] = phaTai3(c.dn, c.ran, M0, c.saiSo);
  if (!th0) return sai(khongCoSo3(c, 'Điểm ban đầu M₀'));
  const k = ['A', 'B', 'W'].reduce((u, v) => (X.tp[v].tru(M0[v]).triTuyetDoi().soVoi(X.tp[u].tru(M0[u]).triTuyetDoi()) > 0 ? v : u));
  if (X.tp[k].tru(M0[k]).laKhong()) return sai(`Hệ đã có đúng thành phần của ${X.ten}.`);
  const { su, hetSo, dau } = suKien3(c, M0, X.tp, `Đường từ M₀ tới điểm ${X.ten}`);
  const ngay = dau ? ranCuaTh(dau).filter((x) => x !== KHOA_NUOC && !ranCuaTh(th0).includes(x)) : [];
  const luongTai = (tp) => so.lam(m.nhan(X.tp[k].tru(M0[k])).chia(X.tp[k].tru(tp[k])));
  const doiTai = (tp) => so.lam(luongTai(tp).tru(m));
  tinhLuong(c, su, luongTai, doiTai);
  if (!su.length && !ngay.length) {
    return sai(hetSo ? hetSoLieu3(c, hetSo) : ranCuaTh(th0).includes(X.khoa) ? `Hệ đã có ${X.ten} rắn: thêm ${X.ten} chỉ làm lượng ${X.ten} rắn tăng lên, dung dịch không đổi.`
      : `Thêm ${X.ten} tới đâu thì hệ cũng không đổi pha theo bảng ${c.T}.`);
  }
  const k1 = su.find((x) => soMuoi(x.sau) > soMuoi(x.truoc));
  const moi = k1 && ranCuaTh(k1.sau).filter((x) => x !== KHOA_NUOC && !ranCuaTh(k1.truoc).includes(x));
  const goi = k === 'W' ? '%H₂O' : `%${c.ten[k]}`;
  const dongLuong = (x) => [`m = ${so.gon(m)} × {${so.hieu(X.tp[k], M0[k])}|${so.hieu(X.tp[k], x.tp[k])}} = ${so.viet(x.m)} ${dv}`,
    `${X.ten} đã thêm = ${so.viet(x.m)} − ${so.gon(m)} = ${so.viet(x.doi)} ${dv}`];
  return {
    ketQua: [...ngay.map((x) => `Vừa thêm ${X.ten} là ${tenPha(c.lop, x)} kết tinh ngay, vì dung dịch đã bão hòa ${tenPha(c.lop, x)}: ${X.ten} tan vào đẩy ${tenPha(c.lop, x)} ra khỏi dung dịch.`),
      ...su.map((x) => `Thêm ${so.viet(x.doi)} ${dv} ${X.ten} thì ${x.ke} (${x.ky}).`),
      ...(moi?.length && !moi.includes(X.khoa) ? [`Chất kết tinh đầu tiên là ${moi.map((x) => tenPha(c.lop, x)).join(' và ')} chứ không phải ${X.ten}: thêm ${X.ten} làm dung dịch không giữ nổi chất đó nữa, nó bị đẩy ra khỏi dung dịch.`] : []),
      ...(hetSo ? [hetSoLieu3(c, hetSo)] : [])],
    buoc: [{ ten: 'Điểm hệ đi trên đường nào', dong: [], giai: [`Thêm ${X.ten} thì điểm hệ đi trên đường thẳng từ M₀ về phía điểm ${X.ten} (${vietTp(c, X.tp)}).`,
      `Bảo toàn theo ${goi}: m₀ × (${goi} của M₀) + m_{X} × (${goi} của X) = m × (${goi} của điểm hệ), với m = m₀ + m_{X}. Nên m = m₀ × {(${goi} của X) − (${goi} của M₀)|(${goi} của X) − (${goi} của điểm hệ)}.`] },
    ...buocSuKien3(c, su, dongLuong)],
    dienBien: bang3(c, { tenDoi: `${X.ten} đã thêm`, hang: [{ ky: 'M₀', tp: M0, m, doi: KHONG, x: donBay3(c, th0, M0, m), ke: 'Ban đầu' }, ...su.map((x) => ({ ...x, ke: hoaDau(x.ke) }))] }),
    hinh: { diem: [{ ky: 'M₀', tp: M0, vai: 'dau' }, ...su.map((x, j) => ({ ky: x.ky, tp: x.tp, vai: j === su.length - 1 ? 'cuoi' : 'su-kien' })), { ky: 'X', tp: X.tp, vai: 'phu' }],
      mui: [[0, su.length + 1]] },
    donBay: [], cuoi: { tp: su.length ? su[su.length - 1].tp : M0 },
  };
}

/** Muối kép gặp nước: bền thì tan thẳng, không bền thì phân hủy, một muối tách ra. */
export function muoiKep3(c, { m, ran }) {
  const loi = kiemLuong(m, 'Lượng muối kép');
  if (loi) return sai(loi);
  const { so, dv } = c;
  const D = c.ran.get(ran);
  if (!D || D.tp.A.laKhong() || D.tp.B.laKhong()) return sai('Chọn một muối kép (chất rắn có cả hai muối).');
  const tenD = tenPha(c.lop, ran);
  const ben = phaKhiHoaTan(c.dn, D);
  if (!ben) return sai(`Bảng ${c.T} chưa đủ số liệu để biết ${tenD} gặp nước thì thế nào.`);
  const M0 = D.tp;
  const { su: tatCa, hetSo } = suKien3(c, M0, NUOC3, `Đường từ điểm ${tenD} tới đỉnh H₂O`, 1, [NUOC3, M0]);
  const luongTai = theoMuoi(c, m, M0);
  const doiTai = (tp) => so.lam(luongTai(tp).tru(m));
  const iHet = tatCa.findIndex((x) => !coMuoiRan(x.sau));
  const su = iHet < 0 ? tatCa : tatCa.slice(0, iHet + 1);
  tinhLuong(c, su, luongTai, doiTai);
  const benVung = ben === ran;
  const kD = !benVung && su.find((x) => ranCuaTh(x.truoc).includes(ran) && !ranCuaTh(x.sau).includes(ran));
  if (kD) kD.x = donBay3(c, phaVung3(c.dn, c.ran, kD.sau, kD.tp), kD.tp, kD.m, kD.ky);
  const tan = iHet >= 0 ? su[iHet] : null;
  const S = kD && ranTrong(kD.x).find((p) => p.khoa === ben);
  const dongLuong = (x) => [`m = m_{0} × {${so.viet(M0.A)} + ${so.viet(M0.B)}|${so.viet(x.tp.A)} + ${so.viet(x.tp.B)}} = ${so.viet(x.m)} ${dv}`, `Nước thêm = ${so.viet(x.m)} − ${so.gon(m)} = ${so.viet(x.doi)} ${dv}`];
  return {
    ketQua: [benVung ? `${tenD} là muối kép bền ở ${c.T}: đường từ đỉnh H₂O tới điểm ${tenD} cắt đúng đường bão hòa của nó, nên gặp nước thì tan mà không bị phân hủy.`
      : `${tenD} là muối kép không bền ở ${c.T}: đường từ đỉnh H₂O tới điểm ${tenD} cắt đường bão hòa của ${tenPha(c.lop, ben)}, nên gặp nước thì bị phân hủy, ${tenPha(c.lop, ben)} tách ra.`,
    ...(kD ? [`Thêm ${so.viet(kD.doi)} ${dv} nước thì ${tenD} vừa phân hủy hết (${kD.ky})${S ? `, còn ${so.viet(S.m)} ${dv} ${tenPha(c.lop, ben)} rắn: đó là lượng ${tenPha(c.lop, ben)} nhiều nhất thu được` : ''}.`] : []),
    ...(tan ? [`Thêm ${so.viet(tan.doi)} ${dv} nước thì tan hết hoàn toàn (${tan.ky}).`] : hetSo ? [hetSoLieu3(c, hetSo)] : [])],
    buoc: [{ ten: 'Muối kép bền hay không', dong: [], giai: [`Kẻ đường từ đỉnh H₂O tới điểm ${tenD}. Đường này gặp đường bão hòa của chất nào thì dung dịch hòa tan ${tenD} sẽ bão hòa chất đó trước.`,
      benVung ? `Ở đây gặp đường bão hòa của chính ${tenD}: muối kép bền.` : `Ở đây gặp đường bão hòa của ${tenPha(c.lop, ben)}: muối kép không bền, thêm nước là ${tenPha(c.lop, ben)} tách ra.`] },
    ...buocSuKien3(c, su, dongLuong)],
    dienBien: bang3(c, { tenDoi: 'Nước đã thêm', hang: [{ ky: 'D', tp: M0, m, doi: KHONG, x: null, ke: `Chỉ có ${tenD} rắn` }, ...su.map((x) => ({ ...x, ke: hoaDau(x.ke) }))] }),
    hinh: { diem: [{ ky: 'D', tp: M0, vai: 'dau' }, ...su.map((x, j) => ({ ky: x.ky, tp: x.tp, vai: j === su.length - 1 ? 'cuoi' : 'su-kien' }))], mui: su.length ? [[0, su.length]] : [] },
    donBay: kD?.x?.kq ? [{ ...kD.x, ten: `Lúc ${tenD} vừa phân hủy hết (${kD.ky})` }] : [], cuoi: { tp: (kD || tan || { tp: M0 }).tp },
  };
}

/** Trộn hai hoặc ba phần (dung dịch hoặc hỗn hợp). Ba phần thì qua điểm trung gian K, chỉ là bước tính. */
export function tron3(c, { m1, a1, b1, m2, a2, b2, m3 = null, a3 = null, b3 = null }) {
  const { so, dv, ten } = c;
  const ba = m3 != null || a3 != null || b3 != null;
  if (ba && (m3 == null || a3 == null || b3 == null)) return sai('Phần 3 phải nhập đủ lượng và hai %, hoặc để trống cả ba ô.');
  const phan = [[m1, a1, b1], [m2, a2, b2], ...(ba ? [[m3, a3, b3]] : [])];
  const loi = phan.flatMap(([m, a, b], i) => [kiemLuong(m, `Lượng phần ${i + 1}`), kiemTp3(c, a, b, `Phần ${i + 1}`)]).filter(Boolean);
  if (loi.length) return sai(...loi);
  const D = phan.map(([m, a, b]) => ({ m, tp: tp3(a, b) }));
  const tron = (x, y) => {
    const m = so.lam(x.m.cong(y.m));
    const [A, B] = ['A', 'B'].map((k) => so.lam(x.m.nhan(x.tp[k]).cong(y.m.nhan(y.tp[k])).chia(m)));
    return { m, tp: tp3(A, B) };
  };
  const K = tron(D[0], D[1]);
  const M = ba ? tron(K, D[2]) : K;
  const [th] = phaTai3(c.dn, c.ran, M.tp, c.saiSo);
  if (!th) return sai(khongCoSo3(c, 'Điểm trộn M'));
  const x = donBay3(c, th, M.tp, M.m);
  const buocTron = (p, q, kyP, kyQ, ky, mP, mQ) => ({ ten: `Trộn ${kyP} với ${kyQ} được ${ky}`, giai: [],
    dong: [`m_{${ky}} = ${mP} + ${mQ} = ${so.viet(p.m.cong(q.m))} ${dv}`,
      ...['A', 'B'].map((k) => `%${ten[k]} của ${ky} = {${so.gon(p.m)} × ${so.viet(p.tp[k])} + ${so.gon(q.m)} × ${so.viet(q.tp[k])}|${so.viet(p.m.cong(q.m))}} = ${so.viet((ky === 'K' || !ba ? K : M).tp[k])}`)] });
  const kyK = ba ? 'K' : 'M';
  return {
    ketQua: [`Trộn xong được ${so.viet(M.m)} ${dv}: ${vietTp(c, M.tp)}.`, x.kq ? keCuoi3(c, x) : `Ở ${c.T}: ${moTaTh3(c, th, true)}.`],
    buoc: [buocTron(D[0], D[1], 'D₁', 'D₂', kyK, so.gon(D[0].m), so.gon(D[1].m)),
      ...(ba ? [{ ...buocTron(K, D[2], 'K', 'D₃', 'M', so.viet(K.m), so.gon(D[2].m)), giai: ['K chỉ là bước tính: trộn ba phần cùng lúc cũng ra đúng M, ở đây gộp hai phần trước cho dễ dùng đòn bẩy.'] }] : []),
      { ten: 'Điểm trộn trên giản đồ', dong: [], giai: [ba ? 'K nằm trên đoạn D₁D₂, M nằm trên đoạn KD₃; mỗi điểm chia đoạn theo tỉ lệ ngược với lượng hai đầu (đòn bẩy).'
        : 'M nằm trên đoạn D₁D₂, gần phần nặng hơn: D₁M : MD₂ = m₂ : m₁ (đòn bẩy ngược).', `Ở ${c.T} điểm M ${moTaTh3(c, th, true)}.`] }],
    dienBien: null,
    hinh: { diem: [...D.map((d, i) => ({ ky: `D${'₁₂₃'[i]}`, tp: d.tp, vai: 'dau' })), ...(ba ? [{ ky: 'K', tp: K.tp, vai: 'tam' }] : []), { ky: 'M', tp: M.tp, vai: 'cuoi' }],
      mui: ba ? [[0, 3], [1, 3], [3, 4], [2, 4]] : [[0, 2], [1, 2]] },
    donBay: x.kq ? [x] : [], cuoi: { tp: M.tp },
  };
}
