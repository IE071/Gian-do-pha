// Dạng bài hệ 2 cấu tử đi theo đường nằm ngang (giữ nhiệt độ): bay hơi, pha loãng, thêm muối, trộn hai dung dịch.
// Ở đây cũng có phần dùng chung cho mọi dạng 2 cấu tử: đọc độ tan, kể chuyện đổi pha, đòn bẩy ở điểm cuối.
// Kết quả: { ketQua: [câu trả lời], buoc: [{ ten, giai, dong, bang? }], dienBien: { cot, hang }, hinh: { diem, mui }, donBay: [...], cuoi }.
// Bài không làm được thì trả { khongDuoc: [lý do] }, không ép ra số.
import { PhanSo } from './phan-so.js';
import { giaiDonBay } from './don-bay.js';
import { phaDonBay2 } from './pha-don-bay.js';
import { hienCongThuc } from './cong-thuc.js';
import { vietNguyen } from './lam-tron.js';
import { KHOA_NUOC } from './vung.js';
import { phaTai } from './vung-2ct.js';
import { diTheo } from './duong-2ct.js';
import { dsPha2, loaiBaPha, tenBaPha, tenPha2, TT } from './mo-ta-2ct.js';
import { chiSo, hoaDau, taoSo } from './bai-chung.js';

const KHONG = PhanSo.KHONG;
export const tpA = (x) => ({ A: x, B: KHONG, W: PhanSo.TRAM.tru(x) });
export const sai = (...ly) => ({ khongDuoc: ly.filter(Boolean) });
export const ranCuaTh = (th) => th.pha.filter((p) => p.loai === 'R').map((p) => p.khoa);
export const coLong = (th) => th.pha.some((p) => p.loai === 'L');
export const coMuoiRan = (th) => ranCuaTh(th).some((k) => k !== KHOA_NUOC);
export const kyM = (i) => `M${chiSo(i)}`;

/** Bối cảnh giải: hệ đã dựng (lop), tên chất, cách làm tròn, đơn vị khối lượng. */
export function boi2(lop, chat, tuy = {}) {
  return { lop, gd: lop.gd, so: taoSo(tuy.n ?? 2, tuy.cach || 'hien'), dv: tuy.dv || 'g', muoi: chat.A.ten, mauNuoc: chat.W.mau,
    chatDB: [{ k: 'A', ten: chat.A.ten }, { k: 'W', ten: 'H₂O' }] };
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

/** Kiểm tra điểm đầu của bài đi ngang: số hợp lệ, có số liệu, không đúng nhiệt độ ba pha. */
function kiemDau(c, { m, a, t }) {
  const loi = [kiemLuong(m), kiemPhan(c, a), ngoaiKhoang(c, t)].filter(Boolean);
  if (loi.length) return sai(...loi);
  const bp = c.gd.baPha.find((b) => b.t.soVoi(t) === 0);
  if (bp) {
    return sai(`${vietT(c, t)} đúng bằng nhiệt độ ${loaiBaPha(bp).replace('điểm ', '')} ${tenBaPha(c.gd, bp)}. Ở đúng nhiệt độ này ba pha cùng có mặt và lượng của chúng còn tùy đã chuyển pha tới đâu, nên giữ nhiệt độ mà thêm bớt chất thì không tính được. Hãy chọn nhiệt độ cao hơn hoặc thấp hơn một chút.`);
  }
  return phaTai(c.gd, a, t).length ? null : sai(khongCoSo(c, a, t, 'Điểm ban đầu M₀'));
}

// ---- Đọc số trên đường bão hòa

/** % muối của dung dịch bão hòa ở nhiệt độ t, đọc từ tanTai: { x, giai, dong }. Nằm giữa hai dòng thì nội suy thẳng và ghi rõ. */
export function noiSuyNgang(c, tan, t, ky) {
  const { so, lop, muoi } = c;
  if (tan.p === tan.q) return { x: so.lam(tan.a), giai: [`${ky} lấy thẳng từ ${lop.tenDong(tan.p)} của số liệu.`], dong: [] };
  const [x1, x2] = [so.lam(tan.p.tp.A), so.lam(tan.q.tp.A)];
  const x = so.lam(x1.cong(x2.tru(x1).nhan(t.tru(tan.p.t)).chia(tan.q.t.tru(tan.p.t))));
  return { x, giai: [`${ky} nằm giữa hai dòng số liệu (${lop.tenDong(tan.p)} và ${lop.tenDong(tan.q)}) nên app nội suy thẳng, không phải số có sẵn.`],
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
export function keDoi(lop, a, b) {
  const [ra, rb] = [ranCuaTh(a), ranCuaTh(b)];
  const [la, lb] = [coLong(a), coLong(b)];
  const ten = (k) => tenPha2(lop, k);
  const cau = [];
  if (la && !lb) cau.push('hết dung dịch');
  if (!la && lb) cau.push('bắt đầu có dung dịch');
  for (const k of ra.filter((x) => !rb.includes(x))) cau.push(lb ? `${ten(k)} tan hết` : `hết ${ten(k)}`);
  for (const k of rb.filter((x) => !ra.includes(x))) cau.push(k === KHOA_NUOC ? 'nước đá bắt đầu tách ra' : la && lb ? `bắt đầu kết tinh ${ten(k)}` : `bắt đầu có ${ten(k)}`);
  if (!cau.length && ra.length === 1) cau.push(`đi qua đúng thành phần ${ten(ra[0])}`);
  return cau.join(', ');
}

/** Chuyện xảy ra ở nhiệt độ ba pha bp khi đi từ trường hợp tu sang den; chieu âm là làm lạnh, dương là đun nóng. Viết thường ở đầu, không có dấu chấm. */
export function keBaPha(c, bp, tu, den, chieu) {
  const e = tenBaPha(c.gd, bp);
  const ten = (k) => tenPha2(c.lop, k);
  const mat = [...(coLong(tu) && !coLong(den) ? [`dung dịch ${e}`] : []), ...ranCuaTh(tu).filter((k) => !ranCuaTh(den).includes(k)).map(ten)];
  const het = mat.length ? `, nhiệt độ đứng yên cho tới khi hết ${mat.join(' và ')}` : '';
  const [i, j] = bp.pha.map(ten);
  if (bp.loai === 'eutecti') return chieu < 0 ? `dung dịch ${e} đông đặc thành ${i} và ${j}${het}` : `${i} và ${j} cùng nóng chảy thành dung dịch ${e}${het}`;
  return chieu < 0 ? `dung dịch ${e} phản ứng với ${ten(bp.xa)} tạo thành ${ten(bp.giua)}${het}`
    : `${ten(bp.giua)} phân hủy thành ${ten(bp.xa)} và dung dịch ${e}${het}`;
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

/** Đòn bẩy ở điểm cuối, mỗi trường hợp một mục (hai mục khi đúng nhiệt độ ba pha). */
export const donBayCuoi = (c, ds, a, t, m, chieu = 0) => theoChieu(ds, chieu).map((th) => donBay2(c, th, a, t, m, tenTruong(c, th, chieu)));
export const keCuoi = (c, cuoi, t) => cuoi.map((x) => `${x.ten || `Ở ${vietT(c, t)}`}: ${TT[x.th.loai].toLowerCase()}, ${keLuong(c, x.th, x.kq)}.`);

/** Bước nói về trạng thái ở điểm cuối, trước phần đòn bẩy. */
export function buocCuoi(c, ky, a, t, cuoi) {
  const mot = cuoi.length === 1;
  return { ten: `Trạng thái ở ${ky}`, dong: [], giai: [
    `${ky} có ${c.so.viet(a)} % ${c.muoi} ở ${vietT(c, t)}: ${mot ? moTaTh(c, cuoi[0].th, true) : 'đúng nhiệt độ ba pha nên có hai trường hợp'}.`,
    cuoi.some((x) => x.kq.pha?.length > 1) ? 'Lượng từng pha tính bằng quy tắc đòn bẩy, xem phần đòn bẩy ở dưới.' : 'Chỉ có một pha nên không cần đòn bẩy.'] };
}

// ---- Đi ngang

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
    su.push({ ky, u: ns ? ns.x : c.so.lam(d.u), ns, ds: d.ds, truoc: d.truoc.ds[0], sau: d.sau.ds[0], ke: keDoi(c.lop, d.truoc.ds[0], d.sau.ds[0]) });
  }
  return { su, hetSo };
}

const hetSoLieu = (c, u) => `Đi tới ${c.so.viet(u)} % ${c.muoi} thì ra khỏi phần có số liệu, app không đoán tiếp được.`;

/** Bảng diễn biến khi đi ngang. luongTai(u): lượng cả hệ khi điểm hệ ở u %; doiTai(u): phần đã thêm hoặc bớt. */
function bangNgang(c, { dau, su, cuoi, luongTai, doiTai, tenDoi }) {
  const { so, dv } = c;
  const hang = [[dau.ky, so.gon(dau.a), so.gon(dau.m), '0', moTaTh(c, dau.th), 'Ban đầu'],
    ...su.map((x) => [x.ky, so.viet(x.u), so.viet(luongTai(x.u)), so.viet(doiTai(x.u)), moTaTh(c, x.ds[0]), hoaDau(x.ke)])];
  if (cuoi) hang.push([cuoi.ky, so.viet(cuoi.a), so.viet(cuoi.m), so.viet(cuoi.doi), cuoi.ds.length > 1 ? 'Hai trường hợp, xem đòn bẩy' : moTaTh(c, cuoi.ds[0]), 'Điểm cuối']);
  return { cot: ['Điểm', `% ${c.muoi} cả hệ`, `Cả hệ, ${dv}`, `${tenDoi}, ${dv}`, 'Trạng thái', 'Diễn biến'], hang };
}

const diemNgang = (dau, su, t, cuoi) => [{ ky: dau.ky, a: dau.a, t, vai: 'dau' },
  ...su.map((x) => ({ ky: x.ky, a: x.u, t, vai: 'su-kien' })), ...(cuoi ? [{ ky: cuoi.ky, a: cuoi.a, t, vai: 'cuoi' }] : [])];

const buocNgang = (c, t, viec) => ({ ten: 'Điểm hệ đi trên đường nào', dong: [], giai: [
  `${viec}: nhiệt độ giữ ở ${vietT(c, t)} nên điểm hệ đi trên đường nằm ngang.`] });

/** Các bước giải thích những chỗ đổi pha dọc đường (có nội suy thì ghi rõ). */
const buocSuKien = (c, su, tenDoi, doiTai) => su.map((x) => ({ ten: `${x.ky}: ${x.ke}`, dong: x.ns?.dong || [],
  giai: [`Ở ${x.ky} cả hệ có ${c.so.viet(x.u)} % ${c.muoi}, lúc đó ${tenDoi} ${c.so.viet(doiTai(x.u))} ${c.dv}.`, ...(x.ns?.giai || [])] }));

/** Bay hơi đẳng nhiệt tới khi vừa bão hòa. */
export function bayHoiBaoHoa(c, { m, a, t }) {
  const loi = kiemDau(c, { m, a, t });
  if (loi) return loi;
  const { so, dv, muoi, lop } = c;
  if (a.laKhong()) return sai(`Hệ chỉ có nước, không có ${muoi}: bay hơi tới đâu cũng không bão hòa.`);
  const [th0] = phaTai(c.gd, a, t);
  if (coMuoiRan(th0)) {
    return sai(`Ở ${vietT(c, t)} hệ đã có ${dsPha2(lop, th0).filter((x) => x.endsWith('rắn')).join(' và ')}, tức là đã quá bão hòa.`,
      'Muốn về đúng lúc vừa bão hòa thì phải thêm nước, xem dạng "Pha loãng tới khi tan hết tinh thể".');
  }
  if (th0.loai === 'bao-hoa' && th0.ke.some((k) => k !== KHOA_NUOC)) return sai(`Dung dịch đã vừa bão hòa ${th0.ke.map((k) => tenPha2(lop, k)).join(' và ')} ở ${vietT(c, t)}, không cần bay hơi.`);
  const { su, hetSo } = suKienNgang(c, a, PhanSo.TRAM, t);
  const i = su.findIndex((x) => coMuoiRan(x.sau));
  if (i < 0) return sai(hetSo ? hetSoLieu(c, hetSo) : `Ở ${vietT(c, t)} đi hết đường ngang mà không chạm đường bão hòa nào có trong bảng.`);
  const di = su.slice(0, i + 1);
  const bh = di[i];
  const khoa = ranCuaTh(bh.sau).find((k) => k !== KHOA_NUOC);
  const luongTai = (u) => so.lam(m.nhan(a).chia(u));
  const doiTai = (u) => so.lam(m.tru(luongTai(u)));
  const [m1, nuoc] = [luongTai(bh.u), doiTai(bh.u)];
  const X = tenPha2(lop, khoa);
  return {
    ketQua: [`Bay hơi ${so.viet(nuoc)} ${dv} nước thì dung dịch vừa bão hòa ${X} (${bh.ky}).`,
      `Lúc đó còn ${so.viet(m1)} ${dv} dung dịch có ${so.viet(bh.u)} % ${muoi}. Bay hơi thêm thì ${X} bắt đầu kết tinh.`],
    buoc: [buocNgang(c, t, `Bay hơi đẳng nhiệt, ${muoi} không bay hơi nên lượng ${muoi} giữ nguyên, chỉ nước giảm`),
      ...buocSuKien(c, di.slice(0, -1), 'đã bay hơi', doiTai),
      { ten: `Điểm vừa bão hòa ${bh.ky}`, giai: [`Đường ngang chạm đường bão hòa ${X} ở ${bh.ky}, có ${so.viet(bh.u)} % ${muoi}.`, ...(bh.ns?.giai || [])], dong: bh.ns?.dong || [] },
      { ten: 'Bảo toàn muối', giai: [`Lượng ${muoi} trước và sau bằng nhau: m_{0} × C_{0} = m_{1} × C_{1}, với C là % ${muoi} của cả hệ.`],
        dong: [`m_{1} = {m_{0} × C_{0}|C_{1}} = {${so.gon(m)} × ${so.gon(a)}|${so.viet(bh.u)}} = ${so.viet(m1)} ${dv}`,
          `Nước bay hơi = m_{0} − m_{1} = ${so.gon(m)} − ${so.viet(m1)} = ${so.viet(nuoc)} ${dv}`] }],
    dienBien: bangNgang(c, { dau: { ky: 'M₀', a, m, th: th0 }, su: di, luongTai, doiTai, tenDoi: 'Nước đã bay hơi' }),
    hinh: { diem: diemNgang({ ky: 'M₀', a }, di, t).map((d, j, ds) => (j === ds.length - 1 ? { ...d, vai: 'cuoi' } : d)), mui: [[0, di.length]] },
    donBay: [], cuoi: { a: bh.u, t },
  };
}

/** Bay hơi (bay = true) hoặc thêm nước tới khi cả hệ có x % muối. */
function doiNuocDen(c, { m, a, t, x }, bay) {
  const loi = kiemDau(c, { m, a, t });
  if (loi) return loi;
  const { so, dv, muoi } = c;
  if (a.laKhong()) return sai(`Hệ chỉ có nước, không có ${muoi} nên % ${muoi} luôn bằng 0.`);
  if (bay ? x.soVoi(a) <= 0 : x.soVoi(a) >= 0) {
    return sai(bay ? `Bay hơi làm % ${muoi} của cả hệ tăng lên, nên % cần đạt phải lớn hơn ${so.gon(a)} %.`
      : `Thêm nước làm % ${muoi} của cả hệ giảm đi, nên % cần đạt phải nhỏ hơn ${so.gon(a)} %.`);
  }
  if (x.soVoi(0) <= 0) return sai(`Thêm bao nhiêu nước thì % ${muoi} cũng chỉ tiến dần về 0 chứ không bằng 0.`);
  if (x.soVoi(100) > 0) return sai('% của cả hệ không thể vượt 100.');
  const dsCuoi = phaTai(c.gd, x, t);
  const { su, hetSo } = suKienNgang(c, a, x, t);
  if (hetSo) return sai(hetSoLieu(c, hetSo));
  if (!dsCuoi.length) return sai(khongCoSo(c, x, t, 'Điểm cuối'));
  const luongTai = (u) => so.lam(m.nhan(a).chia(u));
  const doiTai = (u) => so.lam(bay ? m.tru(luongTai(u)) : luongTai(u).tru(m));
  const [m1, dn] = [luongTai(x), doiTai(x)];
  const ky = kyM(su.length + 1);
  const cuoi = donBayCuoi(c, dsCuoi, x, t, m1);
  const tenDoi = bay ? 'đã bay hơi' : 'đã thêm';
  return {
    ketQua: [`${bay ? 'Bay hơi' : 'Thêm'} ${so.viet(dn)} ${dv} nước, cả hệ ${bay ? 'còn' : 'thành'} ${so.viet(m1)} ${dv} có ${so.gon(x)} % ${muoi} (${ky}).`,
      ...su.map((s) => `${hoaDau(s.ke)} ở ${s.ky}, khi ${tenDoi} ${so.viet(doiTai(s.u))} ${dv} nước.`), ...keCuoi(c, cuoi, t)],
    buoc: [buocNgang(c, t, bay ? `Bay hơi đẳng nhiệt, ${muoi} không bay hơi nên lượng ${muoi} giữ nguyên, điểm hệ đi ra xa trục nước`
      : `Thêm nước, lượng ${muoi} giữ nguyên, điểm hệ đi về phía trục nước`),
    { ten: 'Bảo toàn muối', giai: [`Lượng ${muoi} trước và sau bằng nhau: m_{0} × C_{0} = m_{1} × C_{1}, với C là % ${muoi} của cả hệ (gồm cả tinh thể nếu có).`],
      dong: [`m_{1} = {m_{0} × C_{0}|C_{1}} = {${so.gon(m)} × ${so.gon(a)}|${so.gon(x)}} = ${so.viet(m1)} ${dv}`,
        bay ? `Nước bay hơi = m_{0} − m_{1} = ${so.gon(m)} − ${so.viet(m1)} = ${so.viet(dn)} ${dv}` : `Nước thêm = m_{1} − m_{0} = ${so.viet(m1)} − ${so.gon(m)} = ${so.viet(dn)} ${dv}`] },
    ...buocSuKien(c, su, tenDoi, doiTai), buocCuoi(c, ky, x, t, cuoi)],
    dienBien: bangNgang(c, { dau: { ky: 'M₀', a, m, th: phaTai(c.gd, a, t)[0] }, su, cuoi: { ky, a: x, m: m1, doi: dn, ds: dsCuoi }, luongTai, doiTai, tenDoi: bay ? 'Nước đã bay hơi' : 'Nước đã thêm' }),
    hinh: { diem: diemNgang({ ky: 'M₀', a }, su, t, { ky, a: x }), mui: [[0, su.length + 1]] },
    donBay: cuoi, cuoi: { a: x, t },
  };
}
export const bayHoiDen = (c, de) => doiNuocDen(c, de, true);
export const phaLoangDen = (c, de) => doiNuocDen(c, de, false);

/** Thêm nước tới khi tinh thể muối vừa tan hết. */
export function phaLoangTanHet(c, { m, a, t }) {
  const loi = kiemDau(c, { m, a, t });
  if (loi) return loi;
  const { so, dv, muoi, lop } = c;
  const [th0] = phaTai(c.gd, a, t);
  const ran = ranCuaTh(th0);
  if (!ran.length) return sai(`Ở ${vietT(c, t)} hệ ${TT[th0.loai].toLowerCase()}, chưa có tinh thể nào để hòa tan.`);
  if (!coMuoiRan(th0)) return sai('Tinh thể ở đây là nước đá. Thêm nước chỉ làm nước đá nhiều thêm chứ không tan; muốn nước đá tan phải đun nóng hoặc thêm muối.');
  if (ran.includes(KHOA_NUOC)) {
    return sai(`Ở ${vietT(c, t)} hệ đã đông đặc hết, thấp hơn nhiệt độ ${tenBaPha(c.gd, th0.bp)}: ở nhiệt độ này không có dung dịch nào, thêm nước chỉ thành thêm nước đá.`,
      `Muốn hòa tan phải đun nóng lên trên ${vietT(c, th0.bp.t)}.`);
  }
  const { su, hetSo } = suKienNgang(c, a, KHONG, t);
  const i = su.findIndex((x) => !coMuoiRan(x.sau));
  if (i < 0) return sai(hetSo ? hetSoLieu(c, hetSo) : `Ở ${vietT(c, t)} thêm nước mãi mà tinh thể vẫn không tan hết theo bảng.`);
  const di = su.slice(0, i + 1);
  const tan = di[i];
  const luongTai = (u) => so.lam(m.nhan(a).chia(u));
  const doiTai = (u) => so.lam(luongTai(u).tru(m));
  const [m1, nuoc] = [luongTai(tan.u), doiTai(tan.u)];
  const sau = su[i + 1];
  const muoiTan = ranCuaTh(tan.truoc).filter((k) => k !== KHOA_NUOC).map((k) => tenPha2(lop, k)).join(' và ');
  return {
    ketQua: [`Thêm ${so.viet(nuoc)} ${dv} nước thì ${muoiTan} vừa tan hết (${tan.ky}).`,
      `Được ${so.viet(m1)} ${dv} dung dịch có ${so.viet(tan.u)} % ${muoi}, đúng lúc vừa bão hòa.`,
      sau && `Thêm quá ${so.viet(doiTai(sau.u))} ${dv} nước thì ${sau.ke} (ở ${so.viet(sau.u)} %).`].filter(Boolean),
    buoc: [buocNgang(c, t, `Thêm nước, lượng ${muoi} giữ nguyên, điểm hệ đi về phía trục nước`),
      ...buocSuKien(c, di.slice(0, -1), 'đã thêm', doiTai),
      { ten: `Điểm tinh thể vừa tan hết ${tan.ky}`, dong: tan.ns?.dong || [],
        giai: [`Tinh thể tan hết khi điểm hệ chạm đường bão hòa ${muoiTan} ở ${tan.ky}, có ${so.viet(tan.u)} % ${muoi}. Lúc đó cả hệ chỉ còn dung dịch vừa bão hòa.`, ...(tan.ns?.giai || [])] },
      { ten: 'Bảo toàn muối', giai: [`m_{0} × C_{0} = m_{1} × C_{1}: lượng ${muoi} không đổi khi thêm nước.`],
        dong: [`m_{1} = {m_{0} × C_{0}|C_{1}} = {${so.gon(m)} × ${so.gon(a)}|${so.viet(tan.u)}} = ${so.viet(m1)} ${dv}`,
          `Nước thêm = m_{1} − m_{0} = ${so.viet(m1)} − ${so.gon(m)} = ${so.viet(nuoc)} ${dv}`] }],
    dienBien: bangNgang(c, { dau: { ky: 'M₀', a, m, th: th0 }, su: di, luongTai, doiTai, tenDoi: 'Nước đã thêm' }),
    hinh: { diem: diemNgang({ ky: 'M₀', a }, di, t).map((d, j, ds) => (j === ds.length - 1 ? { ...d, vai: 'cuoi' } : d)), mui: [[0, di.length]] },
    donBay: [], cuoi: { a: tan.u, t },
  };
}

/** Các chất rắn chứa muối có thể đem thêm vào hoặc đem kết tinh lại: các pha rắn trong bảng, thêm muối khan nếu bảng chưa có. */
export function chatRan2(lop) {
  const ds = [...lop.ran].filter(([k]) => k !== KHOA_NUOC).map(([khoa, r]) => ({ khoa, ten: tenPha2(lop, khoa), x: r.tp.A }));
  if (!ds.some((d) => d.x.soVoi(100) === 0)) ds.push({ khoa: 'khan', ten: `${hienCongThuc(lop.muoi)} khan`, x: PhanSo.TRAM });
  return ds.sort((p, q) => q.x.soVoi(p.x));
}

/** Thêm một chất rắn chứa muối vào dung dịch tới khi vừa bão hòa. */
export function themMuoi(c, { m, a, t, ran }) {
  const loi = kiemDau(c, { m, a, t });
  if (loi) return loi;
  const { so, dv, muoi, lop } = c;
  const X = chatRan2(lop).find((d) => d.khoa === ran);
  if (!X) return sai('Chưa chọn chất rắn đem thêm vào.');
  const [th0] = phaTai(c.gd, a, t);
  if (coMuoiRan(th0)) return sai(`Ở ${vietT(c, t)} hệ đã có tinh thể muối, tức là đã quá bão hòa, không cần thêm muối.`);
  if (th0.loai === 'bao-hoa' && th0.ke.some((k) => k !== KHOA_NUOC)) return sai('Dung dịch đã vừa bão hòa, thêm muối vào là kết tinh ngay.');
  if (X.x.soVoi(a) <= 0) return sai(`${X.ten} chỉ có ${so.viet(X.x)} % ${muoi}, không đặc hơn hệ đang có (${so.gon(a)} %), thêm vào chỉ làm hệ loãng đi.`);
  const { su, hetSo } = suKienNgang(c, a, X.x, t);
  const i = su.findIndex((x) => coMuoiRan(x.sau));
  if (i < 0) {
    return sai(hetSo ? hetSoLieu(c, hetSo) : `${X.ten} có ${so.viet(X.x)} % ${muoi}, chưa đặc bằng dung dịch bão hòa ở ${vietT(c, t)}.`,
      !hetSo && `Thêm bao nhiêu thì điểm hệ cũng chỉ tiến dần về phía điểm ${X.ten} mà không chạm đường bão hòa: ${X.ten} tan hết vào dung dịch.`);
  }
  const di = su.slice(0, i + 1);
  const bh = di[i];
  const khoa = ranCuaTh(bh.sau).find((k) => k !== KHOA_NUOC);
  const luongTai = (u) => so.lam(m.nhan(X.x.tru(a)).chia(X.x.tru(u)));
  const doiTai = (u) => so.lam(luongTai(u).tru(m));
  const mX = so.lam(m.nhan(bh.u.tru(a)).chia(X.x.tru(bh.u)));
  const m1 = so.lam(m.cong(mX));
  const Y = tenPha2(lop, khoa);
  return {
    ketQua: [`Thêm ${so.viet(mX)} ${dv} ${X.ten} thì dung dịch vừa bão hòa ${Y} (${bh.ky}).`, `Được ${so.viet(m1)} ${dv} dung dịch có ${so.viet(bh.u)} % ${muoi}.`,
      khoa !== X.khoa && `Thêm tiếp thì chất kết tinh là ${Y} chứ không phải ${X.ten}, vì ở ${vietT(c, t)} dung dịch bão hòa ${Y} trước.`].filter(Boolean),
    buoc: [buocNgang(c, t, `Thêm ${X.ten}, điểm hệ đi về phía điểm ${X.ten} (${so.viet(X.x)} % ${muoi}${X.x.soVoi(100) < 0 ? ', tính từ công thức' : ''})`),
      ...buocSuKien(c, di.slice(0, -1), `đã thêm ${X.ten}`, doiTai),
      { ten: `Điểm vừa bão hòa ${bh.ky}`, giai: [`Đường ngang chạm đường bão hòa ${Y} ở ${bh.ky}, có ${so.viet(bh.u)} % ${muoi}.`, ...(bh.ns?.giai || [])], dong: bh.ns?.dong || [] },
      { ten: 'Bảo toàn muối', giai: [`m_{0} × C_{0} + m_{X} × C_{X} = (m_{0} + m_{X}) × C_{1}, với X là ${X.ten}, C_{X} = ${so.viet(X.x)} %.`],
        dong: [`m_{X} = {m_{0} × (C_{1} − C_{0})|C_{X} − C_{1}} = {${so.gon(m)} × (${so.hieu(bh.u, a)})|${so.hieu(X.x, bh.u)}} = ${so.viet(mX)} ${dv}`,
          `m_{1} = m_{0} + m_{X} = ${so.gon(m)} + ${so.viet(mX)} = ${so.viet(m1)} ${dv}`] }],
    dienBien: bangNgang(c, { dau: { ky: 'M₀', a, m, th: th0 }, su: di, luongTai, doiTai, tenDoi: `${X.ten} đã thêm` }),
    hinh: { diem: [...diemNgang({ ky: 'M₀', a }, di, t).map((d, j, ds) => (j === ds.length - 1 ? { ...d, vai: 'cuoi' } : d)), { ky: 'X', a: X.x, t, vai: 'phu' }], mui: [[0, di.length]] },
    donBay: [], cuoi: { a: bh.u, t },
  };
}

/** Trộn hai dung dịch (hoặc hỗn hợp), đề cho nhiệt độ sau khi trộn. */
export function tronHai(c, { m1, a1, m2, a2, t }) {
  const { so, dv, muoi } = c;
  const loi = [kiemLuong(m1, 'Lượng phần 1'), kiemLuong(m2, 'Lượng phần 2'), kiemPhan(c, a1, `% ${muoi} của phần 1`), kiemPhan(c, a2, `% ${muoi} của phần 2`),
    ngoaiKhoang(c, t, 'Nhiệt độ sau khi trộn')].filter(Boolean);
  if (loi.length) return sai(...loi);
  const m = so.lam(m1.cong(m2));
  const mMuoi = so.lam(m1.nhan(a1).cong(m2.nhan(a2)).chia(100));
  const a = so.lam(mMuoi.nhan(100).chia(m));
  const ds = phaTai(c.gd, a, t);
  if (!ds.length) return sai(khongCoSo(c, a, t, 'Điểm trộn M'));
  const cuoi = donBayCuoi(c, ds, a, t, m);
  const [d1, d2] = [a.tru(a1).triTuyetDoi(), a2.tru(a).triTuyetDoi()];
  return {
    ketQua: [`Trộn xong được ${so.viet(m)} ${dv}, có ${so.viet(a)} % ${muoi}.`, ...keCuoi(c, cuoi, t)],
    buoc: [{ ten: 'Bảo toàn khối lượng và bảo toàn muối', giai: ['Trộn không mất chất nào: khối lượng cộng lại, lượng muối cũng cộng lại.'],
      dong: [`m = m_{1} + m_{2} = ${so.gon(m1)} + ${so.gon(m2)} = ${so.viet(m)} ${dv}`,
        `m_{muối} = {m_{1} × C_{1} + m_{2} × C_{2}|100} = {${so.gon(m1)} × ${so.gon(a1)} + ${so.gon(m2)} × ${so.gon(a2)}|100} = ${so.viet(mMuoi)} ${dv}`,
        `C = {m_{muối}|m} × 100 = {${so.viet(mMuoi)}|${so.viet(m)}} × 100 = ${so.viet(a)} %`] },
    { ten: 'Điểm trộn M trên giản đồ', giai: [`M nằm trên đoạn nối D₁ và D₂, gần phần nặng hơn: D₁M : MD₂ = m₂ : m₁ (đòn bẩy ngược).`,
      `Hai phần có thể ở nhiệt độ khác nhau; thành phần cả hệ không phụ thuộc nhiệt độ nên vẽ cả ba điểm ở nhiệt độ sau khi trộn ${vietT(c, t)}.`],
    dong: d2.laKhong() || a1.soVoi(a2) === 0 ? [] : [`{D_{1}M|MD_{2}} = {${so.viet(d1)}|${so.viet(d2)}} = ${so.viet(d1.chia(d2))}, đúng bằng {m_{2}|m_{1}} = {${so.gon(m2)}|${so.gon(m1)}} = ${so.viet(m2.chia(m1))}`] },
    buocCuoi(c, 'M', a, t, cuoi)],
    dienBien: null,
    hinh: { diem: [{ ky: 'D₁', a: a1, t, vai: 'dau' }, { ky: 'D₂', a: a2, t, vai: 'dau' }, { ky: 'M', a, t, vai: 'cuoi' }], mui: [[0, 2], [1, 2]] },
    donBay: cuoi, cuoi: { a, t },
  };
}
