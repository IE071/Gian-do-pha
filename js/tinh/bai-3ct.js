// Dạng bài hệ 3 cấu tử (hai muối chung ion và nước) ở một nhiệt độ: trạng thái điểm hệ, bay hơi, thêm nước, thêm muối,
// muối kép gặp nước, trộn. Phần giải chung ở bai-giu-nhiet.js; ở đây là bộ hàm ht3 riêng cho tam giác.
// Dạng cần hai nhiệt độ ở bai-3ct-hai.js. Điểm vẽ ghi bằng thành phần tp = { A, B, W }.
import { PhanSo } from './phan-so.js';
import { giaiDonBay, giaoDuong } from './don-bay.js';
import { phaDonBay3 } from './pha-don-bay.js';
import { hienCongThuc } from './cong-thuc.js';
import { phaTai3 } from './pha-3ct.js';
import { KHOA_NUOC, phaKhiHoaTan } from './vung.js';
import { moTaVung, nhietDo, tenE, tenPha } from './mo-ta.js';
import { hoaDau, kyM, sai, taoSo } from './bai-chung.js';
import { keDoi, kiemLuong } from './bai-2ct.js';
import { tenDayDu, thuong } from './nam-buoc.js';
import { giuNhiet, moTaDiem, tronPhan } from './bai-giu-nhiet.js';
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
    giai.push(`${ky} nằm trong vùng chỉ có chất rắn: nước quá ít nên không còn dung dịch.`, moTaVung(c.lop, th.vung).yNghia);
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
  };
}

// ---- Các dạng bài (ô nhập: m, a, b, k, x, ran, m1..m3, a1..a3, b1..b3; tim: đại lượng cần tìm)

const giu3 = (c, de, rieng) => giuNhiet(ht3(c), { m: de.m, M0: tp3(de.a, de.b), tim: de.tim, ...rieng });
const denPhanTram = (de) => ({ k: de.k || 'W', x: de.x });
export const trangThai3 = (c, de) => moTaDiem(ht3(c), { m: de.m, M0: tp3(de.a, de.b) });
export const bayHoiBaoHoa3 = (c, de) => giu3(c, de, { tac: 'bay-hoi', dung: 'bao-hoa' });
export const bayHoiDen3 = (c, de) => giu3(c, de, { tac: 'bay-hoi', dung: 'phan-tram', dk: denPhanTram(de) });
export const bayHoiMuoiHai3 = (c, de) => giu3(c, de, { tac: 'bay-hoi', dung: 'muoi-hai' });
export const bayHoiCan3 = (c, de) => giu3(c, de, { tac: 'bay-hoi', dung: 'can' });
export const bayHoiSach3 = (c, de) => giu3(c, de, { tac: 'bay-hoi', dung: 'sach' });
export const themNuocTanHet3 = (c, de) => giu3(c, de, { tac: 'them-nuoc', dung: 'tan-het' });
export const themNuocDen3 = (c, de) => giu3(c, de, { tac: 'them-nuoc', dung: 'phan-tram', dk: denPhanTram(de) });
export function themNuocGiuMot3(c, de) {
  if (!c.ran.has(de.ran)) return sai('Chưa chọn muối cần giữ lại.');
  return giu3(c, de, { tac: 'them-nuoc', dung: 'tan-mot', dk: { giu: de.ran } });
}

/** Thêm một chất rắn vào hệ tới khi dung dịch vừa bão hòa. */
export function themMuoi3(c, de) {
  const X = chatRan3(c).find((d) => d.khoa === de.ran);
  if (!X) return sai('Chưa chọn chất rắn đem thêm vào.');
  return giu3(c, de, { tac: 'them-muoi', X: { tp: X.tp, goi: X.goi, khoa: X.khoa }, dung: 'bao-hoa' });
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

export { hoaDau };
