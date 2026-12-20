// Dạng bài hệ 3 cấu tử (hai muối chung ion và nước) ở một nhiệt độ: trạng thái điểm hệ, bay hơi, thêm nước, thêm muối,
// muối kép gặp nước, trộn. Phần giải chung ở bai-giu-nhiet.js; ở đây là bộ hàm ht3 riêng cho tam giác.
// Dạng cần hai nhiệt độ ở bai-3ct-hai.js. Điểm vẽ ghi bằng thành phần tp = { A, B, W }.
import { PhanSo } from './phan-so.js';
import { lamTron } from './lam-tron.js';
import { khoaDiemSo, khoaDinhDiem, khoaRan } from './ten-diem.js';
import { giaiDonBay, giaoDuong } from './don-bay.js';
import { phaDonBay3 } from './pha-don-bay.js';
import { hienCongThuc } from './cong-thuc.js';
import { phaTai3 } from './pha-3ct.js';
import { KHOA_NUOC, kieuDiemHaiPha, phaKhiHoaTan } from './vung.js';
import { moTaVung, nhietDo, tenE, tenPha } from './mo-ta.js';
import { hoaDau, KY_CUOI, kyM, sai, taoSo } from './bai-chung.js';
import { keDoi, kiemLuong } from './bai-2ct.js';
import { cauPha, gop, goiPha, luongDau, namBuoc, phanDonBay, tenDayDu, thuong, vietCacPha } from './nam-buoc.js';
import { chatDo, giuNhiet, lechTp, moTaDiem, tronPhan } from './bai-giu-nhiet.js';
import { kiemCheo } from './kiem-cheo.js';
import { diTheo3, phaVung3, tp3, tpCua } from './duong-3ct.js';

const KHONG = PhanSo.KHONG;
const TRAM = PhanSo.TRAM;
export const NUOC3 = tp3(KHONG, KHONG);
export const TT3 = { L: 'Chưa bão hòa', 'bao-hoa': 'Bão hòa', L1: 'Đã kết tinh', L2: 'Đã kết tinh', R: 'Chỉ có chất rắn', ran: 'Không còn dung dịch' };

/** Bối cảnh giải ở nhiệt độ thứ i trong du.lop. du = { lop: [...], chat } như dungLop trả về. */
export function taoBoi3(du, i = 0, tuy = {}) {
  const lop = du.lop[i];
  const ten = { A: du.chat.A.ten, B: du.chat.B.ten, W: 'H₂O' };
  const n = tuy.n ?? 2;
  const c = { du, i, lop, dn: lop.dn, ran: lop.ran, so: taoSo(n, tuy.cach || 'hien'), dv: tuy.dv || 'g', tuy, ten, T: nhietDo(lop),
    mauNuoc: du.chat.W.mau, chatDB: ['A', 'B', 'W'].map((k) => ({ k, ten: ten[k] })), saiSo: 0.5 * 10 ** -n };
  c.goi = (k) => tenDayDu(lop, k);
  c.vietTp = (tp, gon = false) => vietTp(c, tp, gon);
  return c;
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
const hetSoLieu3 = (c, tp) => `Đi tới ${vietTp(c, tp)} thì ra khỏi phần bảng ${c.T} có số liệu, app không đoán tiếp.`;

/** Các chất rắn chọn được: pha rắn trong bảng (trừ nước đá), thêm hai muối khan nếu bảng chưa có. */
export function chatRan3(c) {
  const ds = [...c.ran].filter(([k]) => k !== KHOA_NUOC).map(([khoa, r]) => ({ khoa, ten: tenPha(c.lop, khoa), goi: c.goi(khoa), tp: r.tp }));
  for (const k of ['A', 'B']) {
    if (!ds.some((d) => d.tp[k].soVoi(100) === 0)) {
      const ten = `${hienCongThuc(c.du.chat[k].congThuc)} khan`;
      ds.push({ khoa: `khan-${k}`, ten, goi: ten, tp: k === 'A' ? tp3(TRAM, KHONG) : tp3(KHONG, TRAM) });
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
export const moTaTh3 = (c, th, thuongDau = false) => `${thuongDau ? TT3[th.loai].toLowerCase() : TT3[th.loai]}: ${th.pha.length ? dsPha3(c, th).join(' + ') : 'chưa rõ là những chất rắn nào'}`;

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

// ---- Đường đi
function keDoi3(c, a, b) {
  if (b.loai === 'ran') return 'hết dung dịch, chỉ còn chất rắn';
  if (a.loai === 'ran') return 'bắt đầu có dung dịch';
  return keDoi(c, a, b);
}

const laRan = (c, v) => [...c.ran].find(([, r]) => r === v)?.[0] || null;
function tenDinh(c, v) {
  if (v.so != null) return v.pha?.length === 2 ? `điểm ${tenE(c.dn, v)}` : `dòng ${v.so}`;
  const k = laRan(c, v);
  if (k) return `điểm ${c.goi(k)}`;
  const tp = tpCua(v);
  if (tp.W.soVoi(100) === 0) return 'đỉnh H₂O';
  return tp.A.soVoi(100) === 0 ? `đỉnh ${c.ten.A}` : tp.B.soVoi(100) === 0 ? `đỉnh ${c.ten.B}` : 'một đỉnh';
}
/** Tên cạnh vùng bị cắt, viết bằng lời: khúc đường bão hòa, đường nối điểm bão hòa với chất rắn, hay cạnh nối hai chất rắn. */
function tenCanh(c, U, V) {
  const dong = (v) => v.so != null;
  const [kU, kV] = [laRan(c, U), laRan(c, V)];
  if (dong(U) && dong(V)) {
    const chung = U.pha.find((k) => V.pha.includes(k));
    if (chung) return `đường bão hòa ${c.goi(chung)}, khúc giữa ${tenDinh(c, U)} và ${tenDinh(c, V)}`;
  }
  if ((dong(U) && kV) || (dong(V) && kU)) {
    const [d, k] = dong(U) ? [U, kV] : [V, kU];
    return `đường nối ${tenDinh(c, d)} với điểm ${c.goi(k)}, là ranh giới giữa hai vùng`;
  }
  if (kU && kV) return `đoạn nối điểm ${c.goi(kU)} với điểm ${c.goi(kV)}, bên kia không còn dung dịch`;
  return `đoạn nối ${tenDinh(c, U)} và ${tenDinh(c, V)}`;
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
 * Các chỗ đổi pha khi đi từ P0 tới Q: [{ ky, tp (theo cách làm tròn), th (các pha ngay tại đó), truoc, sau, ke, cat, cach }].
 * cach: cách tìm giao điểm (để ở phần phụ). hetSo: thành phần của chỗ ra khỏi phần có số liệu, nếu có.
 */
export function suKien3(c, P0, Q, tenDuong, batDau = 1, qua = [P0, Q], tenKy = null) {
  const di = diTheo3(c.dn, c.ran, P0, Q);
  const su = [];
  let hetSo = null;
  for (const d of di.doi) {
    if (!d.sau.th) {
      hetSo = d.tp;
      break;
    }
    const ky = tenKy || kyM(batDau + su.length);
    const [U, V] = d.canh;
    const cat = tenCanh(c, U, V);
    const g = giao3(c, [tenDuong, ...qua], [`Đoạn ${tenDinh(c, U)} – ${tenDinh(c, V)}`, tpCua(U), tpCua(V)], ky);
    const tp = g ? g.tp : lamTp(c, d.tp);
    const [truoc, sau] = [d.truoc.th, d.sau.th];
    // Đúng trên đường bão hòa hoặc đúng điểm chất rắn thì lấy trạng thái tại chỗ; còn lại tính theo vùng vừa đi qua (pha mới chưa có lượng).
    const [tai] = phaTai3(c.dn, c.ran, tp, c.saiSo);
    const th = tai && (tai.loai === 'bao-hoa' || tai.loai === 'R') ? tai : phaVung3(c.dn, c.ran, truoc, tp) || phaVung3(c.dn, c.ran, sau, tp);
    const noiSuy = U.so != null && V.so != null;
    su.push({ ky, tp, truoc, sau, ke: keDoi3(c, truoc, sau), th, cat,
      cach: { giai: [`${ky} là chỗ ${thuong(tenDuong)} cắt ${cat}.${noiSuy ? ' Khúc đường bão hòa này nằm giữa hai dòng số liệu nên app nối thẳng hai điểm (nội suy thẳng), không phải số có sẵn.' : ''} Đặt x = %${c.ten.A}, y = %${c.ten.B}, viết phương trình hai đường thẳng rồi giải hệ hai ẩn.`],
        dong: g?.dong || [] } });
  }
  return { su, hetSo, dau: di.khuc[0]?.th || null };
}

/** Điểm G nằm giữa U và V (không kể hai đầu) không: đo theo chất chênh nhiều nhất. */
function giua(U, V, G) {
  const j = chatDo(V, U);
  const t = G[j].tru(U[j]).chia(V[j].tru(U[j]));
  return t.soVoi(0) > 0 && t.soVoi(1) < 0;
}

/**
 * Các chỗ trên đoạn P0 → Q mà dung dịch nằm cân bằng với chất rắn khoa có đúng thành phần một dòng số liệu
 * (đường nối điểm chất rắn với dòng đó cắt đường đi). Giữa hai dòng app nối thẳng, nên lượng chất rắn chỉ đổi chiều tăng giảm ở những chỗ này.
 */
function diemQuat(c, khoa, P0, Q, tenDuong, qua = [P0, Q]) {
  const S = c.ran.get(khoa)?.tp;
  if (!S) return [];
  const kq = [];
  for (const n of c.dn.nhanh.filter((x) => x.pha === khoa)) {
    for (const v of n.diem.slice(1, -1)) {
      const D = tpCua(v);
      const g = giao3(c, [tenDuong, ...qua], [`Đường nối điểm ${c.goi(khoa)} với ${tenDinh(c, v)}`, S, D], 'G');
      if (!g || !giua(P0, Q, g.tp) || !giua(S, D, g.tp)) continue;
      const [th] = phaTai3(c.dn, c.ran, g.tp, c.saiSo);
      if (th?.loai !== 'L1' || !th.pha.some((p) => p.khoa === khoa)) continue;
      kq.push({ tp: g.tp, th, cach: { giai: [`Đây là chỗ ${thuong(tenDuong)} cắt đường nối điểm ${c.goi(khoa)} với ${tenDinh(c, v)}: tại đây dung dịch có đúng thành phần ${tenDinh(c, v)}. Đặt x = %${c.ten.A}, y = %${c.ten.B}, viết phương trình hai đường thẳng rồi giải hệ hai ẩn.`], dong: g.dong } });
    }
  }
  return kq;
}

// ---- Điểm hệ nằm ở đâu (bước 1)

/** Điểm M nằm ở vùng nào trên tam giác và vì sao: { giai, dong, phu }. */
export function viTri3(c, M, ky = 'M₀') {
  const { so, T } = c;
  const giai = [`${ky} có ${vietTp(c, M, true)}, ${so.gon(M.W)} % H₂O.`];
  const phu = [];
  if (M.W.laKhong()) {
    const tinh = ['A', 'B'].find((k) => M[k].soVoi(100) === 0);
    giai.push(tinh ? `${ky} là ${c.ten[tinh]} khan, không có nước: nằm ở đỉnh ${c.ten[tinh]} của tam giác.`
      : `${ky} không có nước nên nằm trên cạnh ${c.ten.A}–${c.ten.B} của tam giác: đây là hỗn hợp muối khan, chưa có dung dịch.`);
    return { giai, dong: [], phu };
  }
  const [th] = phaTai3(c.dn, c.ran, M, c.saiSo);
  if (!th) return { giai: [...giai, khongCoSo3(c, ky)], dong: [], phu };
  if (th.loai === 'L') {
    const muoi = M.A.cong(M.B);
    if (muoi.laKhong()) return { giai: [...giai, 'Đây là nước nguyên chất (đỉnh H₂O).'], dong: [], phu };
    const Q = tp3(M.A.nhan(100).chia(muoi), M.B.nhan(100).chia(muoi));
    // Điểm phụ gọi là B (không gọi M₁), để khỏi trùng với các điểm M₁, M₂ của thao tác ở bước 3.
    const [s] = suKien3(c, M, Q, `Đường từ đỉnh H₂O qua ${ky}`, 1, [NUOC3, M], 'B').su;
    if (s) {
      giai.push(`Kẻ đường thẳng từ đỉnh H₂O qua ${ky}: đường này gặp ${s.cat} ở điểm B (${so.viet(s.tp.W)} % H₂O). ${ky} có ${so.gon(M.W)} % H₂O, nhiều nước hơn B, nên nằm về phía đỉnh H₂O so với đường bão hòa.`);
      phu.push({ ten: 'Cách tìm điểm B', giai: s.cach.giai, dong: s.cach.dong });
    }
    giai.push(`Vậy ${ky} nằm trong vùng dung dịch chưa bão hòa (L): ở ${T} hệ chỉ có một pha là dung dịch.`);
  } else if (th.loai === 'bao-hoa') {
    giai.push(th.e ? `${ky} nằm đúng ở điểm ${tenE(c.dn, th.e)}, chỗ hai đường bão hòa gặp nhau: dung dịch bão hòa cả ${th.ke.map(c.goi).join(' và ')}, chưa có tinh thể.`
      : `${ky} nằm đúng trên đường bão hòa ${c.goi(th.ke[0])}: dung dịch vừa bão hòa, chưa có tinh thể.`);
  } else if (th.loai === 'L1') {
    const r = c.goi(th.pha.find((p) => p.loai === 'R').khoa);
    giai.push(`${ky} nằm giữa đường bão hòa ${r} và điểm ${r}, trong vùng kết tinh ${r}.`,
      `Kẻ đường thẳng từ điểm ${r} qua ${ky}, kéo dài tới đường bão hòa: chỗ gặp là dung dịch L. ${ky} nằm giữa tinh thể và L, nên hệ gồm tinh thể ${r} và dung dịch bão hòa L.`);
  } else if (th.loai === 'L2') {
    const [r1, r2] = th.pha.filter((p) => p.loai === 'R').map((p) => c.goi(p.khoa));
    const e = tenE(c.dn, th.e);
    giai.push(`${ky} nằm trong tam giác ${e} – ${r1} – ${r2}, là vùng kết tinh cả hai: hệ gồm dung dịch ${e}, tinh thể ${r1} và tinh thể ${r2}.`,
      `Ở ${T} dung dịch trong vùng này luôn có thành phần của điểm ${e}; ${ky} nằm chỗ nào trong tam giác chỉ quyết định lượng từng pha.`);
  } else if (th.loai === 'R') {
    giai.push(`${ky} trùng với điểm của ${c.goi(th.pha[0].khoa)}: hệ chỉ có chất rắn này.`);
  } else {
    giai.push(`${ky} nằm trong vùng chỉ có chất rắn: nước quá ít nên không còn dung dịch.`, moTaVung(c.lop, th.vung, { a: M.A.so(), b: M.B.so() }).yNghia);
  }
  return { giai, dong: [], phu };
}

/** Bộ hàm riêng của hệ 3 cấu tử ở nhiệt độ của c, cho bai-giu-nhiet.js. */
export function ht3(c) {
  const { so, ten, dn, ran, T } = c;
  const chiRan = (th) => {
    const pha = th.pha.filter((p) => p.loai === 'R');
    return { ...th, loai: pha.length === 1 ? 'R' : 'ran', pha };
  };
  return {
    c, T, hai: false, TT: TT3,
    kiem(m, M, ky, { thanhPhan = true } = {}) {
      const phan = ky.startsWith('Phần');
      const loi = [m && kiemLuong(m, phan ? `Lượng ${ky.toLowerCase()}` : 'Khối lượng cả hệ'), thanhPhan && kiemTp3(c, M.A, M.B, phan ? ky : 'Điểm hệ')].filter(Boolean);
      return loi.length ? loi : null;
    },
    pha: (M) => phaTai3(dn, ran, M, c.saiSo),
    phaVung: (th, M) => phaVung3(dn, ran, th, M),
    chiRan,
    canKho(thTruoc, Q) {
      const v = phaVung3(dn, ran, thTruoc, Q);
      return v ? chiRan(v) : phaTai3(dn, ran, Q, c.saiSo)[0];
    },
    suKien: (P0, Q, batDau, tenDuong, qua) => suKien3(c, P0, Q, tenDuong, batDau, qua),
    donBay: (th, M, m, tenX) => donBay3(c, th, M, m, tenX),
    caTruong: (ds, M, m) => [donBay3(c, ds[0], M, m)],
    haiTruong: () => '',
    viTri: (M, ky) => viTri3(c, M, ky),
    duong(tac, X, M0) {
      if (tac === 'bay-hoi') {
        const muoi = M0.A.cong(M0.B);
        const Q = tp3(M0.A.nhan(100).chia(muoi), M0.B.nhan(100).chia(muoi));
        return { Q, ten: 'Đường từ đỉnh H₂O qua M₀', qua: [NUOC3, M0],
          giai: [`Bay hơi chỉ mất nước, ${ten.A} và ${ten.B} giữ nguyên nên tỉ lệ ${ten.A} : ${ten.B} không đổi. Trên tam giác, điểm hệ đi trên đường thẳng từ đỉnh H₂O qua M₀, ra xa đỉnh H₂O.`,
            `Đi hết đường là tới Q trên cạnh ${ten.A}–${ten.B}: cạn khô, không còn nước.`],
          dong: [`Q: %${ten.A} = {${so.gon(M0.A)}|${so.gon(M0.A)} + ${so.gon(M0.B)}} × 100 = ${so.viet(Q.A)}; %${ten.B} = ${so.viet(Q.B)}`] };
      }
      if (tac === 'them-nuoc') {
        return { Q: NUOC3, ten: 'Đường từ M₀ tới đỉnh H₂O', qua: [NUOC3, M0], dong: [],
          giai: [`Thêm nước thì ${ten.A} và ${ten.B} giữ nguyên, tỉ lệ ${ten.A} : ${ten.B} không đổi. Trên tam giác, điểm hệ đi trên đường thẳng từ M₀ về đỉnh H₂O.`] };
      }
      return { Q: X.tp, ten: `Đường từ M₀ tới điểm X`, qua: [M0, X.tp], dong: [],
        giai: [`Thêm ${X.goi} (điểm X: ${vietTp(c, X.tp)}) thì cả hệ là hỗn hợp của hệ cũ và X. Trên tam giác, điểm hệ đi trên đường thẳng từ M₀ về phía điểm X.`] };
    },
    cuoiDuong: `điểm hệ tới cạnh ${ten.A}–${ten.B}`,
    dau: (M) => `${T}; ${vietTp(c, M, true)}`,
    tpChu: (M, gon = false) => vietTp(c, M, gon),
    tenK: (k) => ten[k],
    moTaTh: (th, t = false) => moTaTh3(c, th, t),
    luong: (x) => keLuong3(c, x),
    baoHoaMuoi: (th) => (th.ke || []).filter((k) => k !== KHOA_NUOC).map(c.goi).join(' và '),
    loiDongDac: (th0) => [`Ở ${T} hệ không còn dung dịch (${moTaTh3(c, th0, true)}), thêm nước chỉ thành thêm nước đá.`],
    khongBaoHoa: (X) => [`Thêm ${X.goi} tới đâu thì điểm hệ cũng không chạm đường bão hòa nào có trong bảng ${T}.`],
    khongCoSo: (M, ky) => khongCoSo3(c, ky),
    hetSoLieu: (M) => hetSoLieu3(c, M),
    nuoc: { ky: 'N', tp: NUOC3, goi: 'nước', noi: 'đỉnh H₂O của tam giác' },
    baoToan: `Cách này cũng chính là bảo toàn muối: ${ten.A} và ${ten.B} không bay hơi, không thêm vào, nên khối lượng × (100 − %H₂O) trước và sau bằng nhau.`,
    cot: [`% ${ten.A}`, `% ${ten.B}`],
    oTp: (M) => [so.viet(M.A), so.viet(M.B)],
    ve: (ky, M, vai) => ({ ky, tp: M, vai }),
    /** Vùng ba pha có dung dịch đứng yên ở điểm hai muối e: tên điểm, và nếu bay hơi mà một muối tan lại thì muối nào tan, muối nào kết tinh. */
    batBien(th) {
      if (th?.loai !== 'L2' || !th.e) return null;
      const r = th.e.pha;
      const kieu = r?.length === 2 ? kieuDiemHaiPha(th.e, ran.get(r[0]), ran.get(r[1])) : null;
      const khongTuongHop = kieu && !kieu.cungKetTinh;
      return { ten: tenE(dn, th.e), tan: khongTuongHop ? r[kieu.tanLai] : null, kt: khongTuongHop ? r[1 - kieu.tanLai] : null };
    },
    quat: (khoa, P0, Q, tenDuong, qua) => diemQuat(c, khoa, P0, Q, tenDuong, qua),
  };
}

// ---- Các dạng bài (ô nhập: m, a, b, k, x, ran, m1..m3, a1..a3, b1..b3; tim: đại lượng cần tìm)

const giu3 = (c, de, rieng) => giuNhiet(ht3(c), { m: de.m, M0: tp3(de.a, de.b), tim: de.tim, ...rieng });
/** Đề đặt tên chỗ dừng (tenDe), có thể cho cả thành phần (aDe, bDe): app so với chỗ tự tìm, lệch thì báo. */
function giuDe3(c, de, rieng) {
  const coA = de.aDe != null;
  if (coA !== (de.bDe != null)) return sai('Chỗ dừng đề cho phải nhập đủ hai %, hoặc để trống cả hai.');
  const ky = de.tenDe || (coA ? 'P' : '');
  return giu3(c, de, { ...rieng, diemDe: ky ? { ky, tp: coA ? tp3(de.aDe, de.bDe) : null } : null });
}
const denPhanTram = (de) => ({ k: de.k || 'W', x: de.x });
export const trangThai3 = (c, de) => moTaDiem(ht3(c), { m: de.m, M0: tp3(de.a, de.b) });
export const bayHoiBaoHoa3 = (c, de) => giuDe3(c, de, { tac: 'bay-hoi', dung: 'bao-hoa' });
export const bayHoiDen3 = (c, de) => giu3(c, de, { tac: 'bay-hoi', dung: 'phan-tram', dk: denPhanTram(de) });
export const bayHoiMuoiHai3 = (c, de) => giuDe3(c, de, { tac: 'bay-hoi', dung: 'muoi-hai' });
// ---- Điểm dừng cho bằng %, bằng một đường hay một điểm có tên

const so6 = (x) => PhanSo.tao(lamTron(x, 6));
/** Các đường chọn được để làm điều kiện dừng: [{ khoa, ten, doan: [[tp, tp]] }]. */
export function dsDuong3(c) {
  const { dn, ran } = c;
  const tpVe = (v) => v.tp || tp3(so6(Number(v.a)), so6(Number(v.b)));
  const A = hienCongThuc(c.du.chat.A.congThuc);
  const B = hienCongThuc(c.du.chat.B.congThuc);
  const nhanh = [...new Set(dn.nhanh.map((n) => n.pha))].map((pha) => ({ khoa: `nhanh:${pha}`, ten: `nhánh bão hòa ${pha === KHOA_NUOC ? 'nước đá' : c.goi(pha)}`,
    doan: dn.nhanh.filter((n) => n.pha === pha).flatMap((n) => n.diem.slice(1).map((q, i) => [tpVe(n.diem[i]), tpVe(q)])) }));
  const noi = dn.haiPha.flatMap((e) => e.pha.filter((k) => k !== KHOA_NUOC && ran.has(k)).map((k) => ({
    khoa: `noi:${e.a},${e.b},${k}`, ten: `đường nối ${tenE(dn, e)} – ${c.goi(k)}`, doan: [[tpVe(e), ran.get(k).tp]] })));
  const [W, SA, SB] = [tp3(KHONG, KHONG), tp3(TRAM, KHONG), tp3(KHONG, TRAM)];
  const canh = [['canh:AB', `cạnh ${A} – ${B}`, SA, SB], ['canh:WA', `cạnh H₂O – ${A}`, W, SA], ['canh:WB', `cạnh H₂O – ${B}`, W, SB]]
    .map(([khoa, ten, p, q]) => ({ khoa, ten, doan: [[p, q]] }));
  const chia = (dn.ranKho?.chia || []).map(([p, q], i) => ({ khoa: `chia:${i}`, ten: `đường chia vùng rắn ${i + 1}`, doan: [[tpVe(p), tpVe(q)]] }));
  const phu = (c.duongPhu || []).map((d, i) => ({ khoa: `phu:${i}`, ten: d.ten ? `đường phụ "${d.ten}"` : `đường phụ ${i + 1}`,
    doan: [[tp3(so6(d.tu.a), so6(d.tu.b)), tp3(so6(d.den.a), so6(d.den.b))]] }));
  return [...nhanh, ...noi, ...canh, ...chia, ...phu];
}
/** Các điểm chọn được theo tên: đỉnh, pha rắn, điểm số liệu. */
export function dsDiem3(c) {
  const ten = c.tenDiem || {};
  const A = hienCongThuc(c.du.chat.A.congThuc);
  const B = hienCongThuc(c.du.chat.B.congThuc);
  const dinh = [['W', 'đỉnh H₂O', KHONG, KHONG], ['A', `đỉnh ${A}`, TRAM, KHONG], ['B', `đỉnh ${B}`, KHONG, TRAM]]
    .map(([k, chu, a, b]) => ({ khoa: khoaDinhDiem(k), ten: ten[khoaDinhDiem(k)] || chu, tp: tp3(a, b) }));
  const rans = [...c.ran].filter(([k]) => k !== KHOA_NUOC).map(([k, r]) => ({ khoa: khoaRan(k), ten: ten[khoaRan(k)] || c.goi(k), tp: r.tp }));
  const diem = c.dn.diem.map((d) => ({ khoa: khoaDiemSo(d), tp: tp3(so6(Number(d.a)), so6(Number(d.b))),
    ten: ten[khoaDiemSo(d)] || (d.pha.length === 2 ? `điểm ${tenE(c.dn, d)}` : `điểm số liệu (${d.a} ; ${d.b})`) }));
  return [...diem, ...rans, ...dinh];
}

/** Phần dk của giuNhiet ứng với các ô người dùng nhập, hoặc { loi }. */
function dkDung3(c, de) {
  const chung = { ky: de.tenP || KY_CUOI, dungSai: de.dungSai };
  if (de.cachDung === 'duong') {
    const duong = dsDuong3(c).find((d) => d.khoa === de.duong);
    return duong ? { ...chung, cach: 'duong', duong } : { loi: 'Chưa chọn đường cần chạm.' };
  }
  if (de.cachDung === 'diem') {
    const d = dsDiem3(c).find((x) => x.khoa === de.diemTen);
    return d ? { ...chung, cach: 'diem', tp: d.tp } : { loi: 'Chưa chọn điểm cần tới.' };
  }
  return { ...chung, cach: 'so', so: { A: de.aP, B: de.bP, W: de.wP } };
}
function toiDiem3(c, de, rieng) {
  const dk = dkDung3(c, de);
  return dk.loi ? sai(dk.loi) : giu3(c, de, { ...rieng, dung: 'diem', dk });
}

/** Bay hơi tới điểm đề cho: kiểm tra điểm có nằm trên đường bay hơi, gần chỗ đổi pha thì lấy đúng chỗ đó. */
export const bayHoiDiem3 = (c, de) => toiDiem3(c, de, { tac: 'bay-hoi' });
export const bayHoiCan3 = (c, de) => giu3(c, de, { tac: 'bay-hoi', dung: 'can' });
export const bayHoiSach3 = (c, de) => giu3(c, de, { tac: 'bay-hoi', dung: 'sach' });
export const themNuocTanHet3 = (c, de) => giu3(c, de, { tac: 'them-nuoc', dung: 'tan-het' });
export const themNuocDen3 = (c, de) => (de.cachDung === 'duong' || de.cachDung === 'diem' ? toiDiem3(c, de, { tac: 'them-nuoc' })
  : giu3(c, de, { tac: 'them-nuoc', dung: 'phan-tram', dk: denPhanTram(de) }));
export function themNuocGiuMot3(c, de) {
  if (!c.ran.has(de.ran)) return sai('Chưa chọn muối cần giữ lại.');
  return giu3(c, de, { tac: 'them-nuoc', dung: 'tan-mot', dk: { giu: de.ran } });
}

/** Thêm một chất rắn vào hệ tới khi dung dịch vừa bão hòa. */
export function themMuoi3(c, de) {
  const X = chatRan3(c).find((d) => d.khoa === de.ran);
  if (!X) return sai('Chưa chọn chất rắn đem thêm vào.');
  const rieng = { tac: 'them-muoi', X: { tp: X.tp, goi: X.goi, khoa: X.khoa } };
  return de.cachDung && de.cachDung !== 'bao-hoa' ? toiDiem3(c, de, rieng) : giu3(c, de, { ...rieng, dung: 'bao-hoa' });
}

const chatThem3 = (c, khoa) => {
  const X = chatRan3(c).find((d) => d.khoa === khoa);
  return X && { tp: X.tp, goi: X.goi, khoa: X.khoa };
};
/** Thêm một chất rắn để thu nhiều nhất một chất rắn (vd thêm Na₂SO₄ khan để thu nhiều mirabilit nhất). */
export function themMuoiNhieu3(c, de) {
  const X = chatThem3(c, de.ran);
  if (!X) return sai('Chưa chọn chất rắn đem thêm vào.');
  if (!c.ran.has(de.ranThu)) return sai('Chưa chọn chất rắn cần thu.');
  return giu3(c, de, { tac: 'them-muoi', X, dung: 'nhieu-nhat', dk: { thu: de.ranThu } });
}
/** Muối hóa: thêm muối này để muối kia kết tinh, tới khi chất rắn thứ hai bắt đầu kết tinh (lúc muối kia nhiều nhất mà còn sạch). */
export function muoiHoa3(c, de) {
  const X = chatThem3(c, de.ran);
  if (!X) return sai('Chưa chọn muối đem thêm vào.');
  return giu3(c, de, { tac: 'them-muoi', X, dung: 'muoi-hai', muoiHoa: true });
}

/** Muối kép gặp nước: bền thì tan thẳng tới lúc tan hết, không bền thì phân hủy, một muối tách ra. */
export function muoiKep3(c, { m, ran }) {
  const { so, dv, ten, T } = c;
  const D = c.ran.get(ran);
  if (!D || D.tp.A.laKhong() || D.tp.B.laKhong()) return sai('Chọn một muối kép (chất rắn có cả hai muối).');
  const goi = c.goi(ran);
  const ben = phaKhiHoaTan(c.dn, D);
  const benVung = ben === ran;
  const deBai = `Cho ${so.gon(m)} ${dv} ${goi} vào nước ở ${T}. Muối kép này bền hay không bền khi gặp nước? Thêm nước tới khi ${benVung || !ben ? 'muối kép vừa tan hết' : 'muối kép vừa phân hủy hết'}: cần bao nhiêu nước, khi đó hệ gồm những gì?`;
  if (!ben) return { de: deBai, khongDuoc: [`Bảng ${T} chưa đủ số liệu để biết ${goi} gặp nước thì thế nào.`] };
  const ht = ht3(c);
  const viTri = { dong: [], phu: [], giai: [
    `D là ${goi}: ${vietTp(c, D.tp)}, ${so.viet(D.tp.W)} % H₂O. ${D.tp.W.laKhong() ? `Muối kép khan nên D nằm trên cạnh ${ten.A}–${ten.B}.` : 'Muối kép ngậm nước nên D nằm bên trong tam giác.'}`,
    'Kẻ đường thẳng từ đỉnh H₂O tới D. Đường này gặp đường bão hòa của chất nào trước thì dung dịch hòa tan D sẽ bão hòa chất đó trước.',
    benVung ? `Ở ${T} đường này gặp đường bão hòa của chính ${goi}: muối kép bền, gặp nước thì tan mà không bị phân hủy.`
      : `Ở ${T} đường này gặp đường bão hòa của ${c.goi(ben)}: muối kép không bền, gặp nước thì bị phân hủy, ${c.goi(ben)} tách ra.`] };
  const duong = { ...ht.duong('them-nuoc', null, D.tp), ten: 'Đường từ D tới đỉnh H₂O',
    giai: [`Thêm nước vào ${goi}: ${ten.A} và ${ten.B} giữ nguyên tỉ lệ của D, điểm hệ đi trên đường thẳng từ D về đỉnh H₂O.`] };
  const ketThem = (x, S, { sau, luong }) => {
    if (benVung) return [];
    const R = x.kq?.pha?.find((p) => p.khoa === ben);
    return [...(R ? [`Lúc này ${c.goi(ben)} rắn nhiều nhất (${so.viet(R.m)} ${dv}): thêm nước nữa thì ${c.goi(ben)} tan bớt.`] : []),
      ...(sau ? [`Thêm quá ${so.viet(luong(sau.tp).d)} ${dv} nước thì ${sau.ke} (ở ${vietTp(c, sau.tp)}).`] : [])];
  };
  return giuNhiet(ht, { m, M0: D.tp, kyDau: 'D', tac: 'them-nuoc', dung: benVung ? 'tan-het' : 'het-ran', dk: { khoa: ran }, tim: 'pha',
    cauHoi: deBai, viTri, duong, ketThem });
}

/** Trộn hai hoặc ba phần (dung dịch hoặc hỗn hợp). Ba phần thì qua điểm trung gian K, chỉ là bước tính. */
export function tron3(c, de) {
  const ba = de.m3 != null || de.a3 != null || de.b3 != null;
  if (ba && (de.m3 == null || de.a3 == null || de.b3 == null)) return sai('Phần 3 phải nhập đủ lượng và hai %, hoặc để trống cả ba ô.');
  const phan = [[de.m1, de.a1, de.b1], [de.m2, de.a2, de.b2], ...(ba ? [[de.m3, de.a3, de.b3]] : [])].map(([m, a, b]) => ({ m, tp: tp3(a, b) }));
  return tronPhan(ht3(c), phan);
}

/** Điểm trên đường thẳng qua M và X có cùng % chất k với P (k là chất đổi nhiều nhất dọc đường): { tp = M + s(X − M), s, k }. */
function trenDuongMX(M, X, P) {
  const k = chatDo(X, M);
  const s = P[k].tru(M[k]).chia(X[k].tru(M[k]));
  const [a, b] = ['A', 'B'].map((j) => (j === k ? P[j] : M[j].cong(s.nhan(X[j].tru(M[j])))));
  const tp = tp3(a, b);
  return { tp, s, k };
}

/**
 * Dạng 20: từ hệ đầu M₀ tới hệ cuối P cùng nhiệt độ. Một thao tác nếu P nằm trên đường qua đỉnh H₂O (bay hơi, thêm nước)
 * hoặc trên đường tới một chất rắn (thêm chất đó), lệch không quá 0,5 %; không thì thêm một muối khan và đổi lượng nước, qua điểm trung gian K.
 */
export function dauCuoi3(c, { m, a, b, tenP, aP, bP }) {
  const { so, dv, ten, T } = c;
  const { lam, viet, gon } = so;
  const M0 = tp3(a, b);
  const P0 = tp3(aP, bP);
  const ky = tenP || KY_CUOI;
  const deBai = `Cho hệ ban đầu M₀ (${T}; ${vietTp(c, M0, true)}), khối lượng ${gon(m)} ${dv}. Muốn M₀ thành hệ ${ky} (${vietTp(c, P0, true)}) ở cùng nhiệt độ thì phải cô đặc (bay hơi nước), pha loãng (thêm nước) hay thêm muối nào, bao nhiêu? Ở ${ky} hệ gồm những gì, mỗi pha bao nhiêu?`;
  const kd = (...ly) => ({ de: deBai, khongDuoc: ly.filter(Boolean) });
  const loi = [kiemLuong(m), kiemTp3(c, a, b, 'Hệ đầu M₀'), kiemTp3(c, aP, bP, `Hệ cuối ${ky}`)].filter(Boolean);
  if (loi.length) return kd(...loi);
  if (lechTp(M0, P0).laKhong()) return kd(`${ky} trùng với M₀: không cần thao tác nào.`);
  const bo = ['A', 'B'].filter((k) => P0[k].laKhong() && !M0[k].laKhong());
  if (bo.length) {
    return kd(`${ky} không có ${bo.map((k) => ten[k]).join(', ')} mà M₀ có: thêm chất hay bay hơi đều không bỏ được muối đó ra khỏi hệ.`,
      'Muốn bớt một muối phải cho nó kết tinh rồi lọc tinh thể ra: đó là quy trình nhiều bước.');
  }
  const NUA = PhanSo.tao(1).chia(2);
  const thuan = (k) => (k === 'A' ? tp3(TRAM, KHONG) : tp3(KHONG, TRAM));
  // Một thao tác: P nằm trên đường thẳng từ M₀ (qua đỉnh H₂O, hoặc về phía một chất rắn).
  const mot = [{ X: { tp: NUOC3, goi: 'nước' }, nuoc: true }, ...chatRan3(c).map((x) => ({ X: { tp: x.tp, goi: x.goi } }))]
    .map((u) => ({ ...u, ...trenDuongMX(M0, u.X.tp, P0) }))
    .filter((u) => (u.nuoc ? u.s.soVoi(1) < 0 && !u.s.laKhong() : u.s.soVoi(0) > 0 && u.s.soVoi(1) < 0))
    .map((u) => ({ ...u, lech: lechTp(P0, u.tp) }))
    .filter((u) => u.lech.soVoi(NUA) <= 0)
    .sort((u, v) => u.lech.soVoi(v.lech) || (v.nuoc ? 1 : 0) - (u.nuoc ? 1 : 0));
  const u = mot[0] || null;
  const P = u && !u.lech.laKhong() ? lamTp(c, u.tp) : P0;
  // Số đề cho viết gọn, số tính ra viết đủ chữ số; hiệu viết số lớn trừ số nhỏ.
  const vp = P === P0 ? gon : viet;
  const kc = (x, fx, y, fy) => (x.soVoi(y) >= 0 ? `${fx(x)} − ${fy(y)}` : `${fy(y)} − ${fx(x)}`);
  // Điểm trung gian khi phải đi hai chặng (không trùng tên K của đòn bẩy ba pha).
  const kyK = ky === 'M₁' ? 'M′' : 'M₁';
  // Lệch quá nhỏ, làm tròn ra 0 thì coi như nằm đúng trên đường, không cần ghi chú.
  const ganDung = u && !u.lech.lamTron(so.n).laKhong()
    ? `${ky} đề cho lệch khỏi đường ${viet(u.lech)} %, không quá 0,5 % (sai số khi đọc hình hoặc làm tròn), nên coi ${ky} nằm trên đường và tính với điểm nằm đúng trên đường (${vietTp(c, P)}).` : '';
  const doiNuoc = (d) => (d.soVoi(0) < 0 ? `bay hơi ${viet(d.triTuyetDoi())} ${dv} nước` : d.laKhong() ? 'giữ nguyên lượng nước' : `thêm ${viet(d)} ${dv} nước`);
  const tile = `So tỉ lệ ${ten.A} : ${ten.B}: M₀ có ${gon(M0.A)} : ${gon(M0.B)}, ${ky} có ${gon(P0.A)} : ${gon(P0.B)}.`;
  const giai2 = [`Có hai cách đưa điểm hệ đi trên tam giác ở cùng nhiệt độ: bay hơi hoặc thêm nước thì ${ten.A} và ${ten.B} giữ nguyên tỉ lệ, điểm hệ đi trên đường qua đỉnh H₂O; thêm một chất rắn X thì điểm hệ đi trên đường từ M₀ về phía điểm X.`, tile];
  let cach;
  if (u?.nuoc) {
    const mP = lam(m.nhan(TRAM.tru(M0.W)).chia(TRAM.tru(P.W)));
    const dW = lam(mP.tru(m));
    const bay = dW.soVoi(0) < 0;
    giai2.push(`Hai tỉ lệ bằng nhau nên ${ky} nằm trên đường từ đỉnh H₂O qua M₀: chỉ cần ${bay ? 'bay hơi nước (cô đặc)' : 'thêm nước (pha loãng)'}, vì ${ky} có ${bay ? 'ít' : 'nhiều'} nước hơn M₀ (${gon(P0.W)} % so với ${gon(M0.W)} % H₂O).`);
    cach = { mP, dW, chu: `Phải ${doiNuoc(dW)} (${bay ? 'cô đặc' : 'pha loãng'}), khi đó cả hệ ${ky} nặng ${viet(mP)} ${dv}.`,
      b4: { giai: [bay ? `Nước bay hơi là nước nguyên chất, ứng với điểm N (đỉnh H₂O). M₀ coi như gồm ${ky} và phần nước sẽ bay đi, nên M₀ nằm giữa N và ${ky}. Đòn bẩy trên đoạn N${ky}, đo theo % H₂O:`
        : `Nước thêm vào là nước nguyên chất (điểm N, đỉnh H₂O). ${ky} gồm M₀ và nước thêm vào, nên ${ky} nằm giữa M₀ và N. Đòn bẩy trên đoạn M₀N, đo theo % H₂O:`],
        doan: [{ giai: ['Bay hơi hay thêm nước thì hai muối giữ nguyên (bảo toàn muối).'], dong: [] }],
        dong: [`m_{${ky}} = m_{M₀} × {NM₀|N${ky}} = ${gon(m)} × {100 − ${gon(M0.W)}|100 − ${vp(P.W)}} = ${viet(mP)} ${dv}`,
          `Nước ${bay ? 'bay hơi' : 'thêm'} = ${bay ? `${gon(m)} − ${viet(mP)}` : `${viet(mP)} − ${gon(m)}`} = ${viet(dW.triTuyetDoi())} ${dv}`] },
      an: [{ ky: 'W', ten: bay ? 'lượng nước bay hơi' : 'lượng nước thêm', donBay: dW.triTuyetDoi() }],
      dong: [{ ky: 'W', tp: NUOC3, vao: !bay }], ve: [] };
  } else if (u) {
    const { X, k } = u;
    const mX = lam(m.nhan(P[k].tru(M0[k])).chia(X.tp[k].tru(P[k])));
    const mP = lam(m.cong(mX));
    const tenK = k === 'W' ? 'H₂O' : ten[k];
    giai2.push(`${ky} nằm trên đường từ M₀ tới điểm X của ${X.goi} (${vietTp(c, X.tp)}): chỉ cần thêm ${X.goi}.`);
    cach = { mP, chu: `Phải thêm ${viet(mX)} ${dv} ${X.goi}, khi đó cả hệ ${ky} nặng ${viet(mP)} ${dv}.`,
      b4: { giai: [`Thêm ${X.goi} (điểm X): ${ky} gồm M₀ và X nên nằm giữa M₀ và X. Đòn bẩy trên đoạn M₀X, đo theo % ${tenK}:`],
        dong: [`m_{X} = m_{M₀} × {M₀${ky}|${ky}X} = ${gon(m)} × {${kc(P[k], vp, M0[k], gon)}|${kc(X.tp[k], gon, P[k], vp)}} = ${viet(mX)} ${dv}`, `m_{${ky}} = ${gon(m)} + ${viet(mX)} = ${viet(mP)} ${dv}`] },
      an: [{ ky: 'X', ten: `lượng ${X.goi} thêm`, donBay: mX }], dong: [{ ky: 'X', tp: X.tp, vao: true }], ve: [] };
  } else if (M0.A.laKhong() && M0.B.laKhong()) {
    if (P.W.laKhong()) return kd('M₀ là nước nguyên chất mà hệ cuối không có nước: không bỏ được nước bằng cách thêm muối.');
    const mP = lam(m.nhan(100).chia(P.W));
    const [dA, dB] = ['A', 'B'].map((k) => lam(mP.nhan(P[k]).chia(100)));
    giai2.push(`M₀ là nước nguyên chất nên phải thêm cả hai muối; nước giữ nguyên.`);
    cach = { mP, chu: `Phải thêm ${viet(dA)} ${dv} ${ten.A} khan và ${viet(dB)} ${dv} ${ten.B} khan, khi đó cả hệ ${ky} nặng ${viet(mP)} ${dv}.`,
      b4: { giai: ['Nước không thêm bớt nên lượng nước giữ nguyên: tính lượng cả hệ từ đó, rồi tính từng muối.'],
        dong: [`m_{${ky}} = {${gon(m)} × 100|${gon(P.W)}} = ${viet(mP)} ${dv}`, `${ten.A} thêm = ${viet(mP)} × ${gon(P.A)} % = ${viet(dA)} ${dv}`, `${ten.B} thêm = ${viet(mP)} × ${gon(P.B)} % = ${viet(dB)} ${dv}`] },
      an: [{ ky: 'X', ten: `lượng ${ten.A} khan thêm`, donBay: dA }, { ky: 'Y', ten: `lượng ${ten.B} khan thêm`, donBay: dB }],
      dong: [{ ky: 'X', tp: thuan('A'), vao: true }, { ky: 'Y', tp: thuan('B'), vao: true }], ve: [] };
  } else {
    // Thêm muối k (tỉ lệ của nó ở P cao hơn ở M₀), muối j giữ nguyên, nước thêm hoặc bớt cho vừa.
    const k = P.A.nhan(M0.B).soVoi(M0.A.nhan(P.B)) > 0 ? 'A' : 'B';
    const j = k === 'A' ? 'B' : 'A';
    const mP = lam(m.nhan(M0[j]).chia(P[j]));
    const dK = lam(mP.nhan(P[k]).tru(m.nhan(M0[k])).chia(100));
    const dW = lam(mP.nhan(P.W).tru(m.nhan(M0.W)).chia(100));
    const mK = lam(m.cong(dK));
    const g = giao3(c, [`Đường từ M₀ tới đỉnh ${ten[k]}`, M0, thuan(k)], [`Đường từ đỉnh H₂O qua ${ky}`, NUOC3, P], kyK);
    const bay = dW.soVoi(0) < 0;
    giai2.push(`Hai tỉ lệ khác nhau nên ${ky} không nằm trên đường qua đỉnh H₂O: chỉ bay hơi hay thêm nước thì không tới được. ${ky} có tỉ lệ ${ten[k]} cao hơn nên phải thêm ${ten[k]} khan, rồi ${dW.laKhong() ? 'không cần đổi lượng nước' : bay ? 'bay hơi bớt nước' : 'thêm nước'}.`,
      `Đi hai chặng: thêm ${ten[k]} khan thì điểm hệ đi trên đường từ M₀ về đỉnh ${ten[k]}, tới ${kyK}; rồi ${bay ? 'bay hơi' : 'thêm nước'} thì điểm hệ đi trên đường qua đỉnh H₂O, từ ${kyK} tới ${ky}. ${kyK} chỉ là bước tính: làm theo thứ tự nào thì hệ cuối cũng là ${ky}.`);
    const W0 = m.nhan(M0.W).chia(100);
    const khac = P.W.laKhong() ? null : lam(W0.nhan(100).chia(P.W));
    const khacDuoc = khac && khac.soVoi(mP) > 0 ? khac : null;
    const [kA, kB] = khacDuoc ? ['A', 'B'].map((x) => lam(khacDuoc.nhan(P[x]).tru(m.nhan(M0[x])).chia(100))) : [];
    cach = { mP, chu: `Phải thêm ${viet(dK)} ${dv} ${ten[k]} khan và ${doiNuoc(dW)}, khi đó cả hệ ${ky} nặng ${viet(mP)} ${dv}.`,
      khac: khacDuoc && `Cách khác: thêm ${viet(kA)} ${dv} ${ten.A} khan và ${viet(kB)} ${dv} ${ten.B} khan, không đổi lượng nước (cả hệ thành ${viet(khacDuoc)} ${dv}); cách này tốn nhiều muối hơn.`,
      b4: { giai: [`${ten[j]} không thêm vào, không bay hơi nên lượng ${ten[j]} giữ nguyên: tính lượng ${ky} từ đó, rồi tính lượng ${ten[k]} và nước cần thêm hoặc bớt.`],
        dong: [`m_{${ky}} = {${gon(m)} × ${gon(M0[j])}|${vp(P[j])}} = ${viet(mP)} ${dv}`,
          `${ten[k]} thêm = ${viet(mP)} × ${vp(P[k])} % − ${gon(m)} × ${gon(M0[k])} % = ${viet(dK)} ${dv}`,
          `Nước: ${viet(mP)} × ${vp(P.W)} % − ${gon(m)} × ${gon(M0.W)} % = ${viet(dW)} ${dv}${dW.laKhong() ? '' : bay ? ' (âm: phải bay hơi)' : ' (dương: phải thêm)'}`,
          `m_{${kyK}} = ${gon(m)} + ${viet(dK)} = ${viet(mK)} ${dv} (sau khi thêm ${ten[k]} khan)`] },
      phu: g ? [{ ten: `Cách tìm điểm trung gian ${kyK}`, giai: [`${kyK} là chỗ đường từ M₀ tới đỉnh ${ten[k]} cắt đường từ đỉnh H₂O qua ${ky}. Đặt x = %${ten.A}, y = %${ten.B}, viết phương trình hai đường thẳng rồi giải hệ hai ẩn.`], dong: g.dong }] : [],
      an: [{ ky: 'X', ten: `lượng ${ten[k]} khan thêm`, donBay: dK }, ...(dW.laKhong() ? [] : [{ ky: 'W', ten: bay ? 'lượng nước bay hơi' : 'lượng nước thêm', donBay: dW.triTuyetDoi() }])],
      dong: [{ ky: 'X', tp: thuan(k), vao: true }, ...(dW.laKhong() ? [] : [{ ky: 'W', tp: NUOC3, vao: !bay }])],
      ve: g ? [{ ky: kyK, tp: g.tp, vai: 'tam' }] : [] };
  }
  const [th0] = phaTai3(c.dn, c.ran, M0, c.saiSo);
  const x0 = th0 ? donBay3(c, th0, M0, m) : null;
  const [thP] = phaTai3(c.dn, c.ran, P, c.saiSo);
  const xP = thP ? donBay3(c, thP, P, cach.mP, ky) : null;
  const vt0 = viTri3(c, M0, 'M₀');
  const vtP = viTri3(c, P, ky);
  const cauP = xP ? cauPha(c, xP, ky) : khongCoSo3(c, ky);
  return {
    de: deBai,
    ketQua: [...(ganDung ? [`Lưu ý: ${ganDung}`] : []), cach.chu, xP?.kq?.pha ? `Ở ${ky}: ${vietCacPha(c, xP.kq)}.` : cauP, ...(cach.khac ? [cach.khac] : [])],
    buoc: namBuoc(gop(vt0, luongDau(c, x0, 'M₀')), { giai: giai2 },
      { giai: [`Dừng ở ${ky} vì đề cho hệ cuối ${ky}.`, ...(ganDung ? [ganDung] : []), ...vtP.giai.slice(1)], phu: [...(cach.phu || []), ...vtP.phu] },
      gop(cach.b4, xP && phanDonBay(c, xP, ky)),
      { giai: [cach.chu, cauP, ...(cach.khac ? [cach.khac] : [])] }),
    kiemCheo: kiemCheo(c,
      { ten: 'Lượng chất thêm, bớt', an: [...cach.an, { ky, ten: `lượng cả hệ ${ky}`, donBay: cach.mP }],
        dong: [{ m, tp: M0, vao: true }, ...cach.dong, { ky, tp: P, vao: false }] },
      xP?.kq?.pha && { ten: `Các pha ở ${ky}`, an: xP.kq.pha.map((p) => ({ ky: p.ky, ten: `lượng ${goiPha(c, p)}`, donBay: p.m })),
        dong: [{ m: cach.mP, tp: P, vao: true }, ...xP.kq.pha.map((p) => ({ ky: p.ky, tp: p.tp, vao: false }))] }),
    dienBien: null,
    hinh: { diem: [{ ky: 'M₀', tp: M0, vai: 'dau' }, ...cach.ve, { ky, tp: P, vai: 'cuoi' }], mui: cach.ve.length ? [[0, 1], [1, 2]] : [[0, 1]] },
    donBay: xP?.kq ? [xP] : [],
  };
}

export { hoaDau };
