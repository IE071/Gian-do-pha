// Bài giữ nhiệt độ, dùng chung cho hệ 2 và 3 cấu tử: trạng thái của điểm hệ; bay hơi, thêm nước, thêm muối tới một điều kiện dừng; trộn.
// Mỗi thao tác là thêm hoặc bớt một dòng có thành phần cố định X (nước nguyên chất hoặc một chất rắn), nên điểm hệ đi trên đường thẳng qua X.
// Phần riêng của từng loại hệ nằm trong bộ hàm ht (ht2 ở bai-2ct.js, ht3 ở bai-3ct.js), các hàm cần có ghi ở cuối file.
// Kết quả: { de, ketQua, buoc (5 bước), kiemCheo, dienBien, hinh, donBay } hoặc { de, khongDuoc: [lý do] }.
import { PhanSo } from './phan-so.js';
import { KHOA_NUOC } from './vung.js';
import { kiemCheo } from './kiem-cheo.js';
import { coLong, hoaDau, kyM, ranCuaTh, soMuoi } from './bai-chung.js';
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
  const toi = {
    'bao-hoa': 'dung dịch vừa bão hòa (bắt đầu kết tinh)', 'phan-tram': `cả hệ có ${so.gon(dk.x || KHONG)} % ${ht.tenK(dk.k || 'A')}`,
    'muoi-hai': 'chất rắn thứ hai bắt đầu kết tinh', can: 'cạn (hết dung dịch)', 'tan-het': 'tinh thể vừa tan hết',
  }[dung];
  const viec = tac === 'them-muoi' ? `thêm ${X.goi} ở ${T}` : `${VIEC[tac]} ở ${T}`;
  if (dung === 'sach') return `${dau} Bay hơi nước đẳng nhiệt ở ${T} để thu được nhiều nhất một muối sạch (chưa lẫn muối kia). Tính lượng nước bay hơi nhiều nhất và lượng muối sạch thu được.`;
  if (dung === 'tan-mot') return `${dau} Thêm nước ở ${T} để hòa tan hết muối kia, chỉ giữ lại ${c.goi(dk.giu)} rắn. Tính lượng nước vừa đủ và lượng ${c.goi(dk.giu)} giữ lại được.`;
  if (tim === 'pha') return `${dau} ${hoaDau(viec)} tới khi ${toi}. Khi đó hệ gồm những pha nào, mỗi pha bao nhiêu ${dv}?`;
  const hoi = tac === 'bay-hoi' ? `Tính lượng nước cần bay hơi đẳng nhiệt ở ${T}` : tac === 'them-nuoc' ? `Tính lượng nước cần thêm vào ở ${T}` : `Tính lượng ${X.goi} cần thêm vào ở ${T}`;
  return `${dau} ${hoi} để ${toi}, và cho biết khi đó hệ gồm những gì.`;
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
  if (dung === 'muoi-hai' || dung === 'sach') return [`Bay hơi tới cạn mà chỉ có một muối kết tinh theo bảng ${T}, không có lúc chất rắn thứ hai bắt đầu kết tinh.`];
  if (dung === 'tan-het') return [`Ở ${T} thêm nước mãi mà tinh thể vẫn không tan hết theo bảng.`];
  if (dung === 'tan-mot') return [`Thêm nước tới đỉnh H₂O mà bảng ${T} không cho thấy lúc nào chỉ còn đúng một muối rắn.`];
  if (dung === 'het-ran') return [`Bảng ${T} không cho thấy lúc nào ${c.goi(de.dk.khoa)} phân hủy hết.`];
  return ['Bảng không cho biết điểm dừng.'];
}

/**
 * Thao tác giữ nhiệt độ. de = {
 *   m, M0 (tp), kyDau ('M₀'), tac: 'bay-hoi' | 'them-nuoc' | 'them-muoi', X: { tp, goi } (chất thêm vào, chỉ khi thêm muối),
 *   dung: 'bao-hoa' | 'phan-tram' | 'muoi-hai' | 'sach' | 'can' | 'tan-het' | 'tan-mot' | 'het-ran',
 *   dk: { k, x } (phan-tram) | { giu } (tan-mot) | { khoa } (het-ran), tim: 'nuoc' | 'muoi' | 'pha',
 *   cauHoi, viTri, duong: viết sẵn đề bài, bước 1, bước 2 (nếu dạng bài cần cách nói riêng), ketThem: câu kết luận thêm (x, S) → [câu],
 * }
 */
export function giuNhiet(ht, de) {
  const { c } = ht;
  const { so, dv } = c;
  const { m, M0, tac, dung, dk = {}, tim } = de;
  const kyDau = de.kyDau || 'M₀';
  const them = tac !== 'bay-hoi';
  const X = tac === 'them-muoi' ? { ...de.X, ky: 'X' } : ht.nuoc;
  const deBai = de.cauHoi || cauHoi(ht, de, X);
  const khong = (...ly) => ({ de: deBai, khongDuoc: ly.flat().filter(Boolean) });
  const loi = ht.kiem(m, M0, kyDau);
  if (loi) return khong(loi);
  const ds0 = ht.pha(M0);
  if (!ds0.length) return khong(ht.khongCoSo(M0, kyDau));
  const [th0] = ds0;
  const loiDau = kiemDauGiu(ht, de, th0, X);
  if (loiDau) return khong(loiDau);
  const duong = de.duong || ht.duong(tac, X, M0);
  const dich = dung === 'phan-tram' ? diemPhanTram(ht, M0, X, them, dk) : null;
  if (dich?.loi) return khong(dich.loi);
  const { su: tatCa, hetSo } = ht.suKien(M0, dich ? dich.tp : duong.Q, 1, duong.ten, duong.qua);
  const iDung = DUNG_LAI[dung] ? tatCa.findIndex(DUNG_LAI[dung]) : -1;
  if (dung === 'het-ran') {
    const i = tatCa.findIndex((x) => ranCuaTh(x.truoc).includes(dk.khoa) && !ranCuaTh(x.sau).includes(dk.khoa));
    if (i >= 0) return xong(i);
  }
  if (iDung >= 0 && dung === 'tan-mot') {
    const S = tatCa[iDung];
    const con = ranCuaTh(S.sau).find((k) => k !== KHOA_NUOC);
    if (con !== dk.giu) {
      return khong(`Thêm nước thì ${c.goi(dk.giu)} tan hết trước (ở ${S.ky}), còn lại ${c.goi(con)}: ở ${ht.T} không giữ lại được ${c.goi(dk.giu)} bằng cách thêm nước.`,
        `Muốn tách ${c.goi(dk.giu)} phải đổi cách, ví dụ đổi nhiệt độ hoặc bay hơi.`);
    }
  }
  if (iDung >= 0) return xong(iDung);
  if (hetSo) return khong(ht.hetSoLieu(hetSo));
  if (dung === 'phan-tram') return xong(-1, { ky: kyM(tatCa.length + 1), tp: dich.tp, cach: dich.cach });
  if (dung === 'can') return xong(-1, { ky: 'Q', tp: duong.Q, kho: true });
  return khong(khongToi(ht, de, X, hetSo));

  /** Lời giải khi đã biết chỗ dừng: i là chỉ số trong tatCa, hoặc -1 kèm điểm dừng S không phải chỗ đổi pha. */
  function xong(i, rieng = null) {
    const su = i >= 0 ? tatCa.slice(0, i) : tatCa;
    const S = i >= 0 ? tatCa[i] : rieng;
    if (dung === 'sach' && i >= 0 && !tenRan(c, S.truoc)) {
      return khong(`Đường bay hơi đi qua đúng chỗ dung dịch bão hòa cả ${moiCo(c, S)} (ở ${S.ky}): hai muối cùng bắt đầu kết tinh, không có lúc nào chỉ một muối kết tinh.`,
        `Vì vậy ở ${ht.T} bay hơi đẳng nhiệt không thu được muối nào sạch. Muốn thu muối sạch phải đổi nhiệt độ hoặc đổi thành phần của hệ.`);
    }
    const k = chatDo(X.tp, M0);
    // Lượng cả hệ khi điểm hệ ở tp (đòn bẩy trên đường đi), và phần đã thêm hoặc bớt.
    const luong = (tp) => {
      if (tac === 'them-muoi') {
        const d = so.lam(m.nhan(tp[k].tru(M0[k])).chia(X.tp[k].tru(tp[k])));
        return { m: so.lam(m.cong(d)), d };
      }
      const mm = so.lam(m.nhan(X.tp[k].tru(M0[k])).chia(X.tp[k].tru(tp[k])));
      return { m: mm, d: so.lam(them ? mm.tru(m) : m.tru(mm)) };
    };
    for (const x of [...su, S]) Object.assign(x, luong(x.tp));
    let thS;
    if (S.kho) thS = ht.canKho(su.length ? su[su.length - 1].sau : ds0[0], S.tp);
    else if (i < 0) [thS] = ht.pha(S.tp);
    else if (dung === 'tan-mot' || dung === 'het-ran') thS = ht.phaVung(S.sau, S.tp);
    else if (dung === 'can') thS = ht.chiRan(S.th);
    else thS = S.th;
    if (!thS) return khong(ht.khongCoSo(S.tp, S.ky));
    const x = ht.donBay(thS, S.tp, S.m, S.ky);
    const xDau = ht.donBay(th0, M0, m, kyDau);
    for (const y of su) y.x = y.th && ht.donBay(y.th, y.tp, y.m, y.ky);
    const daThem = tac === 'bay-hoi' ? 'Nước đã bay hơi' : tac === 'them-nuoc' ? 'Nước đã thêm' : `${hoaDau(X.goi)} đã thêm`;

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
    } else if (dung === 'can') {
      giai3.push(S.kho ? `Dừng ở ${tai}: ${ht.cuoiDuong}, đã bay hơi hết nước, hết dung dịch.` : `Dừng ở ${tai}: điểm hệ chạm ${S.cat}, ${S.ke}. Từ đây không còn dung dịch nên dừng ở đây.`);
    } else if (dung === 'tan-het') giai3.push(`Dừng ở ${tai}: điểm hệ chạm ${S.cat}, ${matDi(c, S)} vừa tan hết. Lúc này chỉ còn dung dịch vừa bão hòa; thêm nước nữa thì dung dịch loãng dần.`);
    else if (dung === 'tan-mot') giai3.push(`Dừng ở ${tai}: điểm hệ chạm ${S.cat}, ${matDi(c, S)} vừa tan hết, còn lại ${c.goi(dk.giu)} rắn.`);
    else if (dung === 'het-ran') giai3.push(`Dừng ở ${tai}: điểm hệ chạm ${S.cat}, ${c.goi(dk.khoa)} vừa phân hủy hết.`);
    else if (dung === 'phan-tram') giai3.push(`Dừng ở ${tai} vì tại đây cả hệ có đúng ${so.gon(dk.x)} % ${ht.tenK(dk.k)}.`, ...ht.viTri(S.tp, S.ky).giai.slice(1));
    const phu3 = [...su, S].filter((y) => y.cach?.dong?.length || y.cach?.giai?.length).map((y) => ({ ten: `Cách tìm ${y.ky}`, giai: y.cach.giai || [], dong: y.cach.dong || [] }));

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
      b4 = { giai: [`${hoaDau(X.goi)} thêm vào ứng với điểm X (${c.vietTp(X.tp)}). Hệ ${S.ky} gồm ${kyDau} và X nên ${S.ky} nằm giữa ${kyDau} và X. Đòn bẩy trên đoạn ${kyDau}X, đo theo % ${tenK}:`],
        dong: [`m_{X} = m_{${kyDau}} × {${kyDau}${S.ky}|${S.ky}X} = ${so.gon(m)} × {${kc(so, uS, u0)}|${kc(so, uX, uS)}} = ${so.viet(S.d)} ${dv}`,
          `m_{${S.ky}} = m_{${kyDau}} + m_{X} = ${so.gon(m)} + ${so.viet(S.d)} = ${so.viet(S.m)} ${dv}`] };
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
    if (de.ketThem) ket.push(...de.ketThem(x, S, { sau, luong }));

    // Kiểm tra chéo: ẩn là lượng dòng thêm/bớt và lượng từng pha ở chỗ dừng.
    const pha = x.kq?.pha || [];
    const kyDong = tac === 'them-muoi' ? 'X' : 'W';
    const tenDong = tac === 'bay-hoi' ? 'lượng nước bay hơi' : tac === 'them-nuoc' ? 'lượng nước thêm vào' : `lượng ${X.goi} thêm vào`;
    const cheo = pha.length ? kiemCheo(c, {
      an: [{ ky: kyDong, ten: tenDong, donBay: S.d }, ...pha.map((p) => ({ ky: p.ky, ten: `lượng ${goiPha(c, p)}`, donBay: p.m }))],
      dong: [{ m, tp: M0, vao: true }, { ky: kyDong, tp: X.tp, vao: them }, ...pha.map((p) => ({ ky: p.ky, tp: p.tp, vao: false }))],
      them: dung === 'phan-tram' && pha.length > 1 ? [{
        ten: 'điều kiện dừng',
        chu: `Điều kiện dừng (cả hệ có ${so.gon(dk.x)} % ${ht.tenK(dk.k)}): ${pha.map((p) => `${p.ky} × ${so.gon(p.tp[dk.k])} %`).join(' + ')} = ${so.gon(dk.x)} % × (${pha.map((p) => p.ky).join(' + ')})`,
        he: pha.map((p) => [p.ky, p.tp[dk.k].tru(dk.x).chia(100)]), vp: KHONG }] : [],
    }) : null;

    const hang = [{ ky: kyDau, tp: M0, m, d: KHONG, x: xDau, ke: 'Ban đầu' }, ...su.map((y) => ({ ...y, ke: hoaDau(y.ke) })),
      { ...S, x, ke: S.kho ? 'Cạn khô' : i >= 0 ? `${hoaDau(S.ke)}. Điểm dừng` : 'Điểm dừng' }];
    return {
      de: deBai, ketQua,
      buoc: namBuoc(b1, b2, { giai: giai3, dong: [], phu: phu3 }, gop(b4, b4b), { giai: ket.filter(Boolean) }),
      kiemCheo: cheo,
      dienBien: { cot: ['Điểm', ...ht.cot, `Cả hệ, ${dv}`, `${daThem}, ${dv}`, 'Các pha', 'Diễn biến'],
        hang: hang.map((y) => [y.ky, ...ht.oTp(y.tp), so.viet(y.m), so.viet(y.d), y.x?.kq?.pha ? `${ht.TT[y.x.th.loai]}: ${ht.luong(y.x)}` : '', y.ke]) },
      hinh: { diem: [ht.ve(kyDau, M0, 'dau'), ...su.map((y) => ht.ve(y.ky, y.tp, 'su-kien')), ht.ve(S.ky, S.tp, 'cuoi'), ...(tac === 'them-muoi' ? [ht.ve('X', X.tp, 'phu')] : [])],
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
