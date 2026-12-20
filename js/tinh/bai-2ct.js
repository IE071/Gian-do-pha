// Dạng bài hệ 2 cấu tử giữ nhiệt độ (đi theo đường nằm ngang): trạng thái điểm hệ, bay hơi, thêm nước, thêm muối, trộn.
// Phần giải chung nằm ở bai-giu-nhiet.js; ở đây là bộ hàm ht2 riêng cho hệ 2 cấu tử và phần dùng chung cho mọi dạng 2 cấu tử:
// đọc độ tan, kể chuyện đổi pha, đòn bẩy ở một điểm.
// Kết quả: { de, ketQua, buoc (5 bước), kiemCheo, dienBien, hinh: { diem, mui }, donBay } hoặc { de?, khongDuoc: [lý do] }.
import { PhanSo } from './phan-so.js';
import { giaiDonBay } from './don-bay.js';
import { phaDonBay2 } from './pha-don-bay.js';
import { hienCongThuc } from './cong-thuc.js';
import { vietNguyen } from './lam-tron.js';
import { KHOA_NUOC } from './vung.js';
import { baoHoaKe, phaTai, tanTai } from './vung-2ct.js';
import { diTheo } from './duong-2ct.js';
import { dsPha2, loaiBaPha, tenBaPha, trangThai2, TT } from './mo-ta-2ct.js';
import { coLong, coMuoiRan, hoaDau, KY_CUOI, kyM, ranCuaTh, sai, taoSo } from './bai-chung.js';
import { tenDayDu } from './nam-buoc.js';
import { giuNhiet, moTaDiem, tronPhan } from './bai-giu-nhiet.js';

export { coLong, coMuoiRan, kyM, ranCuaTh, sai };
const KHONG = PhanSo.KHONG;
export const tpA = (x) => ({ A: x, B: KHONG, W: PhanSo.TRAM.tru(x) });

/** Bối cảnh giải: hệ đã dựng (lop), tên chất, cách làm tròn, đơn vị khối lượng. */
export function boi2(lop, chat, tuy = {}) {
  const so = taoSo(tuy.n ?? 2, tuy.cach || 'hien');
  const muoi = chat.A.ten;
  return { lop, gd: lop.gd, ran: lop.ran, so, dv: tuy.dv || 'g', muoi, mauNuoc: chat.W.mau,
    chatDB: [{ k: 'A', ten: muoi }, { k: 'W', ten: 'H₂O' }],
    goi: (k) => tenDayDu(lop, k), vietTp: (tp, gon = false) => `${(gon ? so.gon : so.viet)(tp.A)} % ${muoi}` };
}

/** Nhiệt độ đề cho viết gọn, nhiệt độ tính ra viết đủ số chữ số đã chọn. */
export const vietT = (c, t, tinh = false) => `${tinh ? c.so.viet(t) : c.so.gon(t)} °C`;

// ---- Kiểm tra đề
export const kiemLuong = (m, ten = 'Khối lượng cả hệ') => (m.soVoi(0) > 0 ? null : `${ten} phải lớn hơn 0.`);
export const kiemPhan = (c, a, ten = `% ${c.muoi} của cả hệ`) => (a.soVoi(0) < 0 || a.soVoi(100) > 0 ? `${ten} phải từ 0 đến 100.` : null);
export function ngoaiKhoang(c, t, ten = 'Nhiệt độ') {
  const { day, dinh } = c.gd.khoang;
  if (t.so() >= day - 1e-9 && t.so() <= dinh + 1e-9) return null;
  return `${ten} ${vietT(c, t)} nằm ngoài khoảng có số liệu (${vietNguyen(day)} đến ${vietNguyen(dinh)} °C). App không đoán số liệu nên không giải được.`;
}
export const khongCoSo = (c, a, t, ky) => `${ky} (${c.so.gon(a)} % ${c.muoi}, ${vietT(c, t)}) rơi vào phần bảng chưa có số liệu, nên không biết hệ có những pha nào.`;
const hetSoLieu = (c, u) => `Đi tới ${c.so.viet(u)} % ${c.muoi} thì ra khỏi phần có số liệu, app không đoán tiếp được.`;
const dungBaPha = (c, bp, t) => `${vietT(c, t)} đúng bằng nhiệt độ ${loaiBaPha(bp).replace('điểm ', '')} ${tenBaPha(c.gd, bp)}. Ở đúng nhiệt độ này ba pha cùng có mặt và lượng của chúng còn tùy đã chuyển pha tới đâu, nên giữ nhiệt độ mà thêm bớt chất thì không tính được. Hãy chọn nhiệt độ cao hơn hoặc thấp hơn một chút.`;

// ---- Đọc số trên đường bão hòa

/** % muối của dung dịch bão hòa ở nhiệt độ t, đọc từ tanTai: { x, giai, dong }. Nằm giữa hai dòng thì nội suy thẳng và ghi rõ. */
export function noiSuyNgang(c, tan, t, ky) {
  const { so, lop, muoi } = c;
  if (tan.p === tan.q) return { x: so.lam(tan.a), giai: [`${hoaDau(ky)} lấy thẳng từ ${lop.tenDong(tan.p)} của số liệu.`], dong: [] };
  const [x1, x2] = [so.lam(tan.p.tp.A), so.lam(tan.q.tp.A)];
  const x = so.lam(x1.cong(x2.tru(x1).nhan(t.tru(tan.p.t)).chia(tan.q.t.tru(tan.p.t))));
  return { x, giai: [`${hoaDau(ky)} nằm giữa hai dòng số liệu (${lop.tenDong(tan.p)} và ${lop.tenDong(tan.q)}) nên app nội suy thẳng, không phải số có sẵn.`],
    dong: [`%${muoi} của ${ky} = ${so.viet(x1)} + (${so.hieu(x2, x1)}) × {${so.hieu(t, tan.p.t, so.gon)}|${so.hieu(tan.q.t, tan.p.t, so.gon)}} = ${so.viet(x)}`] };
}

/** Nhiệt độ mà đường bão hòa giữa hai dòng p, q có x % muối: { t, giai, dong }. */
export function noiSuyDoc(c, p, q, x, ky) {
  const { so, lop } = c;
  const [x1, x2] = [so.lam(p.tp.A), so.lam(q.tp.A)];
  if (p === q || x2.tru(x1).laKhong()) return { t: p.t, giai: [`${ky} ứng với ${lop.tenDong(p)} của số liệu.`], dong: [] };
  const t = so.lam(p.t.cong(q.t.tru(p.t).nhan(x.tru(x1)).chia(x2.tru(x1))));
  return { t, giai: [`Dung dịch ${so.viet(x)} % nằm giữa hai dòng số liệu (${lop.tenDong(p)} và ${lop.tenDong(q)}) nên app nội suy thẳng để tìm nhiệt độ, không phải số có sẵn.`],
    dong: [`t của ${ky} = ${so.gon(p.t)} + (${so.hieu(q.t, p.t, so.gon)}) × {${so.hieu(x, x1)}|${so.hieu(x2, x1)}} = ${so.viet(t)} °C`] };
}

// ---- Kể chuyện đổi pha

/** Chuyện xảy ra khi đi từ trường hợp a sang trường hợp b (hai kết quả phaTai liền nhau), viết thường ở đầu để ghép vào câu. */
export function keDoi(c, a, b) {
  const [ra, rb] = [ranCuaTh(a), ranCuaTh(b)];
  const [la, lb] = [coLong(a), coLong(b)];
  const cau = [];
  if (la && !lb) cau.push('hết dung dịch');
  if (!la && lb) cau.push('bắt đầu có dung dịch');
  for (const k of ra.filter((x) => !rb.includes(x))) cau.push(lb ? `${c.goi(k)} tan hết` : `hết ${c.goi(k)}`);
  for (const k of rb.filter((x) => !ra.includes(x))) cau.push(k === KHOA_NUOC ? 'nước đá bắt đầu tách ra' : la && lb ? `bắt đầu kết tinh ${c.goi(k)}` : `bắt đầu có ${c.goi(k)}`);
  if (!cau.length && ra.length === 1) cau.push(`đi qua đúng thành phần ${c.goi(ra[0])}`);
  return cau.join(', ');
}

/** Chuyện xảy ra ở nhiệt độ ba pha bp khi đi từ trường hợp tu sang den; chieu âm là làm lạnh, dương là đun nóng. Viết thường ở đầu, không có dấu chấm. */
export function keBaPha(c, bp, tu, den, chieu) {
  const e = tenBaPha(c.gd, bp);
  const mat = [...(coLong(tu) && !coLong(den) ? [`dung dịch ${e}`] : []), ...ranCuaTh(tu).filter((k) => !ranCuaTh(den).includes(k)).map(c.goi)];
  const het = mat.length ? `, nhiệt độ đứng yên cho tới khi hết ${mat.join(' và ')}` : '';
  const [i, j] = bp.pha.map(c.goi);
  if (bp.loai === 'eutecti') return chieu < 0 ? `dung dịch ${e} đông đặc thành ${i} và ${j}${het}` : `${i} và ${j} cùng nóng chảy thành dung dịch ${e}${het}`;
  return chieu < 0 ? `dung dịch ${e} phản ứng với ${c.goi(bp.xa)} tạo thành ${c.goi(bp.giua)}${het}`
    : `${c.goi(bp.giua)} phân hủy thành ${c.goi(bp.xa)} và dung dịch ${e}${het}`;
}

// ---- Lượng từng pha

/** Đòn bẩy cho trường hợp th tại (a, t) khi cả hệ nặng m: kq theo cách làm tròn đã chọn, dung là bản số đầy đủ để vẽ. */
export function donBay2(c, th, a, t, m, ten = '') {
  const de = { M: tpA(a), chat: c.chatDB, pha: phaDonBay2(c.lop, th, t, c.mauNuoc), tong: m, dv: c.dv, n: c.so.n };
  const kq = giaiDonBay({ ...de, cach: c.so.cach });
  const dung = c.so.cach === 'hien' ? kq : giaiDonBay({ ...de, cach: 'hien' });
  return { ten, th, a, t, kq, dung: dung.loi ? null : dung };
}

/** "dung dịch E 616,36 g + Na₂SO₄·10H₂O rắn 383,64 g"; chưa tính được lượng thì chỉ có tên. */
export function keLuong(c, th, kq) {
  const ten = dsPha2(c.lop, th);
  if (!kq || kq.loi) return ten.join(' + ');
  return kq.pha.map((p, i) => `${ten[i]} ${c.so.viet(p.m)} ${c.dv}`).join(' + ');
}
/** "Đã kết tinh: dung dịch + KNO₃ rắn"; thuong: viết thường chữ đầu (chỉ chữ, không đụng công thức). */
export const moTaTh = (c, th, thuong = false) => `${thuong ? TT[th.loai].toLowerCase() : TT[th.loai]}: ${dsPha2(c.lop, th).join(' + ')}`;

/** Ở nhiệt độ ba pha: làm lạnh thì "vừa chạm" là lúc trước khi chuyển pha, đun nóng thì ngược lại. chieu 0 là giữ nhiệt độ. */
export function tenTruong(c, th, chieu = 0) {
  if (!th.luc) return '';
  const t = vietT(c, th.bp.t);
  return (th.luc === 'truoc') === (chieu <= 0) ? `${chieu > 0 ? 'Đun nóng' : 'Làm lạnh'} vừa chạm ${t}` : `Đã chuyển pha xong ở ${t}`;
}
export const theoChieu = (ds, chieu) => (chieu > 0 ? [...ds].reverse() : ds);

/** Đòn bẩy ở một điểm, mỗi trường hợp một mục (hai mục khi đúng nhiệt độ ba pha). */
export const donBayCuoi = (c, ds, a, t, m, chieu = 0) => theoChieu(ds, chieu).map((th) => donBay2(c, th, a, t, m, tenTruong(c, th, chieu)));

// ---- Điểm hệ nằm ở đâu (bước 1)

/** Đường nước đá ở nhiệt độ t: dung dịch ít muối hơn mức này thì nước đá tách ra. null nếu ở t không có. */
function duongDa(c, t) {
  const da = c.gd.chat.find((ch) => ch.khoa === KHOA_NUOC);
  for (const ben of da ? [da.trai, da.phai] : []) {
    const tan = ben.length > 1 && tanTai(ben, t);
    if (tan) return tan;
  }
  return null;
}

/** Điểm (a, t) nằm ở vùng nào và vì sao, viết cho bước 1: { giai, dong, phu }. */
export function viTri2(c, a, t, ky = 'M₀') {
  const { so, muoi, gd, lop } = c;
  const T = vietT(c, t);
  const ds = phaTai(gd, a, t);
  const giai = [`${ky} có ${so.gon(a)} % ${muoi}, ở ${T}.`];
  const phu = [];
  const doc = (ns, ten) => ns?.dong.length && phu.push({ ten, giai: ns.giai, dong: ns.dong });
  if (!ds.length) return { giai: [...giai, khongCoSo(c, a, t, ky)], dong: [], phu };
  if (ds.length > 1) {
    giai.push(`${T} đúng bằng nhiệt độ ${loaiBaPha(ds[0].bp).replace('điểm ', '')} ${tenBaPha(gd, ds[0].bp)}: ${ky} nằm trên đường ba pha nên có hai trường hợp, lúc vừa chạm (chưa chuyển pha) và lúc đã chuyển pha xong.`);
    return { giai, dong: [], phu };
  }
  const [th] = ds;
  if (th.loai === 'L') {
    const ke = baoHoaKe(gd, a, t);
    const ns = ke && noiSuyNgang(c, ke.tan, t, `dung dịch bão hòa ở ${T}`);
    const tanDa = duongDa(c, t);
    const nd = tanDa && noiSuyNgang(c, tanDa, t, `dung dịch bắt đầu đông đá ở ${T}`);
    if (ns) giai.push(`Ở ${T}, dung dịch bão hòa ${c.goi(ke.khoa)} chứa ${so.viet(ns.x)} % ${muoi}. ${ky} có ${so.gon(a)} % < ${so.viet(ns.x)} % nên chưa bão hòa.`);
    if (nd && a.soVoi(0) > 0) giai.push(`Ở ${T}, dung dịch có ít hơn ${so.viet(nd.x)} % ${muoi} thì nước đá tách ra; ${ky} có ${so.gon(a)} % > ${so.viet(nd.x)} % nên chưa có nước đá.`);
    giai.push(a.laKhong() ? 'Đây là nước nguyên chất ở thể lỏng.' : `Vậy ${ky} nằm trong vùng dung dịch chưa bão hòa (L): hệ chỉ có một pha là dung dịch.`);
    doc(ns, `Cách đọc % bão hòa ở ${T}`);
    doc(nd, `Cách đọc % bắt đầu đông đá ở ${T}`);
  } else if (th.loai === 'bao-hoa') {
    giai.push(`${ky} nằm đúng trên ${th.ke.map((k) => (k === KHOA_NUOC ? 'đường nước đá' : `đường bão hòa ${c.goi(k)}`)).join(' và ')}: dung dịch vừa bão hòa, chưa có tinh thể.`);
  } else if (th.loai === 'L1') {
    const L = th.pha.find((p) => p.loai === 'L');
    const R = th.pha.find((p) => p.loai === 'R');
    const ns = L.tan ? noiSuyNgang(c, L.tan, t, `dung dịch ở ${T}`) : { x: L.tp.A, giai: [], dong: [] };
    const hon = a.soVoi(ns.x) > 0 ? `> ${so.viet(ns.x)} % (nhiều muối hơn mức đó)` : `< ${so.viet(ns.x)} % (ít muối hơn, nhiều nước hơn)`;
    if (R.khoa === KHOA_NUOC) {
      giai.push(`Ở ${T}, dung dịch nằm cân bằng với nước đá chứa ${so.viet(ns.x)} % ${muoi}. ${ky} có ${so.gon(a)} % ${hon} nên nằm trong vùng nước đá + dung dịch: hệ gồm nước đá và dung dịch ${so.viet(ns.x)} %.`);
    } else {
      giai.push(`Ở ${T}, dung dịch bão hòa ${c.goi(R.khoa)} chứa ${so.viet(ns.x)} % ${muoi}. ${ky} có ${so.gon(a)} % ${hon}, nằm giữa đường bão hòa và vạch thẳng đứng của ${c.goi(R.khoa)} ở ${so.viet(R.tp.A)} %, nên thuộc vùng kết tinh ${c.goi(R.khoa)}: hệ gồm dung dịch bão hòa (${so.viet(ns.x)} %) và tinh thể ${c.goi(R.khoa)}.`);
    }
    doc(ns, `Cách đọc thành phần dung dịch ở ${T}`);
  } else {
    const tt = trangThai2(lop, a, t, KHONG, so.n);
    giai.push(`${ky} nằm trong vùng ${tt.trangThai.toLowerCase()}: ${dsPha2(lop, th).join(' + ')}.`, ...tt.yNghia);
  }
  return { giai, dong: [], phu };
}

// ---- Đi ngang

/** Tên đường mà đường ngang cắt, viết bằng lời. */
function tenCat(c, ng) {
  if (!ng) return 'biên vùng';
  if (ng.loai === 'bao-hoa') return ng.khoa === KHOA_NUOC ? 'đường nước đá (dung dịch bắt đầu đông đá)' : `đường bão hòa ${c.goi(ng.khoa)}`;
  if (ng.loai === 'vach') return `vạch thẳng đứng của ${c.goi(ng.khoa)}, ở ${c.so.viet(c.ran.get(ng.khoa).tp.A)} % ${c.muoi}`;
  return `đường ba pha ${tenBaPha(c.gd, ng.bp)}`;
}

/** Các chỗ đổi pha khi đi ngang ở nhiệt độ t từ a0 tới a1 (không kể hai đầu), đánh ký hiệu M₁, M₂, ... từ batDau. */
export function suKienNgang(c, a0, a1, t, batDau = 1) {
  const di = diTheo(c.gd, { truc: 'a', co: t, tu: a0, den: a1 });
  const su = [];
  let hetSo = null;
  for (const d of di.doi) {
    if (!d.sau.ds.length) {
      hetSo = c.so.lam(d.u);
      break;
    }
    const ky = kyM(batDau + su.length);
    const ns = d.nguon?.loai === 'bao-hoa' && d.nguon.tan ? noiSuyNgang(c, d.nguon.tan, t, ky) : null;
    su.push({ ky, u: ns ? ns.x : c.so.lam(d.u), ns, ds: d.ds, truoc: d.truoc.ds[0], sau: d.sau.ds[0], ke: keDoi(c, d.truoc.ds[0], d.sau.ds[0]), cat: tenCat(c, d.nguon) });
  }
  return { su, hetSo };
}

/** Bộ hàm riêng của hệ 2 cấu tử ở nhiệt độ t, cho bai-giu-nhiet.js. */
export function ht2(c, t) {
  const { so, gd, muoi } = c;
  const T = vietT(c, t);
  const chiRan = (th) => {
    const pha = th.pha.filter((p) => p.loai === 'R');
    return { ...th, loai: pha.length === 1 ? 'R' : 'RR', pha };
  };
  return {
    c, T, hai: true, TT,
    kiem(m, M, ky, { baPha = false, nhiet = true, thanhPhan = true } = {}) {
      const phan = ky.startsWith('Phần');
      const loi = [m && kiemLuong(m, phan ? `Lượng ${ky.toLowerCase()}` : 'Khối lượng cả hệ'), thanhPhan && kiemPhan(c, M.A, `% ${muoi} của ${phan ? ky.toLowerCase() : 'cả hệ'}`),
        nhiet && ngoaiKhoang(c, t)].filter(Boolean);
      if (loi.length) return loi;
      const bp = !baPha && nhiet && gd.baPha.find((b) => b.t.soVoi(t) === 0);
      return bp ? [dungBaPha(c, bp, t)] : null;
    },
    pha: (M) => phaTai(gd, M.A, t),
    phaVung: (th, M) => phaTai(gd, M.A, t)[0],
    chiRan,
    canKho: (thTruoc, Q) => phaTai(gd, Q.A, t)[0] || chiRan(thTruoc),
    suKien(P0, Q, batDau = 1) {
      const { su, hetSo } = suKienNgang(c, P0.A, Q.A, t, batDau);
      return { su: su.map((x) => ({ ky: x.ky, tp: tpA(x.u), truoc: x.truoc, sau: x.sau, th: x.ds[0], ke: x.ke, cat: x.cat, cach: x.ns })), hetSo: hetSo && tpA(hetSo) };
    },
    donBay: (th, M, m, ten) => donBay2(c, th, M.A, t, m, ten),
    caTruong: (ds, M, m) => donBayCuoi(c, ds, M.A, t, m),
    haiTruong: (ds) => `${T} đúng bằng nhiệt độ ${tenBaPha(gd, ds[0].bp)}: lúc vừa chạm và lúc đã chuyển pha xong có các pha khác nhau, nên lượng từng pha tính riêng cho từng trường hợp.`,
    viTri: (M, ky) => viTri2(c, M.A, t, ky),
    duong(tac, X) {
      if (tac === 'bay-hoi') {
        return { Q: tpA(PhanSo.TRAM), giai: [`Bay hơi nước ở ${T} không đổi: ${muoi} không bay hơi nên lượng ${muoi} giữ nguyên, chỉ có nước giảm, nên % ${muoi} của cả hệ tăng dần.`,
          `Trên giản đồ, điểm hệ đi theo đường nằm ngang ${T}, từ M₀ sang phải (ra xa trục nước, về phía 100 % ${muoi}).`], dong: [] };
      }
      if (tac === 'them-nuoc') {
        return { Q: tpA(KHONG), giai: [`Thêm nước ở ${T}: lượng ${muoi} giữ nguyên, nước tăng nên % ${muoi} của cả hệ giảm dần.`,
          `Trên giản đồ, điểm hệ đi theo đường nằm ngang ${T}, từ M₀ sang trái (về phía trục nước, 0 % ${muoi}).`], dong: [] };
      }
      return { Q: X.tp, giai: [`Thêm ${X.goi} (chứa ${so.viet(X.tp.A)} % ${muoi}${X.tp.A.soVoi(100) < 0 ? ', tính từ công thức' : ''}) ở ${T}: cả hệ là hỗn hợp của hệ cũ và ${X.goi}.`,
        `Trên giản đồ, điểm hệ đi theo đường nằm ngang ${T}, từ M₀ về phía điểm X của ${X.goi} (${so.viet(X.tp.A)} %).`], dong: [] };
    },
    cuoiDuong: `điểm hệ tới 100 % ${muoi}`,
    dau: (M) => `${T}; ${so.gon(M.A)} % ${muoi}`,
    tpChu: (M, gon = false) => `${(gon ? so.gon : so.viet)(M.A)} % ${muoi}`,
    tenK: (k) => (k === 'W' ? 'H₂O' : muoi),
    moTaTh: (th, thuong = false) => moTaTh(c, th, thuong),
    luong: (x) => keLuong(c, x.th, x.kq),
    baoHoaMuoi: (th) => (th.ke || []).filter((k) => k !== KHOA_NUOC).map(c.goi).join(' và '),
    loiDongDac: (th0) => [`Ở ${T} hệ đã đông đặc hết, thấp hơn nhiệt độ ${tenBaPha(gd, th0.bp)}: ở nhiệt độ này không có dung dịch nào, thêm nước chỉ thành thêm nước đá.`,
      `Muốn hòa tan phải đun nóng lên trên ${vietT(c, th0.bp.t)}.`],
    khongBaoHoa: (X) => [`${hoaDau(X.goi)} có ${so.viet(X.tp.A)} % ${muoi}, chưa đặc bằng dung dịch bão hòa ở ${T}.`,
      `Thêm bao nhiêu thì điểm hệ cũng chỉ tiến dần về phía điểm ${X.goi} mà không chạm đường bão hòa: ${X.goi} tan hết vào dung dịch.`],
    khongCoSo: (M, ky) => khongCoSo(c, M.A, t, ky),
    hetSoLieu: (M) => hetSoLieu(c, M.A),
    nuoc: { ky: 'N', tp: tpA(KHONG), goi: 'nước', noi: `0 % ${muoi}, nằm trên trục nước` },
    baoToan: `Cách này cũng chính là bảo toàn ${muoi}: ${muoi} không bay hơi, không thêm vào, nên lượng ${muoi} trước và sau bằng nhau.`,
    cot: [`% ${muoi} cả hệ`],
    oTp: (M) => [so.viet(M.A)],
    ve: (ky, M, vai) => ({ ky, a: M.A, t, vai }),
  };
}

/** Các chất rắn chứa muối có thể đem thêm vào hoặc đem kết tinh lại: các pha rắn trong bảng, thêm muối khan nếu bảng chưa có. */
export function chatRan2(lop) {
  const ds = [...lop.ran].filter(([k]) => k !== KHOA_NUOC).map(([khoa, r]) => ({ khoa, ten: hienCongThuc(r.congThuc), goi: tenDayDu(lop, khoa), x: r.tp.A }));
  if (!ds.some((d) => d.x.soVoi(100) === 0)) ds.push({ khoa: 'khan', ten: `${hienCongThuc(lop.muoi)} khan`, goi: `${hienCongThuc(lop.muoi)} khan`, x: PhanSo.TRAM });
  return ds.sort((p, q) => q.x.soVoi(p.x));
}

// ---- Các dạng bài (ô nhập: m, a, t, x, ran, m1..m3, a1..a3; tim: đại lượng cần tìm)

const giu = (c, de, rieng) => giuNhiet(ht2(c, de.t), { m: de.m, M0: tpA(de.a), tim: de.tim, ...rieng });
export const trangThaiDiem2 = (c, de) => moTaDiem(ht2(c, de.t), { m: de.m, M0: tpA(de.a) });
/** Bay hơi tới khi vừa bão hòa; đề có thể đặt tên chỗ dừng (tenDe) và cho % của nó (aDe) để app so với bảng. */
export const bayHoiBaoHoa = (c, de) => giu(c, de, { tac: 'bay-hoi', dung: 'bao-hoa',
  diemDe: de.tenDe || de.aDe != null ? { ky: de.tenDe || 'P', tp: de.aDe != null ? tpA(de.aDe) : null } : null });
/** Bay hơi tới điểm đề cho (cùng nhiệt độ, chỉ cần % muối). */
const dkDung = (de) => ({ ky: de.tenP || KY_CUOI, cach: 'so', so: { A: de.aP } });
export const bayHoiDiem = (c, de) => (de.cachDung === 'duong' ? giu(c, de, { tac: 'bay-hoi', dung: 'bao-hoa' })
  : giu(c, de, { tac: 'bay-hoi', dung: 'diem', dk: dkDung(de) }));
export const bayHoiDen = (c, de) => giu(c, de, { tac: 'bay-hoi', dung: 'phan-tram', dk: { k: 'A', x: de.x } });
export const bayHoiCan = (c, de) => giu(c, de, { tac: 'bay-hoi', dung: 'can' });
export const phaLoangTanHet = (c, de) => giu(c, de, { tac: 'them-nuoc', dung: 'tan-het' });
export const phaLoangDen = (c, de) => (de.cachDung === 'duong' ? giu(c, de, { tac: 'them-nuoc', dung: 'tan-het' })
  : giu(c, de, { tac: 'them-nuoc', dung: 'phan-tram', dk: { k: 'A', x: de.x } }));

/** Thêm một chất rắn chứa muối vào dung dịch tới khi vừa bão hòa. */
export function themMuoi(c, de) {
  const X = chatRan2(c.lop).find((d) => d.khoa === de.ran);
  if (!X) return sai('Chưa chọn chất rắn đem thêm vào.');
  if (X.x.soVoi(de.a) <= 0) return sai(`${X.ten} chỉ có ${c.so.viet(X.x)} % ${c.muoi}, không đặc hơn hệ đang có (${c.so.gon(de.a)} %), thêm vào chỉ làm hệ loãng đi.`);
  const rieng = { tac: 'them-muoi', X: { tp: tpA(X.x), goi: X.goi, khoa: X.khoa } };
  return giu(c, de, de.cachDung === 'so' ? { ...rieng, dung: 'diem', dk: dkDung(de) } : { ...rieng, dung: 'bao-hoa' });
}

/** Thêm một chất rắn để thu nhiều nhất một chất rắn (vd thêm muối khan để thu nhiều muối ngậm nước nhất). */
export function themMuoiNhieu(c, de) {
  const X = chatRan2(c.lop).find((d) => d.khoa === de.ran);
  if (!X) return sai('Chưa chọn chất rắn đem thêm vào.');
  if (!c.ran.has(de.ranThu)) return sai('Chưa chọn chất rắn cần thu.');
  if (X.x.soVoi(de.a) <= 0) return sai(`${X.ten} chỉ có ${c.so.viet(X.x)} % ${c.muoi}, không đặc hơn hệ đang có (${c.so.gon(de.a)} %), thêm vào chỉ làm hệ loãng đi.`);
  return giu(c, de, { tac: 'them-muoi', X: { tp: tpA(X.x), goi: X.goi, khoa: X.khoa }, dung: 'nhieu-nhat', dk: { thu: de.ranThu } });
}

/** Trộn hai hoặc ba phần (dung dịch hoặc hỗn hợp), đề cho nhiệt độ sau khi trộn. */
export function tron2(c, de) {
  const ba = de.m3 != null || de.a3 != null;
  if (ba && (de.m3 == null || de.a3 == null)) return sai('Phần 3 phải nhập đủ lượng và %, hoặc để trống cả hai ô.');
  const phan = [[de.m1, de.a1], [de.m2, de.a2], ...(ba ? [[de.m3, de.a3]] : [])].map(([m, a]) => ({ m, tp: tpA(a) }));
  return tronPhan(ht2(c, de.t), phan);
}
