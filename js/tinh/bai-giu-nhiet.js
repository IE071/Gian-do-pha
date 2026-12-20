// Bài giữ nhiệt độ, dùng chung cho hệ 2 và 3 cấu tử: trạng thái của điểm hệ; bay hơi, thêm nước, thêm muối tới một điều kiện dừng; trộn.
// Mỗi thao tác là thêm hoặc bớt một dòng có thành phần cố định X (nước nguyên chất hoặc một chất rắn), nên điểm hệ đi trên đường thẳng qua X.
// Phần riêng của từng loại hệ nằm trong bộ hàm ht (ht2 ở bai-2ct.js, ht3 ở bai-3ct.js), các hàm cần có ghi ở cuối file.
// Kết quả: { de, ketQua, buoc (5 bước), kiemCheo, dienBien, hinh, donBay } hoặc { de, khongDuoc: [lý do] }.
import { PhanSo } from './phan-so.js';
import { KHOA_NUOC } from './vung.js';
import { catDoanThang } from './duong-3ct.js';
import { kiemCheo } from './kiem-cheo.js';
import { chiSo, coLong, hoaDau, kyM, ranCuaTh, soMuoi } from './bai-chung.js';
import { cauPha, gop, goiPha, luongDau, namBuoc, phanDonBay, vietCacPha } from './nam-buoc.js';

const KHONG = PhanSo.KHONG;
const K3 = ['A', 'B', 'W'];

/** Chất dùng để đo đoạn trên đường đi: chất có % chênh nhiều nhất giữa X và M₀ (bằng nhau thì lấy theo thứ tự A, B, W). */
export const chatDo = (X, M0) => K3.reduce((u, v) => (X[v].tru(M0[v]).triTuyetDoi().soVoi(X[u].tru(M0[u]).triTuyetDoi()) > 0 ? v : u));
/** Độ dài đoạn đo theo % một chất, viết thành phép trừ số lớn trừ số bé. */
const kc = (so, u, v) => (u.soVoi(v) >= 0 ? so.hieu(u, v, so.gon) : so.hieu(v, u, so.gon));
const tenRan = (c, th) => ranCuaTh(th).filter((k) => k !== KHOA_NUOC).map((k) => c.goi(k)).join(' và ');
const moiCo = (c, x) => ranCuaTh(x.sau).filter((k) => k !== KHOA_NUOC && !ranCuaTh(x.truoc).includes(k)).map((k) => c.goi(k)).join(' và ');
const matDi = (c, x) => ranCuaTh(x.truoc).filter((k) => k !== KHOA_NUOC && !ranCuaTh(x.sau).includes(k)).map((k) => c.goi(k)).join(' và ');

const VIEC = { 'bay-hoi': 'bay hơi nước đẳng nhiệt', 'them-nuoc': 'thêm nước', 'them-muoi': 'thêm' };

/** Chất rắn R (một pha của kết quả đòn bẩy) chứa bao nhiêu từng muối, so với lượng muối đó lúc đầu. */
function phanThu(ht, R, M0, m) {
  const { so, dv } = ht.c;
  return ['A', 'B'].filter((j) => R.tp[j].soVoi(0) > 0 && M0[j].soVoi(0) > 0).map((j) => {
    const dau = so.lam(m.nhan(M0[j]).chia(100));
    const ti = `${so.viet(so.lam(R.chat[j].nhan(100).chia(dau)))} % lượng ${ht.tenK(j)} lúc đầu`;
    // Muối khan thì lượng tinh thể chính là lượng muối, không cần ghi lại; muối ngậm nước, muối kép thì ghi phần muối chứa trong đó.
    return R.tp[j].soVoi(100) === 0 ? `bằng ${ti}` : `chứa ${so.viet(R.chat[j])} ${dv} ${ht.tenK(j)}, bằng ${ti}`;
  }).join('; ');
}

/** Câu đề bài bằng lời, như đề trên lớp. */
function cauHoi(ht, de, X) {
  const { c, T } = ht;
  const { so, dv } = c;
  const { m, M0, tac, dung, dk = {}, tim } = de;
  const dau = `Cho hệ ban đầu ${de.kyDau || 'M₀'} (${ht.dau(M0)}), khối lượng ${so.gon(m)} ${dv}.`;
  const o = de.diemDe;
  const oDiem = o?.ky ? ` ở điểm ${o.ky}${o.tp ? ` (${ht.tpChu(o.tp, true)})` : ''}` : '';
  const toi = {
    'bao-hoa': `dung dịch vừa bão hòa (bắt đầu kết tinh)${oDiem}`, 'phan-tram': `cả hệ có ${so.gon(dk.x || KHONG)} % ${ht.tenK(dk.k || 'A')}`,
    'muoi-hai': `chất rắn thứ hai bắt đầu kết tinh${oDiem}`, can: 'cạn (hết dung dịch)', 'tan-het': 'tinh thể vừa tan hết',
    diem: dk.tp ? `điểm hệ tới điểm ${dk.ky} (${ht.tpChu(dk.tp, true)})` : '',
  }[dung];
  const toiDau = dk.hoi || toi;
  const viec = tac === 'them-muoi' ? `thêm ${X.goi} ở ${T}` : `${VIEC[tac]} ở ${T}`;
  if (dung === 'nhieu-nhat') return `${dau} Thêm ${X.goi} ở ${T} để thu được nhiều ${c.goi(dk.thu)} nhất. Tính lượng ${X.goi} cần thêm, lượng ${c.goi(dk.thu)} thu được, và cho biết khi đó hệ gồm những gì.`;
  if (de.muoiHoa) return `${dau} Thêm ${X.goi} ở ${T} để muối kia kết tinh ra (muối hóa), tới khi chất rắn thứ hai bắt đầu kết tinh. Tính lượng ${X.goi} cần thêm, lượng muối kết tinh được, và cho biết khi đó hệ gồm những gì.`;
  if (dung === 'sach') return `${dau} Bay hơi nước đẳng nhiệt ở ${T} để thu được nhiều nhất một muối sạch (chưa lẫn muối kia). Tính lượng nước bay hơi nhiều nhất và lượng muối sạch thu được.`;
  if (dung === 'tan-mot') return `${dau} Thêm nước ở ${T} để hòa tan hết muối kia, chỉ giữ lại ${c.goi(dk.giu)} rắn. Tính lượng nước vừa đủ và lượng ${c.goi(dk.giu)} giữ lại được.`;
  if (tim === 'pha') return `${dau} ${hoaDau(viec)} tới khi ${toiDau}. Khi đó hệ gồm những pha nào, mỗi pha bao nhiêu ${dv}?`;
  const hoi = tac === 'bay-hoi' ? `Tính lượng nước cần bay hơi đẳng nhiệt ở ${T}` : tac === 'them-nuoc' ? `Tính lượng nước cần thêm vào ở ${T}` : `Tính lượng ${X.goi} cần thêm vào ở ${T}`;
  return `${dau} ${hoi} để ${toiDau}, và cho biết khi đó hệ gồm những gì.`;
}

/** Điểm trên đoạn M0→Q cách s phần đoạn. */
const trenDoan = (M0, Q, s) => Object.fromEntries(K3.map((j) => [j, M0[j].cong(s.nhan(Q[j].tru(M0[j])))]));
/** Hình chiếu của P lên đoạn M0→Q, tính theo cả ba % (tức là khoảng cách trên tam giác đều). */
export function diemGanNhat(M0, Q, P) {
  const tich = (u, v) => K3.reduce((t, j) => t.cong(u[j].nhan(v[j])), KHONG);
  const d = Object.fromEntries(K3.map((j) => [j, Q[j].tru(M0[j])]));
  const w = Object.fromEntries(K3.map((j) => [j, P[j].tru(M0[j])]));
  let s = tich(w, d).chia(tich(d, d));
  if (s.soVoi(0) < 0) s = KHONG;
  if (s.soVoi(1) > 0) s = PhanSo.tao(1);
  return trenDoan(M0, Q, s);
}

/**
 * Tìm điểm dừng trên đường đi từ M0 tới Q. dk = { cach: 'so', so: { A?, B?, W? } } (một số % là đủ) hoặc
 * { cach: 'duong', duong: { ten, doan: [[U, V]] } } (chạm một đường) hoặc { cach: 'diem', tp } (tới một điểm).
 * Trả về { tp, hoi (câu trong đề), vi, ghiTim } hoặc { loi }.
 */
function diemDung(ht, M0, Q, tenTia, dk) {
  const { so } = ht.c;
  const kyP = dk.ky || 'P';
  if (dk.cach === 'duong') {
    const s = dk.duong.doan.map(([U, V]) => catDoanThang(M0, Q, U, V)).filter(Boolean).sort((p, q) => p.soVoi(q))[0];
    const hoi = `điểm hệ chạm ${dk.duong.ten}`;
    if (!s) return { hoi, loi: `${hoaDau(tenTia)} từ hệ đầu không cắt ${dk.duong.ten} (hoặc chỉ đi dọc theo nó), nên không tới được.` };
    const P = trenDoan(M0, Q, s);
    const tp = { A: so.lam(P.A), B: so.lam(P.B), W: PhanSo.TRAM.tru(so.lam(P.A)).tru(so.lam(P.B)) };
    return { tp, hoi, vi: `đề cho đi tới khi ${tenTia} cắt ${dk.duong.ten}`, ghiTim: [`${kyP} là giao điểm của ${tenTia} với ${dk.duong.ten}: ${ht.tpChu(tp)}.`] };
  }
  if (dk.cach === 'diem') return { tp: dk.tp };
  const co = K3.filter((j) => dk.so[j]);
  const ten = (j) => ht.tenK(j);
  if (!co.length) return { loi: 'Nhập ít nhất một % của điểm cuối.' };
  if (co.length === 1) {
    const [k] = co;
    const x = dk.so[k];
    const hoi = `điểm hệ tới điểm ${kyP} có ${so.gon(x)} % ${ten(k)}`;
    const d = Q[k].tru(M0[k]);
    if (d.laKhong()) return { hoi, loi: `% ${ten(k)} không đổi trên ${tenTia}, nên một mình số này không xác định được điểm dừng.` };
    const s = x.tru(M0[k]).chia(d);
    if (s.soVoi(1) > 0 || x.soVoi(0) < 0 || x.soVoi(100) > 0) return { hoi, loi: `${hoaDau(tenTia)} chỉ đi từ ${so.gon(M0[k])} % tới ${so.viet(Q[k])} % ${ten(k)}: không tới được ${so.gon(x)} %.` };
    if (ht.hai) return { tp: { A: x, B: KHONG, W: PhanSo.TRAM.tru(x) }, hoi };
    const P = trenDoan(M0, Q, s);
    const tp = Object.fromEntries(K3.map((j) => [j, j === k ? x : so.lam(P[j])]));
    return { tp, hoi, ghiTim: [`Đề chỉ cho ${so.gon(x)} % ${ten(k)}. Một số là đủ: trên ${tenTia} chỉ có một điểm như vậy, đó là ${kyP} (${ht.tpChu(tp)}).`] };
  }
  const tp = Object.fromEntries(K3.map((j) => [j, dk.so[j] || PhanSo.TRAM.tru(K3.filter((y) => y !== j).reduce((t, y) => t.cong(dk.so[y] || KHONG), KHONG))]));
  if (co.length === 3 && tp.A.cong(tp.B).cong(tp.W).tru(PhanSo.TRAM).triTuyetDoi().soVoi(dk.dungSai || NUA) > 0) return { loi: `Ba % của điểm ${kyP} cộng lại không bằng 100.` };
  return { tp };
}

/** Hệ lúc đầu có làm được bài này không. Trả về mảng lý do, hoặc null. */
function kiemDauGiu(ht, de, th0, X) {
  const { c, T } = ht;
  const { M0, tac, dung, dk = {} } = de;
  const muoi = M0.A.cong(M0.B);
  const ran = tenRan(c, th0);
  if (muoi.laKhong() && tac === 'bay-hoi') return ['Hệ chỉ có nước, bay hơi tới đâu cũng không có muối kết tinh.'];
  if (muoi.laKhong() && tac === 'them-nuoc') return ['Hệ chỉ có nước, không có muối nào để hòa tan.'];
  if (M0.W.laKhong() && tac === 'bay-hoi') return ['Hệ không còn nước để bay hơi.'];
  if (tac === 'them-muoi' && K3.every((k) => X.tp[k].soVoi(M0[k]) === 0)) return [`Hệ đã có đúng thành phần của ${X.goi}.`];
  if (dung === 'bao-hoa') {
    if (ran) {
      return [`Ở ${T} hệ đã có ${ran} rắn, tức là đã quá bão hòa.`,
        tac === 'bay-hoi' ? 'Muốn về đúng lúc vừa bão hòa thì phải thêm nước: xem dạng "Thêm nước tới khi vừa bão hòa (tan hết tinh thể)".' : 'Không cần thêm muối nữa.'];
    }
    if (th0.loai === 'bao-hoa' && ht.baoHoaMuoi(th0)) {
      return [`Dung dịch đã vừa bão hòa ${ht.baoHoaMuoi(th0)} ở ${T}: ${tac === 'bay-hoi' ? 'không cần bay hơi' : `thêm ${X.goi} vào là có chất kết tinh ngay`}.`];
    }
  }
  if ((dung === 'muoi-hai' || dung === 'sach') && soMuoi(th0) >= 2) return [`Ở ${T} hệ đã có cả ${ran} rắn.`];
  if (dung === 'tan-het') {
    if (!soMuoi(th0)) {
      return [ranCuaTh(th0).includes(KHOA_NUOC) ? 'Tinh thể ở đây là nước đá. Thêm nước chỉ làm nước đá nhiều thêm chứ không tan; muốn nước đá tan phải đun nóng hoặc thêm muối.'
        : `Ở ${T} hệ ${ht.moTaTh(th0, true)}, chưa có tinh thể nào để hòa tan.`];
    }
    if (!coLong(th0) && ranCuaTh(th0).includes(KHOA_NUOC)) return ht.loiDongDac(th0);
  }
  if (dung === 'tan-mot') {
    if (!c.ran.has(dk.giu)) return ['Chưa chọn muối cần giữ lại.'];
    if (!ranCuaTh(th0).includes(dk.giu)) return [`Lúc đầu hệ không có ${c.goi(dk.giu)} rắn để giữ lại (${ht.moTaTh(th0, true)}).`];
    if (soMuoi(th0) < 2) return [soMuoi(th0) === 1 ? `Lúc đầu chỉ có ${ran} rắn, không có muối thứ hai để hòa tan.` : `Lúc đầu hệ ${ht.moTaTh(th0, true)}, chưa có tinh thể muối nào.`];
  }
  if (dung === 'can' && !coLong(th0)) return [`Lúc đầu hệ đã không còn dung dịch (${ht.moTaTh(th0, true)}).`];
  return null;
}

/** Điểm trên đường đi mà chất k của cả hệ đạt x %. Thêm X: P = M₀ + s(X − M₀); bớt X: P = M₀ + s(M₀ − X), s > 0. */
function diemPhanTram(ht, M0, X, them, { k, x }) {
  const { c } = ht;
  const { so } = c;
  const ten = ht.tenK(k);
  const [u0, uX] = [M0[k], X.tp[k]];
  if (x.soVoi(0) < 0 || x.soVoi(100) > 0) return { loi: ['% cần đạt phải từ 0 đến 100.'] };
  if (x.soVoi(u0) === 0) return { loi: [`Cả hệ đã có đúng ${so.gon(x)} % ${ten}.`] };
  if (uX.soVoi(u0) === 0) return { loi: [`${hoaDau(X.goi)} có cùng % ${ten} với hệ, ${them ? 'thêm' : 'bớt'} bao nhiêu thì % ${ten} cũng không đổi.`] };
  const tang = them ? uX.soVoi(u0) > 0 : uX.soVoi(u0) < 0;
  const viec = them ? `Thêm ${X.goi}` : 'Bay hơi nước';
  if ((x.soVoi(u0) > 0) !== tang) return { loi: [`${viec} làm % ${ten} của cả hệ ${tang ? 'tăng' : 'giảm'}, nên % cần đạt phải ${tang ? 'lớn' : 'nhỏ'} hơn ${so.gon(u0)} %.`] };
  if (them && x.tru(uX).soVoi(0) * x.tru(u0).soVoi(0) >= 0 && x.soVoi(uX) !== 0) {
    return { loi: [`Thêm bao nhiêu thì % ${ten} cũng chỉ tiến dần về ${so.gon(uX)} % (của ${X.goi}) chứ không tới ${so.gon(x)} %.`] };
  }
  if (them && x.soVoi(uX) === 0) return { loi: [`Phải thêm vô hạn ${X.goi} thì cả hệ mới có đúng ${so.gon(x)} % ${ten}.`] };
  const s = them ? x.tru(u0).chia(uX.tru(u0)) : x.tru(u0).chia(u0.tru(uX));
  const P = Object.fromEntries(K3.map((j) => [j, so.lam(them ? M0[j].cong(s.nhan(X.tp[j].tru(M0[j]))) : M0[j].cong(s.nhan(M0[j].tru(X.tp[j]))))]));
  if (K3.some((j) => P[j].soVoi(0) < 0)) {
    const j = K3.find((i) => X.tp[i].soVoi(100) === 0);
    const sMax = j && M0[j].chia(X.tp[j].tru(M0[j]));
    const max = sMax && M0[k].cong(sMax.nhan(M0[k].tru(X.tp[k])));
    return { loi: [`Bay hơi hết sạch nước mà % ${ten} của cả hệ vẫn chưa tới ${so.gon(x)} %${max ? `: lúc cạn khô mới có ${so.viet(max)} %` : ''}.`] };
  }
  const tiSo = them ? `{${kc(so, x, u0)}|${kc(so, uX, u0)}}` : `{${kc(so, x, u0)}|${kc(so, u0, uX)}}`;
  const cach = ht.hai ? { giai: [], dong: [] } : {
    giai: [them ? `Điểm cần tìm nằm trên đoạn từ M₀ tới điểm X của ${X.goi}, cách M₀ một phần s của đoạn đó, đo theo % ${ten}.`
      : `Bay hơi giữ nguyên tỉ lệ hai muối nên điểm cần tìm nằm trên đường kéo dài từ đỉnh H₂O qua M₀, đo theo % ${ten}.`],
    dong: [`s = ${tiSo} = ${so.viet(s)}`, ...['A', 'B'].map((j) => `%${ht.tenK(j)} = ${so.gon(M0[j])} ${them ? '+' : '+'} ${so.viet(s)} × (${them ? so.hieu(X.tp[j], M0[j], so.gon) : so.hieu(M0[j], X.tp[j], so.gon)}) = ${so.viet(P[j])}`),
      `%H₂O = 100 − ${so.viet(P.A)} − ${so.viet(P.B)} = ${so.viet(P.W)}`] };
  return { tp: P, cach };
}

const DUNG_LAI = {
  'bao-hoa': (x) => soMuoi(x.sau) > soMuoi(x.truoc),
  'muoi-hai': (x) => soMuoi(x.truoc) < 2 && soMuoi(x.sau) >= 2,
  sach: (x) => soMuoi(x.truoc) < 2 && soMuoi(x.sau) >= 2,
  can: (x) => coLong(x.truoc) && !coLong(x.sau),
  'tan-het': (x) => soMuoi(x.truoc) > 0 && soMuoi(x.sau) === 0,
  'tan-mot': (x) => soMuoi(x.truoc) >= 2 && soMuoi(x.sau) === 1,
};

/** Không có chỗ dừng trên đường: vì sao. */
function khongToi(ht, de, X, hetSo) {
  const { c, T } = ht;
  if (hetSo) return [ht.hetSoLieu(hetSo)];
  const { dung, tac } = de;
  if (dung === 'bao-hoa' && tac === 'them-muoi') return ht.khongBaoHoa(X);
  if (dung === 'bao-hoa') return [`Ở ${T} đi hết đường mà không chạm đường bão hòa nào có trong bảng.`];
  if (dung === 'muoi-hai' || dung === 'sach') {
    return [tac === 'bay-hoi' ? `Bay hơi tới cạn mà chỉ có một muối kết tinh theo bảng ${T}, không có lúc chất rắn thứ hai bắt đầu kết tinh.`
      : `Thêm ${X.goi} mãi mà theo bảng ${T} chỉ có một muối kết tinh, không có lúc chất rắn thứ hai bắt đầu kết tinh.`];
  }
  if (dung === 'tan-het') return [`Ở ${T} thêm nước mãi mà tinh thể vẫn không tan hết theo bảng.`];
  if (dung === 'tan-mot') return [`Thêm nước tới đỉnh H₂O mà bảng ${T} không cho thấy lúc nào chỉ còn đúng một muối rắn.`];
  if (dung === 'het-ran') return [`Bảng ${T} không cho thấy lúc nào ${c.goi(de.dk.khoa)} phân hủy hết.`];
  return ['Bảng không cho biết điểm dừng.'];
}

/** Nửa phần trăm: điểm đề cho lệch không quá ngần này thì coi là nằm trên đường, hoặc trùng chỗ đổi pha. */
const NUA = PhanSo.tao(1).chia(2);
/** Hai thành phần chênh nhau bao nhiêu: % chênh lớn nhất trong ba chất. */
export const lechTp = (P, Q) => K3.reduce((m, j) => {
  const d = P[j].tru(Q[j]).triTuyetDoi();
  return d.soVoi(m) > 0 ? d : m;
}, KHONG);
/** Lượng từng muối rắn của một mục đòn bẩy (không kể nước đá): Map(khóa → lượng). */
const ranLuong = (x) => new Map((x?.kq?.pha || []).filter((p) => p.loai === 'R' && p.khoa !== KHOA_NUOC).map((p) => [p.khoa, p.m]));

/**
 * Thao tác giữ nhiệt độ. de = {
 *   m, M0 (tp), kyDau ('M₀'), tac: 'bay-hoi' | 'them-nuoc' | 'them-muoi', X: { tp, goi, khoa } (chất thêm vào, chỉ khi thêm muối),
 *   dung: 'bao-hoa' | 'phan-tram' | 'muoi-hai' | 'sach' | 'can' | 'tan-het' | 'tan-mot' | 'het-ran' | 'diem' | 'nhieu-nhat',
 *   dk: { k, x } (phan-tram) | { giu } (tan-mot) | { khoa } (het-ran) | { ky, tp } (diem: điểm đề cho) | { thu } (nhieu-nhat: chất rắn cần thu),
 *   tim: 'nuoc' | 'muoi' | 'pha', diemDe: { ky, tp? }: tên chỗ dừng đề đặt, có thể kèm thành phần đề cho để app so với chỗ tự tìm,
 *   muoiHoa: thêm muối này để muối kia kết tinh (dùng với dung 'muoi-hai'),
 *   cauHoi, viTri, duong: viết sẵn đề bài, bước 1, bước 2 (nếu dạng bài cần cách nói riêng), ketThem: câu kết luận thêm (x, S) → [câu],
 * }
 */
export function giuNhiet(ht, de) {
  const { c } = ht;
  const { so, dv } = c;
  const { m, M0, tac, dung, tim } = de;
  let dk = de.dk || {};
  const kyDau = de.kyDau || 'M₀';
  const them = tac !== 'bay-hoi';
  const X = tac === 'them-muoi' ? { ...de.X, ky: 'X' } : ht.nuoc;
  const tenTia = tac === 'bay-hoi' ? 'tia bay hơi' : tac === 'them-nuoc' ? 'tia thêm nước' : `đường thêm ${X.goi}`;
  // Điểm dừng cho bằng một số %, hai số % hay một đường thì trước hết tìm ra điểm đó trên đường đi.
  if (dung === 'diem' && dk.cach && !ht.kiem(m, M0, kyDau)) {
    const d = diemDung(ht, M0, ht.duong(tac, X, M0).Q, tenTia, dk);
    if (d.loi) return { de: cauHoi(ht, { ...de, dk: { ...dk, hoi: d.hoi || 'điểm hệ tới chỗ đề cho' } }, X), khongDuoc: [d.loi].flat() };
    dk = { ...dk, ...d };
  }
  const deBai = de.cauHoi || cauHoi(ht, { ...de, dk }, X);
  const khong = (...ly) => ({ de: deBai, khongDuoc: ly.flat().filter(Boolean) });
  const nua = PhanSo.tao(5).chia(PhanSo.tao(10 ** (so.n + 1)));
  const loi = ht.kiem(m, M0, kyDau);
  if (loi) return khong(loi);
  for (const [P, ky] of [[dk.tp, dk.ky], [de.diemDe?.tp, de.diemDe?.ky]]) {
    if (P && K3.some((j) => P[j].soVoi(0) < 0)) return khong(`Điểm ${ky}: phần trăm không thể âm, và tổng các muối không được quá 100 %.`);
  }
  const ds0 = ht.pha(M0);
  if (!ds0.length) return khong(ht.khongCoSo(M0, kyDau));
  const [th0] = ds0;
  const loiDau = kiemDauGiu(ht, de, th0, X);
  if (loiDau) return khong(loiDau);
  const duong = de.duong || ht.duong(tac, X, M0);
  const dich = dung === 'phan-tram' ? diemPhanTram(ht, M0, X, them, dk) : null;
  if (dich?.loi) return khong(dich.loi);
  const { su: tatCa, hetSo } = ht.suKien(M0, dich ? dich.tp : duong.Q, 1, duong.ten, duong.qua);
  // Chất dùng để đo đoạn trên đường đi; lượng cả hệ khi điểm hệ ở tp (đòn bẩy trên đường đi) và phần đã thêm hoặc bớt.
  const k = chatDo(X.tp, M0);
  const luong = (tp) => {
    if (tac === 'them-muoi') {
      const d = so.lam(m.nhan(tp[k].tru(M0[k])).chia(X.tp[k].tru(tp[k])));
      return { m: so.lam(m.cong(d)), d };
    }
    const mm = so.lam(m.nhan(X.tp[k].tru(M0[k])).chia(X.tp[k].tru(tp[k])));
    return { m: mm, d: so.lam(them ? mm.tru(m) : m.tru(mm)) };
  };
  const tenDuong = tac === 'bay-hoi' ? 'đường bay hơi' : tac === 'them-nuoc' ? 'đường thêm nước' : `đường thêm ${X.goi}`;
  if (dung === 'diem') return denDiem();
  if (dung === 'nhieu-nhat') return nhieuNhat();
  const iDung = DUNG_LAI[dung] ? tatCa.findIndex(DUNG_LAI[dung]) : -1;
  if (dung === 'het-ran') {
    const i = tatCa.findIndex((x) => ranCuaTh(x.truoc).includes(dk.khoa) && !ranCuaTh(x.sau).includes(dk.khoa));
    if (i >= 0) return xong(i);
  }
  if (iDung >= 0 && dung === 'tan-mot') {
    const S = tatCa[iDung];
    const con = ranCuaTh(S.sau).find((y) => y !== KHOA_NUOC);
    if (con !== dk.giu) {
      return khong(`Thêm nước thì ${c.goi(dk.giu)} tan hết trước (ở ${S.ky}), còn lại ${c.goi(con)}: ở ${ht.T} không giữ lại được ${c.goi(dk.giu)} bằng cách thêm nước.`,
        `Muốn tách ${c.goi(dk.giu)} phải đổi cách, ví dụ đổi nhiệt độ hoặc bay hơi.`);
    }
  }
  if (de.muoiHoa) {
    const loiMh = kiemMuoiHoa(iDung >= 0 ? iDung : tatCa.length - 1);
    if (loiMh) return khong(loiMh);
  }
  if (iDung >= 0) return xong(iDung);
  if (hetSo) return khong(ht.hetSoLieu(hetSo));
  if (dung === 'phan-tram') return xong(-1, { ky: kyM(tatCa.length + 1), tp: dich.tp, cach: dich.cach });
  if (dung === 'can') return xong(-1, { ky: 'Q', tp: duong.Q, kho: true });
  return khong(khongToi(ht, de, X, hetSo));

  /**
   * Điểm đề cho P có nằm trên đường đi không: điểm P′ trên đường có cùng % chất đo k với P, và P lệch P′ bao nhiêu.
   * khiLech: câu nói app làm gì khi lệch quá 0,5 %.
   */
  function trenDuong(P, kyP, khiLech) {
    const s = P[k].tru(M0[k]).chia(X.tp[k].tru(M0[k]));
    const tp = Object.fromEntries(K3.map((j) => [j, j === k ? P[k] : so.lam(M0[j].cong(s.nhan(X.tp[j].tru(M0[j]))))]));
    const lech = lechTp(P, tp);
    if (ht.hai) return { s, tp, lech, giai: [], dong: [] };
    const [tA, tB] = [ht.tenK('A'), ht.tenK('B')];
    const giai = [tac === 'bay-hoi'
      ? `Kiểm tra ${kyP} có nằm trên đường bay hơi không: bay hơi giữ nguyên tỉ lệ ${tA} : ${tB} của ${kyDau}. Điểm trên đường bay hơi có cùng ${so.gon(P.W)} % H₂O với ${kyP} có ${c.vietTp(tp)}; ${kyP} đề cho có ${c.vietTp(P, true)}, lệch ${so.viet(lech)} %.`
      : `Kiểm tra ${kyP} có nằm trên ${tenDuong} không: điểm trên đường có cùng ${so.gon(P[k])} % ${ht.tenK(k)} với ${kyP} có ${c.vietTp(tp)}; ${kyP} đề cho có ${c.vietTp(P, true)}, lệch ${so.viet(lech)} %.`,
    lech.laKhong() ? `${kyP} nằm đúng trên đường.`
      : lech.soVoi(NUA) <= 0 ? `Lệch không quá 0,5 % (sai số khi đọc hình hoặc làm tròn) nên coi ${kyP} nằm trên đường, và tính với điểm nằm đúng trên đường.`
        : `Lệch quá 0,5 %: ${kyP} không nằm trên ${tenDuong}, đề có chỗ mâu thuẫn. ${khiLech}`];
    const dong = tac === 'bay-hoi'
      ? [`%${tA} = (100 − ${so.gon(P.W)}) × {${so.gon(M0.A)}|${so.gon(M0.A)} + ${so.gon(M0.B)}} = ${so.viet(tp.A)}; %${tB} = (100 − ${so.gon(P.W)}) × {${so.gon(M0.B)}|${so.gon(M0.A)} + ${so.gon(M0.B)}} = ${so.viet(tp.B)}`]
      : [];
    return { s, tp, lech, giai, dong };
  }

  /** Thao tác tới điểm đề cho dk.tp (tên dk.ky). Gần chỗ đổi pha (không quá 0,5 %) thì lấy đúng chỗ đó. */
  function denDiem() {
    const kyP = dk.ky || 'P';
    const P = dk.tp;
    const tren = trenDuong(P, kyP, `App dùng điểm trên đường có cùng % ${ht.tenK(k)} với ${kyP}, gọi là ${kyP}′.`);
    const dungHuong = them ? tren.s.soVoi(0) > 0 && tren.s.soVoi(1) < 0 : tren.s.soVoi(0) < 0;
    if (tren.s.laKhong()) return khong(`${kyP} có cùng % ${ht.tenK(k)} với ${kyDau}: ${tac === 'bay-hoi' ? 'chưa bay hơi chút nước nào' : 'chưa thêm chút nào'} thì điểm hệ đã ở đó${tren.lech.laKhong() ? '' : ', mà thành phần lại khác, nên đề có chỗ mâu thuẫn'}.`);
    if (!dungHuong) {
      if (tac === 'bay-hoi') {
        return khong(ht.hai ? `${kyP} có ${so.gon(P.A)} % ${ht.tenK('A')}, ít hơn ${kyDau} (${so.gon(M0.A)} %): bay hơi làm % muối tăng nên không tới được ${kyP}. Muốn tới ${kyP} phải thêm nước.`
          : `${kyP} có ${so.gon(P.W)} % H₂O, nhiều hơn ${kyDau} (${so.gon(M0.W)} %): bay hơi chỉ làm nước giảm nên không tới được ${kyP}. Muốn tới ${kyP} phải thêm nước.`);
      }
      return khong(`${kyP} không nằm giữa ${kyDau} và điểm của chất thêm vào, nên thêm bao nhiêu cũng không tới được ${kyP}.`);
    }
    const dungSai = dk.dungSai || NUA;
    if (tren.lech.soVoi(dungSai) > 0) {
      const gan = diemGanNhat(M0, duong.Q, P);
      return khong(`${kyP} (${c.vietTp(P, true)}) không nằm trên ${tenTia}, ${tac === 'bay-hoi' ? 'bay hơi' : tac === 'them-nuoc' ? 'thêm nước' : 'thêm chất này'} không thể tới đó: lệch ${so.viet(tren.lech)} %, quá dung sai ${so.gon(dungSai)} %.`,
        `Điểm gần nhất trên ${tenTia}: ${c.vietTp({ A: so.lam(gan.A), B: so.lam(gan.B), W: so.lam(gan.W) })}.`);
    }
    const ky = kyP;
    const ghi = [...(dk.ghiTim || []), ...tren.giai];
    const phuThem = tren.dong.length ? [{ ten: `Cách kiểm tra ${kyP}`, giai: [], dong: tren.dong }] : [];
    const canh = [];
    const veThem = [];
    const gan = tatCa.map((e, i) => ({ i, d: lechTp(e.tp, tren.tp) })).filter((x) => x.d.soVoi(NUA) <= 0).sort((p, q) => p.d.soVoi(q.d))[0];
    const viec = dk.vi || `đề cho ${VIEC[tac]} tới ${kyP}`;
    if (gan) {
      const e = tatCa[gan.i];
      ghi.push(gan.d.laKhong() ? `${ky} trùng đúng chỗ điểm hệ chạm ${e.cat} (${c.vietTp(e.tp)}).`
        : `${ky} cách chỗ điểm hệ chạm ${e.cat} (${c.vietTp(e.tp)}) ${so.viet(gan.d)} %, không quá 0,5 %, nên coi ${ky} chính là chỗ đó và lấy đúng thành phần của chỗ đó.`,
      `Dừng ở ${ky} vì ${viec}. Tại đây ${e.ke}.`);
      return xong(gan.i, { ky, ghi, phuThem, ketQua: canh, veThem });
    }
    const truoc = tatCa.filter((e) => luong(e.tp).d.soVoi(luong(tren.tp).d) < 0);
    if (tren.tp.W.laKhong()) {
      return xong(-1, { ky, tp: tren.tp, kho: true, su: truoc, ghi: [...ghi, `Dừng ở ${ky} vì ${viec}: ${ht.cuoiDuong}, đã bay hơi hết nước.`], phuThem, ketQua: canh, veThem });
    }
    ghi.push(`Dừng ở ${ky} (${c.vietTp(tren.tp)}) vì ${viec}.`, ...ht.viTri(tren.tp, ky).giai.slice(1));
    return xong(-1, { ky, tp: tren.tp, su: truoc, ghi, phuThem, ketQua: canh, veThem });
  }

  /** Muối hóa: chất kết tinh đầu tiên phải là muối kia, không phải chính muối (hoặc muối ngậm nước của muối) đem thêm vào. */
  function kiemMuoiHoa(i) {
    const dau = soMuoi(th0) ? null : tatCa.slice(0, i + 1).find((x) => soMuoi(x.sau) > soMuoi(x.truoc));
    const Y = (soMuoi(th0) ? ranCuaTh(th0) : dau ? ranCuaTh(dau.sau) : []).find((y) => y !== KHOA_NUOC);
    const tpY = Y && c.ran.get(Y)?.tp;
    if (tpY && ['A', 'B'].every((j) => tpY[j].laKhong() || !X.tp[j].laKhong())) {
      return [`Thêm ${X.goi} thì chất kết tinh ${dau ? `(từ ${dau.ky}) ` : ''}là ${c.goi(Y)}, chứa chính muối đem thêm vào, chứ không phải muối kia bị đẩy ra: ở ${ht.T} hệ này không muối hóa được bằng ${X.goi}.`,
        'Muối hóa là thêm muối này để muối kia (chung ion) kết tinh ra.'];
    }
    return null;
  }

  /**
   * Thêm X để thu nhiều chất rắn dk.thu nhất. Giữa hai điểm mốc liền nhau (chỗ đổi pha, chỗ dung dịch đúng một dòng số liệu)
   * lượng chất rắn đổi theo đường thẳng, nên chỉ cần so lượng ở các điểm mốc.
   */
  function nhieuNhat() {
    const R = dk.thu;
    const tenR = c.goi(R);
    if (!c.ran.has(R)) return khong('Chưa chọn chất rắn cần thu.');
    if (hetSo) return khong(ht.hetSoLieu(hetSo));
    const quat = ht.quat ? ht.quat(R, M0, duong.Q, duong.ten, duong.qua) : [];
    const moc = [...tatCa.map((e) => ({ ...e, goc: e })), ...quat].map((z) => ({ ...z, ...luong(z.tp) })).sort((p, q) => p.d.soVoi(q.d));
    let g = 0;
    for (const z of moc.filter((y) => !y.goc)) {
      z.ky = quat.length > 1 ? `G${chiSo(++g)}` : 'G';
      z.cach = { ...z.cach, dong: z.cach.dong.map((s) => s.replace('được G:', `được ${z.ky}:`)) };
    }
    const lay = (th, tp, mm, ky) => {
      const x = th && ht.donBay(th, tp, mm, ky);
      return x?.kq?.pha ? x.kq.pha.find((p) => p.khoa === R)?.m || KHONG : null;
    };
    // Chỗ hết dung dịch thì chỉ chia cho các chất rắn.
    const tat = [lay(th0, M0, m, kyDau), ...moc.map((z) => lay(z.goc && !coLong(z.sau) ? ht.chiRan(z.th) : z.th, z.tp, z.m, z.ky))];
    // Sau điểm mốc cuối: thêm nhiều hẳn lên rồi xem chất cần thu còn tăng không.
    const zCuoi = moc[moc.length - 1];
    const dXa = so.lam((zCuoi ? zCuoi.d : KHONG).cong(m).nhan(2));
    const [aXa, bXa] = ['A', 'B'].map((j) => so.lam(m.nhan(M0[j]).cong(dXa.nhan(X.tp[j])).chia(m.cong(dXa))));
    const tpXa = { A: aXa, B: bXa, W: PhanSo.TRAM.tru(aXa).tru(bXa) };
    const [thXa] = ht.pha(tpXa);
    const cuoi = tat[tat.length - 1];
    // Đã hết dung dịch thì thêm chất rắn khô vào không làm chất nào kết tinh thêm (bảng không cho biết các chất rắn ở vùng đó cũng vậy).
    const hetLong = zCuoi?.goc && !coLong(zCuoi.sau);
    const vXa = lay(thXa, tpXa, m.cong(dXa), 'X') ?? (hetLong ? cuoi : null);
    if (tat.some((v) => v == null) || vXa == null) return khong(`Ở ${ht.T} có chỗ trên đường đi chưa chia được lượng từng pha, nên không biết lúc nào ${tenR} nhiều nhất.`);
    const ten = (j) => (j === 0 ? kyDau : moc[j - 1].ky);
    const max = tat.reduce((a, b) => (b.soVoi(a) > 0 ? b : a), KHONG);
    if (vXa.tru(cuoi).soVoi(nua) > 0) {
      return khong(R === de.X.khoa ? `Thêm chính ${tenR} vào thì ${tenR} rắn cứ nhiều thêm theo lượng thêm vào, không có lúc nào nhiều nhất.`
        : `Thêm ${X.goi} bao nhiêu thì ${tenR} vẫn còn tăng, không có lúc nào nhiều nhất.`, 'Muốn biết thêm bao nhiêu thì bắt đầu có tinh thể, xem dạng 11 (thêm muối tới khi vừa bão hòa).');
    }
    if (max.laKhong()) return khong(`Thêm ${X.goi} ở ${ht.T} thì ${tenR} không kết tinh.`);
    const iMax = tat.findIndex((v) => max.tru(v).soVoi(nua) < 0);
    if (iMax === 0) return khong(`Lúc đầu đã có ${so.viet(tat[0])} ${dv} ${tenR}; thêm ${X.goi} không làm ${tenR} kết tinh thêm.`);
    // Chỗ chất rắn khác bắt đầu kết tinh lẫn vào: dừng trước đó thì tinh thể còn sạch.
    const khac = (th) => ranCuaTh(th).filter((y) => y !== R && y !== KHOA_NUOC);
    let iKhac = khac(th0).length ? 0 : -1;
    for (let j = 1; iKhac < 0 && j < tat.length; j++) if (moc[j - 1].goc && khac(moc[j - 1].sau).length) iKhac = j;
    const sach = iKhac < 0 || iKhac >= iMax;
    const iDungLai = !sach && iKhac > 0 && tat[iKhac].soVoi(0) > 0 ? iKhac : iMax;
    const z = moc[iDungLai - 1];
    const lan = iKhac >= 0 ? khac(iKhac === 0 ? th0 : moc[iKhac - 1].sau).map(c.goi).join(' và ') : '';
    const TenR = hoaDau(tenR);
    const ghi = [`Giữa hai điểm mốc liền nhau (chỗ đổi pha${quat.length ? ', chỗ dung dịch có đúng thành phần một dòng số liệu' : ''}), các pha giữ nguyên thành phần hoặc dung dịch chạy trên một khúc thẳng của đường bão hòa, nên lượng ${tenR} đổi theo đường thẳng. Vì vậy chỉ cần so lượng ${tenR} ở các điểm mốc.`,
      ...moc.filter((y) => !y.goc).map((y) => `${y.ky} (${c.vietTp(y.tp)}): dung dịch cân bằng với ${tenR} có đúng thành phần một dòng số liệu.`),
      ...moc.slice(iDungLai).filter((y) => y.goc).map((y) => `Đi tiếp tới ${y.ky} (${c.vietTp(y.tp)}) thì điểm hệ chạm ${y.cat}: ${y.ke}.`),
      `Lượng ${tenR} ở các điểm mốc: ${tat.map((v, j) => `${ten(j)} ${so.viet(v)} ${dv}`).join('; ')}.`,
      `Thêm quá ${ten(tat.length - 1)} thì ${tenR} ${vXa.tru(cuoi).triTuyetDoi().soVoi(nua) < 0 ? `không tăng nữa${hetLong ? ': đã hết dung dịch, thêm chất rắn khô vào không làm chất nào kết tinh thêm' : ''}` : 'giảm dần'}.`];
    const vi = z.goc ? ` Tại ${z.ky} điểm hệ chạm ${z.cat}: ${z.ke}.` : '';
    ghi.push(iDungLai === iMax
      ? `${TenR} nhiều nhất ở ${z.ky}${sach ? '' : `, nhưng lúc đó đã có ${lan} kết tinh lẫn vào (từ ${ten(iKhac)})`}. Dừng ở ${z.ky} (${c.vietTp(z.tp)}): thêm ít hơn thì chưa thu hết, thêm nhiều hơn thì không thu thêm được ${tenR}.${vi}`
      : `${TenR} nhiều nhất ở ${ten(iMax)}, nhưng từ ${z.ky} đã có ${lan} kết tinh lẫn vào. Muốn thu ${tenR} sạch thì dừng ở ${z.ky} (${c.vietTp(z.tp)}): đó là lúc ${tenR} nhiều nhất mà chưa lẫn chất khác.${vi}`);
    const ketQua = [`Thu được nhiều nhất ${so.viet(tat[iDungLai])} ${dv} ${tenR}${sach ? '' : iDungLai === iMax ? ` (lẫn ${lan})` : ' còn sạch'}.`];
    const ket = [`Lúc đó thu được ${so.viet(tat[iDungLai])} ${dv} ${tenR}${sach || iDungLai !== iMax ? ', là nhiều nhất mà còn sạch' : `, là nhiều nhất, nhưng lẫn ${lan}`}.`];
    if (iDungLai !== iMax) {
      const zM = moc[iMax - 1];
      const loiM = `Nếu chấp nhận lẫn ${lan} thì thêm tới ${zM.ky} (${so.viet(zM.d)} ${dv} ${X.goi}) được ${so.viet(max)} ${dv} ${tenR}.`;
      ketQua.push(loiM);
      ket.push(loiM);
    }
    const rieng = { ghi, ketQua, ket };
    if (z.goc) return xong(tatCa.indexOf(z.goc), rieng);
    return xong(-1, { ...rieng, ky: z.ky, tp: z.tp, cach: z.cach, su: tatCa.filter((e) => luong(e.tp).d.soVoi(z.d) < 0) });
  }

  /**
   * Lời giải khi đã biết chỗ dừng: i là chỉ số trong tatCa, hoặc -1 kèm điểm dừng S không phải chỗ đổi pha.
   * rieng: phần riêng của dạng bài { ky, tp, cach, kho, su, ghi (câu bước 3), phuThem, ketQua, ket, veThem }.
   */
  function xong(i, rieng = null) {
    const su = rieng?.su || (i >= 0 ? tatCa.slice(0, i) : tatCa);
    const S = i >= 0 ? { ...tatCa[i], ...(rieng || {}) } : rieng;
    if (dung === 'sach' && i >= 0 && !tenRan(c, S.truoc)) {
      return khong(`Đường bay hơi đi qua đúng chỗ dung dịch bão hòa cả ${moiCo(c, S)} (ở ${S.ky}): hai muối cùng bắt đầu kết tinh, không có lúc nào chỉ một muối kết tinh.`,
        `Vì vậy ở ${ht.T} bay hơi đẳng nhiệt không thu được muối nào sạch. Muốn thu muối sạch phải đổi nhiệt độ hoặc đổi thành phần của hệ.`);
    }
    // Đề đặt tên chỗ dừng, có thể cho cả thành phần: so với chỗ app tìm được.
    const ghiDe = [];
    const canhDe = [];
    const veThem = [...(rieng?.veThem || [])];
    const phuDe = [];
    if (i >= 0 && S.ky !== tatCa[i].ky && S.cach) {
      // Đổi tên chỗ đổi pha theo tên đề đặt: đổi cả trong cách tìm nó.
      const cu = tatCa[i].ky;
      S.cach = { giai: (S.cach.giai || []).map((s) => s.split(cu).join(S.ky)), dong: (S.cach.dong || []).map((s) => s.split(`được ${cu}:`).join(`được ${S.ky}:`)) };
    }
    if (de.diemDe) {
      const { ky: kyP, tp: P } = de.diemDe;
      if (kyP && kyP !== S.ky) {
        const cu = S.ky;
        S.ky = kyP;
        if (S.cach) S.cach = { giai: (S.cach.giai || []).map((s) => s.split(cu).join(kyP)), dong: (S.cach.dong || []).map((s) => s.split(`được ${cu}:`).join(`được ${kyP}:`)) };
      }
      if (P) {
        const tren = trenDuong(P, S.ky, 'App dùng chỗ tự tìm được từ bảng.');
        const xa = lechTp(P, S.tp);
        ghiDe.push(...tren.giai);
        if (tren.dong.length) phuDe.push({ ten: `Cách kiểm tra ${S.ky}`, giai: [], dong: tren.dong });
        if (tren.lech.soVoi(NUA) > 0) canhDe.push(`Lưu ý: ${S.ky} đề cho lệch khỏi ${tenDuong} ${so.viet(tren.lech)} %, đề có chỗ mâu thuẫn. App dùng chỗ tự tìm được từ bảng.`);
        else if (xa.soVoi(NUA) > 0) {
          const cau = `${S.ky} đề cho cách chỗ app tìm được từ bảng (${c.vietTp(S.tp)}) ${so.viet(xa)} %, quá 0,5 %: đề và bảng số liệu không khớp. App dùng chỗ tìm được từ bảng.`;
          ghiDe.push(cau);
          canhDe.push(`Lưu ý: ${cau}`);
        } else ghiDe.push(`${S.ky} đề cho (${c.vietTp(P, true)}) khớp với chỗ app tìm được từ bảng (${c.vietTp(S.tp)}): lệch ${so.viet(xa)} %, không quá 0,5 %.`);
        if (tren.lech.soVoi(NUA) > 0 || xa.soVoi(NUA) > 0) veThem.push({ ky: `${S.ky} đề cho`, tp: P });
      }
    }
    for (const x of [...su, S]) Object.assign(x, luong(x.tp));
    let thS;
    if (S.kho) thS = ht.canKho(su.length ? su[su.length - 1].sau : ds0[0], S.tp);
    else if (i < 0) [thS] = ht.pha(S.tp);
    else if (dung === 'tan-mot' || dung === 'het-ran') thS = ht.phaVung(S.sau, S.tp);
    else if (dung === 'can' || ((dung === 'diem' || dung === 'nhieu-nhat') && !coLong(S.sau))) thS = ht.chiRan(S.th);
    else thS = S.th;
    if (!thS) return khong(ht.khongCoSo(S.tp, S.ky));
    const x = ht.donBay(thS, S.tp, S.m, S.ky);
    const xDau = ht.donBay(th0, M0, m, kyDau);
    for (const y of su) y.x = y.th && ht.donBay(y.th, y.tp, y.m, y.ky);
    const daThem = tac === 'bay-hoi' ? 'Nước đã bay hơi' : tac === 'them-nuoc' ? 'Nước đã thêm' : `${hoaDau(X.goi)} đã thêm`;

    // Chất rắn tan lại khi bay hơi hoặc thêm muối (vd muối kép tan không tương hợp: dung dịch đứng ở điểm bất biến, muối kết tinh trước tan trở lại).
    const tanLai = [];
    const tanLaiNgan = [];
    if (tac !== 'them-nuoc') {
      const moc = [{ ky: kyDau, x: xDau, th: th0 }, ...su.map((y) => ({ ky: y.ky, x: y.x, th: y.sau })), { ky: S.ky, x }];
      for (let j = 0; j + 1 < moc.length; j++) {
        const [r0, r1] = [ranLuong(moc[j].x), ranLuong(moc[j + 1].x)];
        for (const [khoa, a0] of r0) {
          const a1 = r1.get(khoa) || KHONG;
          if (a0.tru(a1).soVoi(nua) <= 0) continue;
          const bb = ht.batBien?.(moc[j].th);
          const doan = `${moc[j].ky}${moc[j + 1].ky}`;
          tanLai.push(`Trên đoạn ${doan}${bb ? ` dung dịch đứng yên ở điểm ${bb.ten}` : ''}: ${c.goi(khoa)} tan lại, từ ${so.viet(a0)} ${dv} ở ${moc[j].ky} còn ${so.viet(a1)} ${dv} ở ${moc[j + 1].ky}.${bb?.tan === khoa && tac === 'bay-hoi'
            ? ` ${bb.ten} là điểm bất biến không tương hợp: bay hơi tiếp thì ${c.goi(bb.kt)} kết tinh, còn ${c.goi(khoa)} đã kết tinh trước đó tan trở lại vào dung dịch.` : ''}`);
          tanLaiNgan.push(`${hoaDau(c.goi(khoa))} kết tinh từ trước tan lại trên đoạn ${doan}: còn ${so.viet(a1)} ${dv}.`);
        }
      }
    }

    // Bước 1, 2
    const b1 = gop(de.viTri || ht.viTri(M0, kyDau), luongDau(c, xDau, kyDau));
    const b2 = gop(duong, { giai: ['Vì sao đi trên đường thẳng: trộn hai phần thì điểm hỗn hợp luôn nằm trên đoạn thẳng nối hai điểm của chúng; bớt đi một phần thì điểm còn lại nằm trên đường kéo dài, ra xa điểm của phần bị bớt.'] });

    // Bước 3: các chỗ đổi pha đi qua, rồi chỗ dừng và vì sao
    const giai3 = su.map((y) => `Đi tới ${y.ky} (${c.vietTp(y.tp)}) thì điểm hệ chạm ${y.cat}: ${y.ke}.`);
    const cu = i >= 0 ? tenRan(c, S.truoc) : '';
    const moi = i >= 0 ? moiCo(c, S) : '';
    const tai = `${S.ky} (${c.vietTp(S.tp)})`;
    if (dung === 'bao-hoa') giai3.push(`Dừng ở ${tai}: điểm hệ chạm ${S.cat}. Tại đây dung dịch vừa bão hòa ${moi}, chưa có tinh thể; đi tiếp thì ${moi} bắt đầu kết tinh. Đề hỏi tới lúc vừa bão hòa nên dừng ở đây.`);
    else if (dung === 'muoi-hai' || dung === 'sach') {
      giai3.push(cu ? `Dừng ở ${tai}: điểm hệ chạm ${S.cat}. Từ đây ${moi} bắt đầu kết tinh, cùng với ${cu} đã kết tinh từ trước: đó là lúc chất rắn thứ hai bắt đầu kết tinh.`
        : `Dừng ở ${tai}: điểm hệ chạm ${S.cat}, ở đây ${moi} cùng bắt đầu kết tinh (đường đi qua đúng điểm bão hòa cả hai).`);
      if (dung === 'sach' && cu) giai3.push(`Tới ${S.ky} chỉ có ${cu} kết tinh nên tinh thể còn sạch; đi tiếp thì ${moi} kết tinh lẫn vào. Vì vậy ${S.ky} là lúc thu được nhiều ${cu} sạch nhất.`);
      if (de.muoiHoa && cu) giai3.push(`Muối hóa: ${X.goi} thêm vào làm dung dịch không giữ nổi ${cu}, nên ${cu} kết tinh ra. Tới ${S.ky} thì ${moi} cũng bắt đầu kết tinh, thêm nữa thì ${moi} lẫn vào ${cu}.`);
    } else if (dung === 'can') {
      giai3.push(S.kho ? `Dừng ở ${tai}: ${ht.cuoiDuong}, đã bay hơi hết nước, hết dung dịch.` : `Dừng ở ${tai}: điểm hệ chạm ${S.cat}, ${S.ke}. Từ đây không còn dung dịch nên dừng ở đây.`);
    } else if (dung === 'tan-het') giai3.push(`Dừng ở ${tai}: điểm hệ chạm ${S.cat}, ${matDi(c, S)} vừa tan hết. Lúc này chỉ còn dung dịch vừa bão hòa; thêm nước nữa thì dung dịch loãng dần.`);
    else if (dung === 'tan-mot') giai3.push(`Dừng ở ${tai}: điểm hệ chạm ${S.cat}, ${matDi(c, S)} vừa tan hết, còn lại ${c.goi(dk.giu)} rắn.`);
    else if (dung === 'het-ran') giai3.push(`Dừng ở ${tai}: điểm hệ chạm ${S.cat}, ${c.goi(dk.khoa)} vừa phân hủy hết.`);
    else if (dung === 'phan-tram') giai3.push(`Dừng ở ${tai} vì tại đây cả hệ có đúng ${so.gon(dk.x)} % ${ht.tenK(dk.k)}.`, ...ht.viTri(S.tp, S.ky).giai.slice(1));
    else if (dung === 'diem' || dung === 'nhieu-nhat') giai3.push(...(S.ghi || []));
    giai3.push(...ghiDe, ...tanLai);
    const phu3 = [...(S.phuThem || []), ...phuDe, ...[...su, S].filter((y) => y.cach?.dong?.length || y.cach?.giai?.length).map((y) => ({ ten: `Cách tìm ${y.ky}`, giai: y.cach.giai || [], dong: y.cach.dong || [] }))];

    // Bước 4: đòn bẩy trên đường đi (lượng nước, muối), rồi đòn bẩy chia pha ở chỗ dừng
    const tenK = ht.tenK(k);
    const [u0, uX, uS] = [M0[k], X.tp[k], S.tp[k]];
    let b4;
    if (tac === 'bay-hoi') {
      b4 = { giai: [`Nước bay hơi là nước nguyên chất, ứng với điểm N (${ht.nuoc.noi}). Hệ ${kyDau} coi như gồm ${S.ky} và phần nước sẽ bay đi, nên ${kyDau} nằm giữa N và ${S.ky}. Đòn bẩy trên đoạn N${S.ky}, đo theo % ${tenK}:`],
        dong: [`m_{${S.ky}} = m_{${kyDau}} × {N${kyDau}|N${S.ky}} = ${so.gon(m)} × {${kc(so, u0, uX)}|${kc(so, uS, uX)}} = ${so.viet(S.m)} ${dv}`,
          `Nước bay hơi = m_{${kyDau}} − m_{${S.ky}} = ${so.gon(m)} − ${so.viet(S.m)} = ${so.viet(S.d)} ${dv}`],
        doan: [{ giai: [ht.baoToan], dong: [] }] };
    } else if (tac === 'them-nuoc') {
      b4 = { giai: [`Nước thêm vào là nước nguyên chất (điểm N, ${ht.nuoc.noi}). Hệ ${S.ky} gồm ${kyDau} và nước thêm vào, nên ${S.ky} nằm giữa ${kyDau} và N. Đòn bẩy trên đoạn ${kyDau}N, đo theo % ${tenK}:`],
        doan: [{ giai: [ht.baoToan], dong: [] }],
        dong: [`m_{${S.ky}} = m_{${kyDau}} × {N${kyDau}|N${S.ky}} = ${so.gon(m)} × {${kc(so, u0, uX)}|${kc(so, uS, uX)}} = ${so.viet(S.m)} ${dv}`,
          `Nước thêm = m_{${S.ky}} − m_{${kyDau}} = ${so.viet(S.m)} − ${so.gon(m)} = ${so.viet(S.d)} ${dv}`] };
    } else {
      // Chất thêm vào không chứa chất j nào đó thì lượng j của cả hệ không đổi: cách tính nhanh, cũng là cách thử lại.
      const j = ['A', 'B', 'W'].find((y) => X.tp[y].laKhong() && !M0[y].laKhong() && !S.tp[y].laKhong());
      const mj = j && so.lam(m.nhan(M0[j]).chia(100));
      const mS = j && so.lam(mj.nhan(100).chia(S.tp[j]));
      b4 = { giai: [`${hoaDau(X.goi)} thêm vào ứng với điểm X (${c.vietTp(X.tp)}). Hệ ${S.ky} gồm ${kyDau} và X nên ${S.ky} nằm giữa ${kyDau} và X. Đòn bẩy trên đoạn ${kyDau}X, đo theo % ${tenK}:`],
        dong: [`m_{X} = m_{${kyDau}} × {${kyDau}${S.ky}|${S.ky}X} = ${so.gon(m)} × {${kc(so, uS, u0)}|${kc(so, uX, uS)}} = ${so.viet(S.d)} ${dv}`,
          `m_{${S.ky}} = m_{${kyDau}} + m_{X} = ${so.gon(m)} + ${so.viet(S.d)} = ${so.viet(S.m)} ${dv}`],
        doan: j ? [{ giai: [`Cách nhanh: ${X.goi} không chứa ${ht.tenK(j)} nên lượng ${ht.tenK(j)} của cả hệ giữ nguyên, ${so.viet(mj)} ${dv}. Chia cho % ${ht.tenK(j)} của ${S.ky} ra lượng cả hệ, trừ đi lượng lúc đầu ra lượng ${X.goi} cần thêm:`],
          dong: [`m_{${S.ky}} = {${so.viet(mj)}|${so.viet(S.tp[j])}} × 100 = ${so.viet(mS)} ${dv}`, `m_{X} = ${so.viet(mS)} − ${so.gon(m)} = ${so.viet(so.lam(mS.tru(m)))} ${dv}`] }] : [] };
    }
    const b4b = phanDonBay(c, x, S.ky);

    // Bước 5: kết luận bằng lời
    const viecXong = tac === 'bay-hoi' ? `Phải bay hơi ${so.viet(S.d)} ${dv} nước${dung === 'sach' ? ' (nhiều nhất)' : ''}`
      : tac === 'them-nuoc' ? `Phải thêm ${so.viet(S.d)} ${dv} nước` : `Phải thêm ${so.viet(S.d)} ${dv} ${X.goi}`;
    const ket = [`${viecXong}, khi đó cả hệ ${them ? 'thành' : 'còn'} ${so.viet(S.m)} ${dv}.`, cauPha(c, x, S.ky)];
    const phaS = x.kq?.pha ? vietCacPha(c, x.kq) : ht.moTaTh(thS);
    const luongDong = `${tac === 'bay-hoi' ? 'Nước bay hơi' : tac === 'them-nuoc' ? 'Nước thêm vào' : `${hoaDau(X.goi)} thêm vào`}: ${so.viet(S.d)} ${dv}.`;
    const ketQua = tim === 'pha' ? [`Ở ${S.ky}: ${phaS}.`, luongDong] : [luongDong, `Ở ${S.ky}: ${phaS}.`];
    if (dung === 'sach' && cu) {
      const R = x.kq?.pha?.find((p) => p.loai === 'R');
      if (R) {
        ket.push(`Lượng ${cu} sạch thu được nhiều nhất là ${so.viet(R.m)} ${dv}, ${phanThu(ht, R, M0, m)}. Bay hơi quá ${so.viet(S.d)} ${dv} nước thì ${moi} kết tinh lẫn vào.`);
        ketQua.splice(ketQua.indexOf(luongDong), 1, `Bay hơi nhiều nhất ${so.viet(S.d)} ${dv} nước, thu được ${so.viet(R.m)} ${dv} ${cu} sạch.`);
      }
    }
    if (de.muoiHoa && cu) {
      const khoaCu = ranCuaTh(S.truoc).find((y) => y !== KHOA_NUOC);
      const R = x.kq?.pha?.find((p) => p.khoa === khoaCu);
      if (R) {
        const co0 = ranLuong(xDau).get(khoaCu);
        ket.push(`Muối hóa thu được ${so.viet(R.m)} ${dv} ${cu}, ${phanThu(ht, R, M0, m)}.${co0 ? ` Trong đó ${so.viet(co0)} ${dv} đã có sẵn lúc đầu, thêm ${X.goi} làm kết tinh thêm ${so.viet(so.lam(R.m.tru(co0)))} ${dv}.` : ''} Thêm quá ${so.viet(S.d)} ${dv} ${X.goi} thì ${moi} kết tinh lẫn vào.`);
        ketQua.unshift(`Muối hóa thu được ${so.viet(R.m)} ${dv} ${cu} (còn sạch).`);
      }
    }
    if (dung === 'muoi-hai' && !cu) ket.push('Hai muối cùng bắt đầu kết tinh nên không có lúc nào chỉ có một muối kết tinh.');
    const sau = i >= 0 ? tatCa[i + 1] : null;
    if (dung === 'tan-mot') {
      const R = x.kq?.pha?.find((p) => p.khoa === dk.giu);
      if (R) ket.push(`Phần rắn giữ lại là ${so.viet(R.m)} ${dv} ${c.goi(dk.giu)}, ${phanThu(ht, R, M0, m)}.`);
    }
    if (sau && (dung === 'tan-het' || dung === 'tan-mot')) {
      const ls = luong(sau.tp);
      ket.push(dung === 'tan-mot' ? `Đó là lượng nước vừa đủ: ít hơn thì ${c.goi(dk.giu)} còn lẫn ${matDi(c, S)}, nhiều hơn thì ${c.goi(dk.giu)} tan bớt. Thêm quá ${so.viet(ls.d)} ${dv} nước thì ${c.goi(dk.giu)} cũng tan hết.`
        : `Thêm quá ${so.viet(ls.d)} ${dv} nước thì ${sau.ke} (ở ${c.vietTp(sau.tp)}).`);
    }
    if (dung === 'bao-hoa' && tac === 'them-muoi') {
      const khoa = ranCuaTh(S.sau).find((y) => y !== KHOA_NUOC);
      if (khoa && de.X.khoa !== khoa) ket.push(`Thêm tiếp thì chất kết tinh là ${c.goi(khoa)} chứ không phải ${X.goi}: thêm ${X.goi} làm dung dịch không giữ nổi ${c.goi(khoa)} nữa.`);
    }
    ket.push(...(S.ket || []), ...tanLaiNgan);
    if (de.ketThem) ket.push(...de.ketThem(x, S, { sau, luong }));
    ketQua.unshift(...canhDe, ...(S.ketQua || []));

    // Kiểm tra chéo: ẩn là lượng dòng thêm/bớt và lượng từng pha ở chỗ dừng.
    const pha = x.kq?.pha || [];
    const kyDong = tac === 'them-muoi' ? 'X' : 'W';
    const tenDong = tac === 'bay-hoi' ? 'lượng nước bay hơi' : tac === 'them-nuoc' ? 'lượng nước thêm vào' : `lượng ${X.goi} thêm vào`;
    // Ẩn nhiều hơn số chất (vd ba pha ở chỗ dừng và lượng nước bay hơi) thì thêm điều kiện: cả hệ ở chỗ dừng có đúng thành phần của chỗ đó.
    const thieu = pha.length + 1 > c.chatDB.length;
    const dkDung = (kk, x) => ({
      ten: 'điều kiện dừng',
      chu: `Điều kiện dừng (cả hệ ở ${S.ky} có ${so.viet(x)} % ${ht.tenK(kk)}): ${pha.map((p) => `${p.ky} × ${so.gon(p.tp[kk])} %`).join(' + ')} = ${so.viet(x)} % × (${pha.map((p) => p.ky).join(' + ')})`,
      he: pha.map((p) => [p.ky, p.tp[kk].tru(x).chia(100)]), vp: KHONG });
    const cheo = pha.length ? kiemCheo(c, {
      an: [{ ky: kyDong, ten: tenDong, donBay: S.d }, ...pha.map((p) => ({ ky: p.ky, ten: `lượng ${goiPha(c, p)}`, donBay: p.m }))],
      dong: [{ m, tp: M0, vao: true }, { ky: kyDong, tp: X.tp, vao: them }, ...pha.map((p) => ({ ky: p.ky, tp: p.tp, vao: false }))],
      them: dung === 'phan-tram' && pha.length > 1 ? [dkDung(dk.k, dk.x)] : thieu ? [dkDung(k, S.tp[k])] : [],
    }) : null;

    const hang = [{ ky: kyDau, tp: M0, m, d: KHONG, x: xDau, ke: 'Ban đầu' }, ...su.map((y) => ({ ...y, ke: hoaDau(y.ke) })),
      { ...S, x, ke: S.kho ? 'Cạn khô' : i >= 0 ? `${hoaDau(S.ke)}. Điểm dừng` : 'Điểm dừng' }];
    return {
      de: deBai, ketQua,
      buoc: namBuoc(b1, b2, { giai: giai3, dong: [], phu: phu3 }, gop(b4, b4b), { giai: ket.filter(Boolean) }),
      kiemCheo: cheo,
      dienBien: { cot: ['Điểm', ...ht.cot, `Cả hệ, ${dv}`, `${daThem}, ${dv}`, 'Các pha', 'Diễn biến'],
        hang: hang.map((y) => [y.ky, ...ht.oTp(y.tp), so.viet(y.m), so.viet(y.d), y.x?.kq?.pha ? `${ht.TT[y.x.th.loai]}: ${ht.luong(y.x)}` : '', y.ke]) },
      hinh: { diem: [ht.ve(kyDau, M0, 'dau'), ...su.map((y) => ht.ve(y.ky, y.tp, 'su-kien')), ht.ve(S.ky, S.tp, 'cuoi'), ...(tac === 'them-muoi' ? [ht.ve('X', X.tp, 'phu')] : []),
        ...veThem.map((v) => ht.ve(v.ky, v.tp, 'phu'))],
      mui: [[0, su.length + 1]] },
      donBay: x.kq ? [{ ...x, ten: `Ở ${S.ky}` }] : [],
    };
  }
}

/** Trạng thái và lượng từng pha của một điểm hệ (không có thao tác). */
export function moTaDiem(ht, { m, M0, kyDau = 'M₀' }) {
  const { c } = ht;
  const { so, dv } = c;
  const deBai = `Cho hệ ${kyDau} (${ht.dau(M0)}), khối lượng ${so.gon(m)} ${dv}. Hệ đang ở trạng thái nào, gồm những pha nào, mỗi pha bao nhiêu ${dv}?`;
  const loi = ht.kiem(m, M0, kyDau, { baPha: true });
  if (loi) return { de: deBai, khongDuoc: loi };
  const ds = ht.pha(M0);
  if (!ds.length) return { de: deBai, khongDuoc: [ht.khongCoSo(M0, kyDau)] };
  const xs = ht.caTruong(ds, M0, m);
  const tenX = (x) => (x.ten ? `${kyDau} (${x.ten.charAt(0).toLowerCase()}${x.ten.slice(1)})` : kyDau);
  const ket = xs.map((x) => `${x.ten ? `${x.ten}: ` : ''}${cauPha(c, x, kyDau)}`);
  return {
    de: deBai,
    ketQua: xs.map((x) => `${x.ten ? `${x.ten}: ` : ''}${x.kq?.pha ? `${ht.TT[x.th.loai]}: ${vietCacPha(c, x.kq)}` : ht.moTaTh(x.th)}.`),
    buoc: namBuoc(ht.viTri(M0, kyDau), { giai: [`Đề không có thao tác nào: điểm hệ đứng yên ở ${kyDau}.`] },
      { giai: [`Điểm hệ chính là ${kyDau}, nên các pha của hệ là các pha của vùng chứa ${kyDau}.`, ...(xs.length > 1 ? [ht.haiTruong(ds)] : [])] },
      gop(...xs.map((x) => phanDonBay(c, x, tenX(x)))), { giai: ket }),
    kiemCheo: kiemCheo(c, ...xs.filter((x) => x.kq?.pha).map((x) => ({
      ten: xs.length > 1 ? x.ten : '',
      an: x.kq.pha.map((p) => ({ ky: p.ky, ten: `lượng ${goiPha(c, p)}`, donBay: p.m })),
      dong: [{ m, tp: M0, vao: true }, ...x.kq.pha.map((p) => ({ ky: p.ky, tp: p.tp, vao: false }))],
    }))),
    dienBien: null,
    hinh: { diem: [ht.ve(kyDau, M0, 'cuoi')], mui: [] },
    donBay: xs.filter((x) => x.kq),
  };
}

/** Trộn hai hoặc ba phần { m, tp } ở nhiệt độ của ht. Ba phần thì gộp hai phần đầu thành K trước (K chỉ là bước tính). */
export function tronPhan(ht, phan) {
  const { c, T } = ht;
  const { so, dv } = c;
  const ky = phan.map((_, i) => `D${'₁₂₃'[i]}`);
  const deBai = `Trộn ${phan.map((p, i) => `${so.gon(p.m)} ${dv} ${ky[i]} (${ht.tpChu(p.tp, true)})`).join(', ')}, sau khi trộn để ở ${T}. Hệ sau khi trộn có thành phần thế nào, gồm những pha nào, mỗi pha bao nhiêu ${dv}?`;
  const loi = phan.map((p, i) => ht.kiem(p.m, p.tp, `Phần ${i + 1}`, { baPha: true, nhiet: false })).filter(Boolean);
  const loiT = ht.kiem(PhanSo.MOT, phan[0].tp, 'Điểm trộn', { baPha: true, thanhPhan: false });
  if (loi.length || loiT) return { de: deBai, khongDuoc: [...loi.flat(), ...(loiT || [])] };
  const tron = (x, y) => {
    const mm = so.lam(x.m.cong(y.m));
    return { m: mm, tp: Object.fromEntries(K3.map((j) => [j, j === 'W' ? null : so.lam(x.m.nhan(x.tp[j]).cong(y.m.nhan(y.tp[j])).chia(mm))])) };
  };
  const day = (z) => ({ m: z.m, tp: { ...z.tp, W: PhanSo.TRAM.tru(z.tp.A).tru(z.tp.B) } });
  const K = day(tron(phan[0], phan[1]));
  const ba = phan.length > 2;
  const M = ba ? day(tron(K, phan[2])) : K;
  const kyK = ba ? 'K' : 'M';
  const ds = ht.pha(M.tp);
  if (!ds.length) return { de: deBai, khongDuoc: [ht.khongCoSo(M.tp, 'Điểm trộn M')] };
  const xs = ht.caTruong(ds, M.tp, M.m);
  const dongTron = (p, q, kp, kq, kyR, R) => [`m_{${kyR}} = m_{${kp}} + m_{${kq}} = ${so.gon(p.m)} + ${so.gon(q.m)} = ${so.viet(R.m)} ${dv}`,
    ...(ht.hai ? ['A'] : ['A', 'B']).map((j) => `%${ht.tenK(j)} của ${kyR} = {m_{${kp}} × %${ht.tenK(j)} + m_{${kq}} × %${ht.tenK(j)}|m_{${kyR}}} = {${so.gon(p.m)} × ${so.gon(p.tp[j])} + ${so.gon(q.m)} × ${so.gon(q.tp[j])}|${so.viet(R.m)}} = ${so.viet(R.tp[j])}`)];
  /** Kiểm tra đòn bẩy ngược trên đoạn PQ: PR : RQ = m_Q : m_P. */
  const nguoc = (p, q, kp, kq, kyR, R) => {
    const j = chatDo(q.tp, p.tp);
    const [d1, d2] = [R.tp[j].tru(p.tp[j]).triTuyetDoi(), q.tp[j].tru(R.tp[j]).triTuyetDoi()];
    if (d2.laKhong() || d1.laKhong()) return [];
    return [`{${kp}${kyR}|${kyR}${kq}} = {${so.viet(d1)}|${so.viet(d2)}} = ${so.viet(d1.chia(d2))}, đúng bằng {m_{${kq}}|m_{${kp}}} = {${so.gon(q.m)}|${so.gon(p.m)}} = ${so.viet(q.m.chia(p.m))}`];
  };
  const b1 = { giai: [...phan.map((p, i) => `${ky[i]}: ${so.gon(p.m)} ${dv}, ${ht.tpChu(p.tp, true)}.`),
    ...(ht.hai ? [`Các phần có thể ở nhiệt độ khác nhau; thành phần không phụ thuộc nhiệt độ nên vẽ các điểm ở nhiệt độ sau khi trộn, ${T}.`] : [])] };
  const b2 = { giai: ['Trộn không mất chất nào: khối lượng cộng lại, lượng từng chất cũng cộng lại.',
    'Điểm hỗn hợp nằm trên đoạn thẳng nối hai điểm đem trộn, gần điểm nặng hơn: hai đoạn tỉ lệ ngược với hai khối lượng (đòn bẩy ngược).',
    ...(ba ? ['Trộn ba phần: gộp D₁ với D₂ trước thành K, rồi trộn K với D₃ được M. K chỉ là bước tính: trộn ba phần cùng lúc cũng ra đúng M.'] : [])] };
  const b3 = { giai: [`M (${ht.tpChu(M.tp)}) là điểm hệ sau khi trộn, cả hệ ${so.viet(M.m)} ${dv}.`, ...ht.viTri(M.tp, 'M').giai.slice(1)],
    dong: [...dongTron(phan[0], phan[1], ky[0], ky[1], kyK, K), ...(ba ? dongTron(K, phan[2], 'K', ky[2], 'M', M) : [])], phu: ht.viTri(M.tp, 'M').phu || [] };
  const b4 = gop({ giai: ['Thử lại vị trí điểm trộn bằng đòn bẩy ngược:'], dong: [...nguoc(phan[0], phan[1], ky[0], ky[1], kyK, K), ...(ba ? nguoc(K, phan[2], 'K', ky[2], 'M', M) : [])] },
    ...xs.map((x) => phanDonBay(c, x, x.ten ? `M (${x.ten.charAt(0).toLowerCase()}${x.ten.slice(1)})` : 'M')));
  const b5 = { giai: [`Trộn xong được ${so.viet(M.m)} ${dv}, có ${ht.tpChu(M.tp)}.`, ...xs.map((x) => `${x.ten ? `${x.ten}: ` : ''}${cauPha(c, x, 'M')}`)] };
  return {
    de: deBai,
    ketQua: [`Sau khi trộn: ${so.viet(M.m)} ${dv}, ${ht.tpChu(M.tp)}.`, ...xs.map((x) => `${x.ten ? `${x.ten}: ` : ''}${x.kq?.pha ? `${ht.TT[x.th.loai]}: ${vietCacPha(c, x.kq)}` : ht.moTaTh(x.th)}.`)],
    buoc: namBuoc(b1, b2, b3, b4, b5),
    kiemCheo: kiemCheo(c, ...xs.filter((x) => x.kq?.pha).map((x) => ({
      ten: xs.length > 1 ? x.ten : '',
      an: x.kq.pha.map((p) => ({ ky: p.ky, ten: `lượng ${goiPha(c, p)}`, donBay: p.m })),
      dong: [...phan.map((p) => ({ m: p.m, tp: p.tp, vao: true })), ...x.kq.pha.map((p) => ({ ky: p.ky, tp: p.tp, vao: false }))],
    }))),
    dienBien: null,
    hinh: { diem: [...phan.map((p, i) => ht.ve(ky[i], p.tp, 'dau')), ...(ba ? [ht.ve('K', K.tp, 'tam')] : []), ht.ve('M', M.tp, 'cuoi')],
      mui: ba ? [[0, 3], [1, 3], [3, 4], [2, 4]] : [[0, 2], [1, 2]] },
    donBay: xs.filter((x) => x.kq),
  };
}

/*
 * Bộ hàm ht cần có:
 *   c (bối cảnh: so, dv, goi, vietTp, chatDB, ran), T (nhiệt độ viết sẵn), hai (hệ 2 cấu tử?), TT (tên trạng thái theo loai),
 *   kiem(m, tp, ky, coMoTa, laPhan) → lý do hoặc null; pha(tp) → các trường hợp; phaVung(th, tp); chiRan(th); canKho(thTruoc, Q);
 *   suKien(P0, Q, batDau, tenDuong, qua) → { su: [{ ky, tp, truoc, sau, th, ke, cat, cach }], hetSo };
 *   donBay(th, tp, m, ten); caTruong(ds, tp, m) → [mục đòn bẩy]; haiTruong(ds) → câu giải thích khi có hai trường hợp;
 *   viTri(tp, ky) → { giai, dong, phu }; duong(tac, X, M0) → { giai, dong, Q, ten, qua }; cuoiDuong (chỗ cạn khô);
 *   dau(tp), tpChu(tp, gon), tenK(k), moTaTh(th, thuong), luong(x), baoHoaMuoi(th), loiDongDac(th0), khongBaoHoa(X),
 *   khongCoSo(tp, ky), hetSoLieu(tp), nuoc { ky, tp, noi }, baoToan (câu), cot, oTp(tp), ve(ky, tp, vai).
 */
