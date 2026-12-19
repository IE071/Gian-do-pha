// Dạng bài hệ 2 cấu tử đi theo đường thẳng đứng (giữ thành phần, đổi nhiệt độ): làm lạnh, đun nóng, làm lạnh tới điểm ba pha,
// tìm nhiệt độ bắt đầu kết tinh, tìm nhiệt độ để thu được lượng tinh thể cho trước, kết tinh lại và hiệu suất. Lời giải 5 bước.
import { PhanSo } from './phan-so.js';
import { KHOA_NUOC } from './vung.js';
import { baoHoaKe, doBen, phaTai } from './vung-2ct.js';
import { diTheo } from './duong-2ct.js';
import { loaiBaPha, tenBaPha, TT } from './mo-ta-2ct.js';
import { hoaDau, KY_CUOI, kyM } from './bai-chung.js';
import { kiemCheo } from './kiem-cheo.js';
import { cauPha, gop, goiPha, luongDau, namBuoc, phanDonBay, vietCacPha } from './nam-buoc.js';
import {
  chatRan2, coLong, coMuoiRan, donBay2, donBayCuoi, keBaPha, keDoi, keLuong, khongCoSo, kiemLuong, kiemPhan, moTaTh, ngoaiKhoang,
  noiSuyDoc, noiSuyNgang, ranCuaTh, sai, tenTruong, theoChieu, tpA, viTri2, vietT,
} from './bai-2ct.js';

const KHONG = PhanSo.KHONG;
const thuong = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const lamGi = (chieu) => (chieu < 0 ? 'Làm lạnh' : 'Đun nóng');
const bienKhoang = (gd) => [PhanSo.tao(String(gd.khoang.day)), PhanSo.tao(String(gd.khoang.dinh))];
const kd = (de, ...ly) => ({ de, khongDuoc: ly.filter(Boolean) });

/** Các chỗ đổi pha khi đi thẳng đứng ở a % từ t0 tới t1 (không kể hai đầu), ký hiệu M₁, M₂, ... từ batDau. */
export function suKienDoc(c, a, t0, t1, batDau = 1) {
  const di = diTheo(c.gd, { truc: 't', co: a, tu: t0, den: t1 });
  const chieu = t1.soVoi(t0);
  const su = [];
  let hetSo = null;
  for (const d of di.doi) {
    if (!d.sau.ds.length) {
      hetSo = d.u;
      break;
    }
    const ky = kyM(batDau + su.length);
    const [truoc, sau] = [d.truoc.ds[0], d.sau.ds[0]];
    if (d.ds.length > 1) {
      const ds = theoChieu(d.ds, chieu);
      su.push({ ky, u: d.u, ds, bp: d.ds[0].bp, truoc, sau, ke: keBaPha(c, d.ds[0].bp, ds[0], ds[1], chieu) });
    } else {
      const ns = d.nguon?.loai === 'bao-hoa' ? noiSuyDoc(c, d.nguon.p, d.nguon.q, a, ky) : null;
      su.push({ ky, u: ns ? ns.t : d.u, ns, nguon: d.nguon, khoa: d.nguon?.khoa, ds: d.ds, truoc, sau, ke: keDoi(c, truoc, sau) });
    }
  }
  return { su, hetSo, dauKhuc: di.khuc[0]?.ds[0] || null };
}

const hetSoLieu = (c, t) => `Đi tới ${vietT(c, t, true)} thì ra khỏi phần có số liệu, app không đoán tiếp được.`;
const tenDuongCat = (c, s) => (s.bp ? `${loaiBaPha(s.bp)} ${tenBaPha(c.gd, s.bp)}` : s.khoa ? (s.khoa === KHOA_NUOC ? 'đường nước đá' : `đường bão hòa ${c.goi(s.khoa)}`) : 'biên vùng');

/** Bảng diễn biến khi đi thẳng đứng: mỗi chỗ đổi pha một dòng, đúng nhiệt độ ba pha thì hai dòng. */
function bangDoc(c, { a, m, chieu, dau, su, cuoi }) {
  const hang = [];
  const them = (ky, t, ds, ke) => ds.forEach((x, i) => hang.push([i ? '' : ky, i ? '' : t,
    x.ten ? `${x.ten}: ${TT[x.th.loai].toLowerCase()}` : TT[x.th.loai], keLuong(c, x.th, x.kq), i === ds.length - 1 ? ke : '']));
  them(dau.ky, vietT(c, dau.t), dau.ds, dau.ke || 'Ban đầu');
  for (const s of su) them(s.ky, vietT(c, s.u, !!s.ns), s.ds.map((th) => donBay2(c, th, a, s.u, m, tenTruong(c, th, chieu))), hoaDau(s.ke));
  them(cuoi.ky, vietT(c, cuoi.t), cuoi.ds, 'Điểm cuối');
  return { cot: ['Điểm', 'Nhiệt độ', 'Trạng thái', 'Các pha', 'Diễn biến'], hang };
}

/** Câu kể từng chỗ đổi pha trên đường thẳng đứng, và phần tính phụ (nội suy) của chúng. */
function keSuKien(c, a, su) {
  const giai = su.map((s) => (s.bp
    ? `Tới ${s.ky} (${vietT(c, s.u)}): gặp ${loaiBaPha(s.bp)} ${tenBaPha(c.gd, s.bp)}, ${s.ke}. Ở đúng nhiệt độ này có hai trường hợp: lúc vừa chạm và lúc đã chuyển pha xong.`
    : `Tới ${s.ky} (${vietT(c, s.u, !!s.ns)}): đường thẳng đứng ${c.so.gon(a)} % cắt ${tenDuongCat(c, s)}, ${s.ke}.`));
  const phu = su.filter((s) => s.ns?.dong.length).map((s) => ({ ten: `Cách tìm nhiệt độ của ${s.ky}`, giai: s.ns.giai, dong: s.ns.dong }));
  return { giai, phu };
}

/** So lượng tinh thể lúc đầu và lúc cuối. */
function soSanh(c, x, y) {
  if (!x?.kq?.pha || !y?.kq?.pha) return [];
  const ran = (z) => new Map(z.kq.pha.filter((p) => p.loai === 'R').map((p) => [p.khoa, p.m]));
  const [r0, r1] = [ran(x), ran(y)];
  const cau = [];
  for (const k of new Set([...r0.keys(), ...r1.keys()])) {
    const d = (r1.get(k) || KHONG).tru(r0.get(k) || KHONG);
    if (d.laKhong()) continue;
    const ten = c.goi(k);
    const so = `${c.so.viet(d.triTuyetDoi())} ${c.dv}`;
    if (d.soVoi(0) > 0) cau.push(k === KHOA_NUOC ? `tách thêm ${so} nước đá` : `kết tinh thêm ${so} ${ten}`);
    else cau.push(r1.has(k) ? `${ten} tan bớt ${so}` : `${ten} tan hết (${so})`);
  }
  return cau.length ? [`So với lúc đầu: ${cau.join(', ')}.`] : [];
}

/** Khối kiểm tra chéo cho các pha của một mục đòn bẩy x, hệ vào là { m, tp }. */
const cheoPha = (c, x, vao, ten = '') => x?.kq?.pha && ({
  ten, an: x.kq.pha.map((p) => ({ ky: p.ky, ten: `lượng ${goiPha(c, p)}`, donBay: p.m })),
  dong: [...vao.map((v) => ({ ...v, vao: true })), ...x.kq.pha.map((p) => ({ ky: p.ky, tp: p.tp, vao: false }))],
});

/** Phần chung của đổi nhiệt độ từ t tới t2: dùng cho dạng "đổi nhiệt độ" và "làm lạnh tới điểm ba pha". */
function doiNhiet(c, { m, a, t, t2 }, deBai, them = {}) {
  const { so, dv, muoi } = c;
  const chieu = t2.soVoi(t);
  const ds0 = phaTai(c.gd, a, t);
  if (!ds0.length) return kd(deBai, khongCoSo(c, a, t, 'Điểm ban đầu M₀'));
  const { su, hetSo } = suKienDoc(c, a, t, t2);
  if (hetSo) return kd(deBai, hetSoLieu(c, hetSo));
  const ds2 = phaTai(c.gd, a, t2);
  if (!ds2.length) return kd(deBai, khongCoSo(c, a, t2, 'Điểm cuối'));
  const dau = donBayCuoi(c, ds0, a, t, m, chieu);
  const ky = kyM(su.length + 1);
  const cuoi = donBayCuoi(c, ds2, a, t2, m, chieu);
  const keDau = dau.length > 1 ? keBaPha(c, ds0[0].bp, dau[0].th, dau[1].th, chieu) : '';
  const daoDau = dau[dau.length - 1];
  const ke = keSuKien(c, a, su);
  const vt2 = viTri2(c, a, t2, ky);
  const tenCuoi = (x) => (x.ten ? `${ky} (${thuong(x.ten)})` : ky);
  const b3 = { giai: [...(keDau ? [`Ngay ở ${vietT(c, t)}: ${keDau}.`] : []), ...ke.giai,
    them.dung || `Dừng ở ${ky} (${vietT(c, t2)}) vì đề cho nhiệt độ cuối ${vietT(c, t2)}.`, ...vt2.giai.slice(1)], phu: [...ke.phu, ...vt2.phu] };
  const b4 = gop(...cuoi.map((x) => phanDonBay(c, x, tenCuoi(x))));
  const ketCuoi = cuoi.map((x) => `${x.ten ? `${x.ten}: ` : `Ở ${vietT(c, t2)}: `}${cauPha(c, x, ky).replace(/^Ở \S+ /, '')}`);
  return {
    de: deBai,
    ketQua: [...(them.ketQua || []), ...cuoi.map((x) => `${x.ten || `Ở ${vietT(c, t2)}`}: ${TT[x.th.loai].toLowerCase()}${x.kq?.pha ? `, ${vietCacPha(c, x.kq)}` : ''}.`),
      ...(cuoi.length === 1 ? soSanh(c, daoDau, cuoi[0]) : [])],
    buoc: namBuoc(gop(viTri2(c, a, t, 'M₀'), luongDau(c, daoDau, 'M₀')),
      { giai: [`${lamGi(chieu)} không thêm bớt chất nào nên % ${muoi} của cả hệ giữ nguyên ${so.gon(a)} % và cả hệ vẫn nặng ${so.gon(m)} ${dv}.`,
        `Trên giản đồ, điểm hệ đi theo đường thẳng đứng ${so.gon(a)} %, ${chieu < 0 ? 'đi xuống' : 'đi lên'} từ ${vietT(c, t)} tới ${vietT(c, t2)}. Chỗ đường này cắt biên vùng là chỗ đổi pha.`] },
      b3, b4,
      { giai: [...(them.ket || []), ...su.map((s) => `${s.ky}, ${vietT(c, s.u, !!s.ns)}: ${s.ke}.`), ...ketCuoi, ...(cuoi.length === 1 ? soSanh(c, daoDau, cuoi[0]) : [])] }),
    kiemCheo: kiemCheo(c, ...cuoi.map((x) => cheoPha(c, x, [{ m, tp: tpA(a) }], cuoi.length > 1 ? x.ten : ''))),
    dienBien: bangDoc(c, { a, m, chieu, dau: { ky: 'M₀', t, ds: dau, ke: keDau ? `Ban đầu. ${hoaDau(keDau)}` : '' }, su, cuoi: { ky, t: t2, ds: cuoi } }),
    hinh: { diem: [{ ky: 'M₀', a, t, vai: 'dau' }, ...su.map((s) => ({ ky: s.ky, a, t: s.u, vai: 'su-kien' })), { ky, a, t: t2, vai: 'cuoi' }], mui: [[0, su.length + 1]] },
    donBay: cuoi,
  };
}

const kiemDoi = (c, { m, a, t, t2 }) => [kiemLuong(m), kiemPhan(c, a), ngoaiKhoang(c, t, 'Nhiệt độ đầu'), t2 && ngoaiKhoang(c, t2, 'Nhiệt độ cuối')].filter(Boolean);
const deDau = (c, { m, a, t }) => `Cho hệ ban đầu M₀ (${vietT(c, t)}; ${c.so.gon(a)} % ${c.muoi}), khối lượng ${c.so.gon(m)} ${c.dv}.`;

/** Làm lạnh hoặc đun nóng từ t đến t2. */
export function doiNhietDo(c, de) {
  const { t, t2 } = de;
  const chieu = t2 ? t2.soVoi(t) : 0;
  const deBai = `${deDau(c, de)} ${lamGi(chieu || -1)} hệ tới ${vietT(c, t2 || t)}. Trên đường đi hệ biến đổi thế nào, và ở ${vietT(c, t2 || t)} hệ gồm những pha nào, mỗi pha bao nhiêu ${c.dv}?`;
  const loi = kiemDoi(c, de);
  if (loi.length) return kd(deBai, ...loi);
  if (!chieu) return kd(deBai, 'Nhiệt độ đầu và nhiệt độ cuối bằng nhau, điểm hệ đứng yên.');
  return doiNhiet(c, de, deBai);
}

/** Làm lạnh tới khi chất rắn thứ hai bắt đầu kết tinh: dừng ở đường ba pha đầu tiên gặp (eutecti hoặc điểm chuyển). */
export function lamLanhBaPha(c, de) {
  const { a, t } = de;
  const deBai = `${deDau(c, de)} Làm lạnh hệ tới khi chất rắn thứ hai bắt đầu kết tinh. Đó là ở nhiệt độ nào, và lúc vừa chạm nhiệt độ đó, lúc đã chuyển pha xong hệ gồm những pha nào, mỗi pha bao nhiêu ${c.dv}?`;
  const loi = kiemDoi(c, de);
  if (loi.length) return kd(deBai, ...loi);
  const ds0 = phaTai(c.gd, a, t);
  if (!ds0.length) return kd(deBai, khongCoSo(c, a, t, 'Điểm ban đầu M₀'));
  if (ds0.length > 1) return kd(deBai, `${vietT(c, t)} đã đúng bằng nhiệt độ ${tenBaPha(c.gd, ds0[0].bp)}: chất rắn thứ hai đang kết tinh ngay ở nhiệt độ này.`);
  if (ranCuaTh(ds0[0]).length >= 2) return kd(deBai, `Ở ${vietT(c, t)} hệ đã có hai chất rắn (${moTaTh(c, ds0[0], true)}).`);
  const [day] = bienKhoang(c.gd);
  const { su } = suKienDoc(c, a, t, day);
  const s = su.find((x) => x.bp);
  if (!s) return kd(deBai, `Làm lạnh tới ${vietT(c, day)} (đáy của bảng) mà đường thẳng đứng ${c.so.gon(a)} % không gặp đường ba pha nào: bảng không cho biết lúc chất rắn thứ hai kết tinh.`);
  const bp = s.bp;
  const loaiTen = `${loaiBaPha(bp)} ${tenBaPha(c.gd, bp)}`;
  return doiNhiet(c, { ...de, t2: bp.t }, deBai, {
    dung: `Dừng ở đây: ${vietT(c, bp.t)} là nhiệt độ ${loaiTen}, nơi chất rắn thứ hai bắt đầu xuất hiện. Ở đúng nhiệt độ này nhiệt độ đứng yên cho tới khi chuyển pha xong, nên có hai trường hợp.`,
    ketQua: [`Chất rắn thứ hai bắt đầu kết tinh ở ${vietT(c, bp.t)} (${loaiTen}).`],
    ket: [`Làm lạnh tới ${vietT(c, bp.t)} (${loaiTen}) thì chất rắn thứ hai bắt đầu kết tinh.`],
  });
}

/** Nhiệt độ bắt đầu kết tinh khi làm lạnh, và khi đun nóng nếu muối tan ít đi lúc nóng lên. */
export function nhietDoKetTinh(c, { a, t }) {
  const { so, muoi } = c;
  const deBai = `Cho hệ M₀ (${vietT(c, t)}; ${so.gon(a)} % ${muoi}). Làm lạnh hoặc đun nóng thì hệ bắt đầu kết tinh (hoặc tinh thể vừa tan hết) ở nhiệt độ nào?`;
  const loi = [kiemPhan(c, a), ngoaiKhoang(c, t)].filter(Boolean);
  if (loi.length) return kd(deBai, ...loi);
  const ds0 = phaTai(c.gd, a, t);
  if (!ds0.length) return kd(deBai, khongCoSo(c, a, t, 'Điểm M₀'));
  const coRan = ds0.some((th) => ranCuaTh(th).length > 0);
  const tim = [];
  bienKhoang(c.gd).forEach((den, i) => {
    const chieu = i ? 1 : -1;
    if (den.soVoi(t) * chieu <= 0) return;
    const { su, dauKhuc } = suKienDoc(c, a, t, den, tim.length + 1);
    if (!coRan && dauKhuc && ranCuaTh(dauKhuc).length) tim.push({ chieu, ngay: true, ky: 'M₀', u: t, ke: keDoi(c, ds0[0], dauKhuc) });
    else {
      const s = coRan ? su.find((x) => !ranCuaTh(x.sau).length && coLong(x.sau)) : su.find((x) => ranCuaTh(x.sau).length > 0);
      // Đánh lại ký hiệu: chỉ lấy một điểm mỗi chiều nên M₁, M₂ đi liền nhau.
      const ky = kyM(tim.length + 1);
      if (s) tim.push({ ...s, chieu, ky, ns: s.ns && noiSuyDoc(c, s.nguon.p, s.nguon.q, a, ky) });
    }
  });
  if (!tim.length) {
    const [day, dinh] = bienKhoang(c.gd);
    return kd(deBai, `Trong khoảng có số liệu (${vietT(c, day)} đến ${vietT(c, dinh)}), hệ ${so.gon(a)} % ${muoi} ${coRan ? 'không lúc nào tan hết tinh thể' : 'không kết tinh'}, nên bảng không cho biết nhiệt độ đó.`);
  }
  const cau = (x) => {
    const T = vietT(c, x.u, !!x.ns);
    if (x.ngay) return `${lamGi(x.chieu)}: dung dịch đã vừa bão hòa nên ${x.ke} ngay khi bắt đầu ${thuong(lamGi(x.chieu))}.`;
    if (coRan) return `${lamGi(x.chieu)} tới ${T} (${x.ky}) thì ${x.ke}. Nghĩa là dung dịch ${so.gon(a)} % bắt đầu kết tinh ở ${T} khi ${thuong(lamGi(-x.chieu))}.`;
    const nghich = x.chieu > 0 && coMuoiRan(x.sau) ? ' Chất này tan ít đi khi nóng lên nên đun nóng lại làm nó kết tinh.' : '';
    return `${lamGi(x.chieu)}: ${x.ke} ở ${T} (${x.ky}).${nghich}`;
  };
  const that = tim.filter((x) => !x.ngay);
  return {
    de: deBai,
    ketQua: [...(coRan ? [`Ở ${vietT(c, t)} hệ đã có tinh thể (${moTaTh(c, ds0[0], true)}).`] : []), ...tim.map(cau)],
    buoc: namBuoc(viTri2(c, a, t, 'M₀'),
      { giai: [`Đổi nhiệt độ không thêm bớt chất nên thành phần cả hệ giữ nguyên: điểm hệ đi trên đường thẳng đứng ${so.gon(a)} % ${muoi}, đi xuống khi làm lạnh, đi lên khi đun nóng.`] },
      { giai: [...that.map((x) => `${lamGi(x.chieu)} từ ${vietT(c, t)}: đường thẳng đứng gặp ${tenDuongCat(c, x)} ở ${x.ky}, ${vietT(c, x.u, !!x.ns)}. ${coRan ? 'Tại đây tinh thể vừa tan hết' : 'Tại đây dung dịch vừa bão hòa, bắt đầu kết tinh'}, nên dừng ở đây.`),
        ...tim.filter((x) => x.ngay).map(cau)],
      phu: that.filter((x) => x.ns?.dong.length).map((x) => ({ ten: `Cách tìm nhiệt độ của ${x.ky}`, giai: x.ns.giai, dong: x.ns.dong })) },
      { giai: [`Đề chỉ hỏi nhiệt độ nên không cần đòn bẩy. Ngay tại ${that.map((x) => x.ky).join(', ') || 'M₀'} tinh thể ${coRan ? 'vừa tan hết' : 'mới bắt đầu xuất hiện'}, lượng tinh thể bằng 0.`] },
      { giai: tim.map(cau) }),
    kiemCheo: null,
    dienBien: null,
    hinh: { diem: [{ ky: 'M₀', a, t, vai: 'dau' }, ...that.map((x) => ({ ky: x.ky, a, t: x.u, vai: 'cuoi' }))], mui: that.map((_, i) => [0, i + 1]) },
    donBay: [],
  };
}

/** Lượng tinh thể muối nhiều nhất thu được khi đổi nhiệt độ của hệ a %, nặng m: { khoa, m, t, th } hoặc null. */
function toiDa(c, a, m) {
  const [day, dinh] = bienKhoang(c.gd);
  let tot = null;
  for (const kh of diTheo(c.gd, { truc: 't', co: a, tu: dinh, den: day }).khuc) {
    const th = kh.ds[0];
    if (!th || th.loai !== 'L1' || !coMuoiRan(th)) continue;
    const [khoa] = ranCuaTh(th);
    for (const u of [kh.tu, kh.den]) {
      const x = phaTai(c.gd, a, u).find((y) => y.loai === 'L1' && ranCuaTh(y)[0] === khoa);
      const p = x && donBay2(c, x, a, u, m).kq.pha?.find((z) => z.loai === 'R');
      if (p && (!tot || p.m.soVoi(tot.m) > 0)) tot = { khoa, m: p.m, t: u, th: x };
    }
  }
  return tot;
}

/** Tìm nhiệt độ để thu được mS tinh thể muối từ hệ a %, nặng m. */
export function nhietDoThuLuong(c, { m, a, t, mS }) {
  const { so, dv, muoi } = c;
  const deBai = `${deDau(c, { m, a, t })} Phải đổi nhiệt độ tới bao nhiêu độ để thu được ${so.gon(mS)} ${dv} tinh thể?`;
  const loi = [kiemLuong(m), kiemLuong(mS, 'Lượng tinh thể cần thu'), kiemPhan(c, a), ngoaiKhoang(c, t)].filter(Boolean);
  if (loi.length) return kd(deBai, ...loi);
  if (mS.soVoi(m) >= 0) return kd(deBai, 'Lượng tinh thể cần thu phải nhỏ hơn khối lượng cả hệ.');
  if (!phaTai(c.gd, a, t).length) return kd(deBai, khongCoSo(c, a, t, 'Điểm ban đầu M₀'));
  const mL = so.lam(m.tru(mS));
  const ung = [];
  for (const ch of c.gd.chat) {
    const xS = ch.r.tp.A;
    if (ch.khoa === KHOA_NUOC || xS.soVoi(a) === 0) continue;
    const xL = so.lam(m.nhan(a).tru(mS.nhan(xS)).chia(mL));
    if (xL.soVoi(0) < 0 || xL.soVoi(100) > 0) continue;
    // Tinh thể đặc muối hơn cả hệ thì dung dịch còn lại loãng hơn, nằm ở phía nước của tinh thể; ngược lại thì ở phía muối.
    const nhanh = xS.soVoi(a) > 0 ? ch.trai : ch.phai;
    for (let i = 0; i + 1 < nhanh.length; i++) {
      const [p, q] = [nhanh[i], nhanh[i + 1]];
      if (xL.tru(p.tp.A).soVoi(0) * xL.tru(q.tp.A).soVoi(0) > 0 || p.tp.A.soVoi(q.tp.A) === 0) continue;
      const ky = kyM(ung.length + 1);
      const ns = noiSuyDoc(c, p, q, xL, ky);
      if (ung.some((x) => x.t.soVoi(ns.t) === 0)) continue;
      // Chỉ nhận nếu ở nhiệt độ đó điểm hệ thật sự nằm trong vùng kết tinh chất này (bỏ phần đường bão hòa đã qua điểm ba pha).
      const th = phaTai(c.gd, a, ns.t).find((x) => x.loai === 'L1' && ranCuaTh(x)[0] === ch.khoa);
      if (th) ung.push({ ky, khoa: ch.khoa, xS, xL, t: ns.t, ns, th });
    }
  }
  if (!ung.length) {
    const td = toiDa(c, a, m);
    return kd(deBai, `Muốn thu ${so.gon(mS)} ${dv} tinh thể thì dung dịch còn lại phải có thành phần tính từ bảo toàn muối, mà trên các đường bão hòa trong bảng không có điểm nào như vậy.`,
      td ? `Đổi nhiệt độ hệ này chỉ thu được nhiều nhất ${so.viet(td.m)} ${dv} ${c.goi(td.khoa)} rắn (${td.th.luc ? thuong(tenTruong(c, td.th, -1)) : `ở ${vietT(c, td.t, true)}`}). Muốn thu nhiều hơn phải bay hơi bớt nước trước.`
        : `Đường thẳng đứng ở ${so.gon(a)} % không đi qua vùng kết tinh muối nào có số liệu.`);
  }
  const giai = ung.map((u) => ({ ...u, db: donBay2(c, u.th, a, u.t, m, ung.length > 1 ? `${u.ky}, ${vietT(c, u.t, true)}` : tenTruong(c, u.th, -1)) }));
  const cach = (u) => { const d = u.t.soVoi(t); return d < 0 ? 'Làm lạnh tới' : d > 0 ? 'Đun nóng tới' : 'Ngay ở'; };
  const cauDung = (u) => `${cach(u)} ${vietT(c, u.t, true)} (${u.ky}) thì thu được ${so.gon(mS)} ${dv} tinh thể ${c.goi(u.khoa)}.`;
  return {
    de: deBai,
    ketQua: [...(ung.length > 1 ? [`Có ${ung.length} nhiệt độ thỏa đề:`] : []), ...giai.map(cauDung)],
    buoc: namBuoc(viTri2(c, a, t, 'M₀'),
      { giai: [`Đổi nhiệt độ không thêm bớt chất nên điểm hệ đi trên đường thẳng đứng ${so.gon(a)} % ${muoi}.`,
        'Khi điểm hệ ở trong vùng kết tinh, hệ gồm tinh thể S và dung dịch L; lượng tinh thể đổi theo nhiệt độ vì dung dịch L chạy dọc đường bão hòa.'] },
      { giai: ['Tìm trước thành phần dung dịch L lúc thu được đúng lượng tinh thể đề cho, rồi tìm nhiệt độ mà dung dịch bão hòa có thành phần đó. Dừng ở nhiệt độ ấy.',
        'Bảo toàn khối lượng: m = m_{S} + m_{L}. Bảo toàn muối: m × C = m_{S} × C_{S} + m_{L} × C_{L} (C là % muối).',
        ...giai.map((u) => `${u.ky}: nếu tinh thể là ${c.goi(u.khoa)} (C_{S} = ${so.viet(u.xS)} %) thì dung dịch còn lại có ${so.viet(u.xL)} % ${muoi}, ứng với ${vietT(c, u.t, true)} trên đường bão hòa.`)],
      dong: [`m_{L} = m − m_{S} = ${so.gon(m)} − ${so.gon(mS)} = ${so.viet(mL)} ${dv}`,
        ...giai.map((u) => `C_{L} = {m × C − m_{S} × C_{S}|m_{L}} = {${so.gon(m)} × ${so.gon(a)} − ${so.gon(mS)} × ${so.viet(u.xS)}|${so.viet(mL)}} = ${so.viet(u.xL)} %`)],
      phu: giai.filter((u) => u.ns.dong.length).map((u) => ({ ten: `Cách tìm nhiệt độ của ${u.ky}`, giai: u.ns.giai, dong: u.ns.dong })) },
      gop({ giai: ['Thử lại bằng quy tắc đòn bẩy ở nhiệt độ vừa tìm: lượng tinh thể phải đúng bằng đề cho (làm tròn từng bước có thể lệch ở chữ số cuối).'] },
        ...giai.map((u) => phanDonBay(c, u.db, u.ky))),
      { giai: giai.map((u) => `${cauDung(u)} ${cauPha(c, u.db, u.ky)}`) }),
    kiemCheo: kiemCheo(c, ...giai.map((u) => cheoPha(c, u.db, [{ m, tp: tpA(a) }], giai.length > 1 ? u.ky : ''))),
    dienBien: null,
    hinh: { diem: [{ ky: 'M₀', a, t, vai: 'dau' }, ...giai.map((u) => ({ ky: u.ky, a, t: u.t, vai: 'cuoi' }))], mui: giai.map((_, i) => [0, i + 1]) },
    donBay: giai.map((u) => u.db),
  };
}

/** Muối ngậm nước có trong bảng 2 cấu tử, để chọn ở dạng đun tới điểm chuyển. */
export const hydrat2 = (c) => [...c.ran].filter(([k, r]) => k !== KHOA_NUOC && r.tp.A.soVoi(0) > 0 && r.tp.A.soVoi(100) < 0)
  .map(([khoa]) => ({ khoa, ten: c.goi(khoa) }));

/**
 * Đun muối ngậm nước tới điểm chuyển: ở đó nó phân hủy thành chất rắn kia và dung dịch của điểm chuyển (nóng chảy không tương hợp).
 * t: nhiệt độ ban đầu, để trống thì chỉ xét ở điểm chuyển.
 */
export function dunChuyen2(c, { ran, m, t = null }) {
  const { so, dv, muoi } = c;
  const R = ran && ran !== KHOA_NUOC ? c.ran.get(ran) : null;
  const goi = R ? c.goi(ran) : 'muối ngậm nước';
  const deBai = `Đun ${so.gon(m)} ${dv} ${goi}${t ? ` từ ${vietT(c, t)}` : ''} tới nhiệt độ điểm chuyển. Điểm chuyển ở nhiệt độ nào, tới đó ${goi} biến đổi thế nào, hệ gồm những gì, mỗi chất bao nhiêu ${dv}?`;
  if (!R || R.tp.A.soVoi(0) <= 0 || R.tp.A.soVoi(100) >= 0) return kd(deBai, 'Chọn một muối ngậm nước có trong bảng.');
  const loi = [kiemLuong(m, `Lượng ${goi}`), t && ngoaiKhoang(c, t, 'Nhiệt độ ban đầu')].filter(Boolean);
  if (loi.length) return kd(deBai, ...loi);
  const ben = doBen(c.gd, ran);
  if (ben.loai === 'ben') {
    return kd(deBai, `Theo bảng, ${goi} bền tới lúc nóng chảy (nóng chảy tương hợp${ben.nong ? ` ở ${vietT(c, ben.nong.t)}` : ''}): đun nóng thì nó không phân hủy ở điểm chuyển nào.`,
      'Dạng này dùng cho muối ngậm nước bị phân hủy khi đun, như muối Glauber (Na₂SO₄·10H₂O).');
  }
  if (!ben.bp) return kd(deBai, `Bảng chưa có điểm chuyển của ${goi} (dòng ghi cả ${goi} và một chất rắn khác), nên không biết nó phân hủy ở nhiệt độ nào.`);
  const { bp } = ben;
  const a = R.tp.A;
  const tP = bp.t;
  const E = tenBaPha(c.gd, bp);
  const xa = c.goi(bp.xa);
  if (t && t.soVoi(tP) >= 0) return kd(deBai, `${vietT(c, t)} không thấp hơn nhiệt độ điểm chuyển ${E} (${vietT(c, tP)}): ở đó ${goi} đã phân hủy rồi.`);
  if (t) {
    const ds0 = phaTai(c.gd, a, t);
    const thuan = ds0.length === 1 && ds0[0].loai === 'R' && ds0[0].pha[0].khoa === ran;
    if (!thuan) return kd(deBai, ds0.length ? `Ở ${vietT(c, t)} theo bảng ${goi} không bền (${moTaTh(c, ds0[0], true)}), nên không bắt đầu từ ${goi} rắn được.` : khongCoSo(c, a, t, 'Điểm ban đầu'));
  }
  const ky = 'M₁';
  const cuoi = donBayCuoi(c, phaTai(c.gd, a, tP), a, tP, m, 1);
  const xong = cuoi.find((x) => coLong(x.th));
  const S = xong?.kq?.pha?.find((p) => p.khoa === bp.xa);
  const L = xong?.kq?.pha?.find((p) => p.loai === 'L');
  if (!S || !L) return kd(deBai, `Ở ${vietT(c, tP)} chưa chia được lượng từng pha.`);
  const pE = so.viet(bp.e.tp.A);
  const ke = keBaPha(c, bp, cuoi[0].th, xong.th, 1);
  const ketQua = [`Điểm chuyển ${E} ở ${vietT(c, tP)}: tới đây ${ke}.`,
    `Khi đã phân hủy hết: thu được ${so.viet(S.m)} ${dv} ${xa} và ${so.viet(L.m)} ${dv} dung dịch ${E} (${pE} % ${muoi}).`];
  const dung = `Dừng ở ${vietT(c, tP)}: vạch thẳng đứng ${so.viet(a)} % của ${goi} gặp đường nằm ngang của điểm chuyển ${E}. Tại đây ${ke}, nên có hai trường hợp: lúc vừa chạm (chưa phân hủy) và lúc đã phân hủy xong.`;
  const ket = [`Đun ${goi} tới ${vietT(c, tP)} (điểm chuyển ${E}) thì nó phân hủy thành ${xa} và dung dịch ${E} chứa ${pE} % ${muoi}.`,
    `Phân hủy hết thu được ${so.viet(S.m)} ${dv} ${xa}, bằng ${so.viet(so.lam(S.m.nhan(100).chia(m)))} % khối lượng ${goi} ban đầu.`];
  if (t) return doiNhiet(c, { m, a, t, t2: tP }, deBai, { dung, ketQua, ket });
  const tenCuoi = (x) => `${ky} (${thuong(x.ten)})`;
  return {
    de: deBai,
    ketQua: [...ketQua, ...cuoi.map((x) => `${x.ten}: ${TT[x.th.loai].toLowerCase()}, ${vietCacPha(c, x.kq)}.`)],
    buoc: namBuoc(
      { giai: [`${hoaDau(goi)} chứa ${so.viet(a)} % ${muoi} (tính từ công thức với bộ nguyên tử khối đang dùng): trên giản đồ là vạch thẳng đứng ở ${so.viet(a)} %.`,
        `Dưới ${vietT(c, tP)}, ${goi} bền: điểm hệ nằm trên vạch đó, hệ chỉ có ${so.gon(m)} ${dv} tinh thể ${goi}.`] },
      { giai: [`Đun nóng không thêm bớt chất nên % ${muoi} của cả hệ giữ nguyên ${so.viet(a)} %: điểm hệ đi lên theo vạch thẳng đứng của ${goi}.`] },
      { giai: [dung, `Ở ${vietT(c, tP)} dung dịch ${E} có ${pE} % ${muoi} (dòng điểm chuyển của bảng), ${xa} có ${so.viet(c.ran.get(bp.xa).tp.A)} % ${muoi}; ${goi} (${so.viet(a)} %) nằm giữa hai điểm đó trên đường nằm ngang.`] },
      gop(...cuoi.map((x) => phanDonBay(c, x, tenCuoi(x)))),
      { giai: [...ket, ...cuoi.map((x) => `${x.ten}: ${cauPha(c, x, ky).replace(/^Ở \S+ /, '')}`)] }),
    kiemCheo: kiemCheo(c, ...cuoi.map((x) => cheoPha(c, x, [{ m, tp: tpA(a) }], x.ten))),
    dienBien: null,
    hinh: { diem: [{ ky, a, t: tP, vai: 'cuoi' }], mui: [] },
    donBay: cuoi,
  };
}

/** Chất rắn X thêm vào được ở nhiệt độ t: muối khan luôn được; muối ngậm nước chỉ khi bảng cho thấy nó còn tồn tại ở t (chưa phân hủy hay nóng chảy). */
const conO = (c, X, t) => X.x.soVoi(100) === 0
  || c.gd.chat.some((ch) => ch.khoa === X.khoa && [...ch.trai, ...ch.phai].some((d) => d.t.soVoi(t) >= 0));

/**
 * Dạng 20, hệ 2 cấu tử: từ M₀ (a %, t) tới P (aP %, tP). Đặc hơn thì bay hơi (hoặc thêm chất rắn đặc hơn P), loãng hơn thì thêm nước;
 * tP khác t thì đổi nhiệt độ sau đó (thứ tự không làm đổi hệ cuối).
 */
export function dauCuoi2(c, { m, a, t, tenP, aP, tP = null }) {
  const { so, dv, muoi } = c;
  const { lam, viet, gon } = so;
  const ky = tenP || KY_CUOI;
  const t2 = tP ?? t;
  const chieu = t2.soVoi(t);
  const deBai = `Cho hệ ban đầu M₀ (${vietT(c, t)}; ${gon(a)} % ${muoi}), khối lượng ${gon(m)} ${dv}. Muốn có hệ ${ky} (${vietT(c, t2)}; ${gon(aP)} % ${muoi}) thì phải bay hơi nước, thêm nước hay thêm muối, bao nhiêu${chieu ? ', rồi đổi nhiệt độ thế nào' : ''}? Ở ${ky} hệ gồm những gì?`;
  const loi = [kiemLuong(m), kiemPhan(c, a), kiemPhan(c, aP), ngoaiKhoang(c, t, 'Nhiệt độ đầu'), chieu && ngoaiKhoang(c, t2, 'Nhiệt độ cuối')].filter(Boolean);
  if (loi.length) return kd(deBai, ...loi);
  const ds0 = phaTai(c.gd, a, t);
  if (!ds0.length) return kd(deBai, khongCoSo(c, a, t, 'Điểm ban đầu M₀'));
  const doiCach = aP.soVoi(a);
  if (!doiCach) {
    if (!chieu) return kd(deBai, `${ky} trùng với M₀: không cần thao tác nào.`);
    const chu = `${ky} có cùng % ${muoi} với M₀ nên không cần thêm bớt chất: chỉ cần ${thuong(lamGi(chieu))} từ ${vietT(c, t)} tới ${vietT(c, t2)}.`;
    return doiNhiet(c, { m, a, t, t2 }, deBai, { ketQua: [chu], ket: [chu] });
  }
  if (aP.laKhong()) return kd(deBai, `${ky} là nước nguyên chất: thêm chất hay bay hơi đều không bỏ được ${muoi} ra khỏi hệ.`);
  const ds2 = phaTai(c.gd, aP, t2);
  if (!ds2.length) return kd(deBai, khongCoSo(c, aP, t2, `Điểm cuối ${ky}`));
  const dac = doiCach > 0;
  // Bay hơi hoặc thêm nước: muối giữ nguyên.
  const mP = lam(m.nhan(a).chia(aP));
  const dW = lam(mP.tru(m));
  const nuocChu = dac ? `bay hơi ${viet(dW.triTuyetDoi())} ${dv} nước` : `thêm ${viet(dW)} ${dv} nước`;
  const sau = chieu ? `, rồi ${thuong(lamGi(chieu))} tới ${vietT(c, t2)}` : '';
  const chu = `Phải ${nuocChu} ở ${vietT(c, t)}${sau}; khi đó cả hệ ${ky} nặng ${viet(mP)} ${dv}.`;
  // Cách khác khi cần đặc hơn: thêm chất rắn đặc hơn P.
  const khac = dac ? chatRan2(c.lop).filter((X) => X.x.soVoi(aP) > 0 && conO(c, X, t)).map((X) => {
    const mX = lam(m.nhan(aP.tru(a)).chia(X.x.tru(aP)));
    return { X, mX, mP: lam(m.cong(mX)) };
  }) : [];
  const cauKhac = khac.map(({ X, mX, mP: m2 }) => `Cách khác: thêm ${viet(mX)} ${dv} ${X.goi}${sau} (cả hệ thành ${viet(m2)} ${dv}).`);
  const cuoi = donBayCuoi(c, ds2, aP, t2, mP, chieu);
  const x0 = donBayCuoi(c, ds0, a, t, m);
  const vt2 = viTri2(c, aP, t2, ky);
  const tenCuoi = (x) => (x.ten ? `${ky} (${thuong(x.ten)})` : ky);
  const ketCuoi = cuoi.map((x) => `${x.ten ? `${x.ten}: ` : ''}${cauPha(c, x, ky)}`);
  return {
    de: deBai,
    ketQua: [chu, ...ketCuoi, ...cauKhac],
    buoc: namBuoc(gop(viTri2(c, a, t, 'M₀'), luongDau(c, x0[x0.length - 1], 'M₀')),
      { giai: [`${ky} có ${gon(aP)} % ${muoi}, ${dac ? 'đặc' : 'loãng'} hơn M₀ (${gon(a)} %).`,
        dac ? `Ở ${vietT(c, t)}, bay hơi nước thì ${muoi} giữ nguyên, % ${muoi} tăng: điểm hệ đi theo đường nằm ngang sang phải. Thêm một chất rắn đặc hơn ${ky} cũng làm % tăng.`
          : `Ở ${vietT(c, t)}, thêm nước thì ${muoi} giữ nguyên, % ${muoi} giảm: điểm hệ đi theo đường nằm ngang sang trái, về phía trục nước.`,
        ...(chieu ? [`Sau đó ${thuong(lamGi(chieu))} tới ${vietT(c, t2)}: không thêm bớt chất nên điểm hệ đi theo đường thẳng đứng ${gon(aP)} %. Đổi nhiệt độ trước rồi mới ${dac ? 'bay hơi' : 'thêm nước'} thì hệ cuối vẫn là ${ky}.`] : [])] },
      { giai: [`Dừng ở ${ky} vì đề cho hệ cuối ${ky} (${gon(aP)} %, ${vietT(c, t2)}).`, ...vt2.giai.slice(1)], phu: vt2.phu },
      gop({ giai: [`${dac ? 'Bay hơi chỉ mất nước' : 'Thêm nước'} thì lượng ${muoi} giữ nguyên (bảo toàn muối). Đòn bẩy trên đường nằm ngang, đo theo % ${muoi}, với N là nước (0 %): ${dac ? `M₀ nằm giữa N và ${ky}` : `${ky} nằm giữa N và M₀`}.`],
        dong: [`m_{${ky}} = m_{M₀} × {NM₀|N${ky}} = ${gon(m)} × {${gon(a)} − 0|${gon(aP)} − 0} = ${viet(mP)} ${dv}`,
          `Nước ${dac ? 'bay hơi' : 'thêm'} = ${dac ? `${gon(m)} − ${viet(mP)}` : `${viet(mP)} − ${gon(m)}`} = ${viet(dW.triTuyetDoi())} ${dv}`] },
      ...khac.map(({ X, mX, mP: m2 }) => ({ giai: [`Cách khác, thêm ${X.goi} (điểm X, ${gon(X.x)} %): ${ky} nằm giữa M₀ và X, đòn bẩy trên đoạn M₀X:`],
        dong: [`m_{X} = m_{M₀} × {M₀${ky}|${ky}X} = ${gon(m)} × {${so.hieu(aP, a, gon)}|${so.hieu(X.x, aP, gon)}} = ${viet(mX)} ${dv}`, `m_{${ky}} = ${gon(m)} + ${viet(mX)} = ${viet(m2)} ${dv}`] })),
      ...cuoi.map((x) => phanDonBay(c, x, tenCuoi(x)))),
      { giai: [chu, ...ketCuoi, ...cauKhac] }),
    kiemCheo: kiemCheo(c,
      { ten: `${dac ? 'Bay hơi' : 'Thêm nước'}`, an: [{ ky: 'W', ten: dac ? 'lượng nước bay hơi' : 'lượng nước thêm', donBay: dW.triTuyetDoi() }, { ky, ten: `lượng cả hệ ${ky}`, donBay: mP }],
        dong: [{ m, tp: tpA(a), vao: true }, { ky: 'W', tp: tpA(KHONG), vao: !dac }, { ky, tp: tpA(aP), vao: false }] },
      ...khac.map(({ X, mX, mP: m2 }) => ({ ten: `Thêm ${X.goi}`, an: [{ ky: 'X', ten: `lượng ${X.goi} thêm`, donBay: mX }, { ky, ten: `lượng cả hệ ${ky}`, donBay: m2 }],
        dong: [{ m, tp: tpA(a), vao: true }, { ky: 'X', tp: tpA(X.x), vao: true }, { ky, tp: tpA(aP), vao: false }] })),
      ...cuoi.map((x) => cheoPha(c, x, [{ m: mP, tp: tpA(aP) }], `Các pha ở ${tenCuoi(x)}`))),
    dienBien: null,
    hinh: { diem: [{ ky: 'M₀', a, t, vai: 'dau' }, ...(chieu ? [{ ky: ky === 'M₁' ? 'M′' : 'M₁', a: aP, t, vai: 'tam' }] : []), { ky, a: aP, t: t2, vai: 'cuoi' }], mui: chieu ? [[0, 1], [1, 2]] : [[0, 1]] },
    donBay: cuoi,
  };
}

/** Hiệu suất kết tinh lại của một trường hợp ở nhiệt độ cuối. */
function hieuSuat(c, y, mF, F, t2) {
  if (!y.kq.pha) return { ly: y.kq.loi };
  const dau = y.ten ? `${y.ten}: ` : '';
  if (!coLong(y.th)) return { ly: `${dau}hệ đông đặc hết, không còn nước cái để tách tinh thể ra. Kết tinh lại phải dừng ở nhiệt độ còn dung dịch.` };
  const S = y.kq.pha.find((p) => p.loai === 'R' && p.khoa !== KHOA_NUOC);
  if (!S) {
    return { ly: `${dau}${ranCuaTh(y.th).includes(KHOA_NUOC) ? 'chỉ có nước đá tách ra chứ không phải muối.' : `ở ${vietT(c, t2)} dung dịch vẫn chưa bão hòa nên không có tinh thể nào, hiệu suất 0 %.`}` };
  }
  const muoiF = c.so.lam(mF.nhan(F.x).chia(100));
  return { S, L: y.kq.pha.find((p) => p.loai === 'L'), muoiF, H: c.so.lam(S.chat.A.nhan(100).chia(muoiF)) };
}

/** Kết tinh lại: hòa tan chất rắn F ở t (vừa bão hòa hoặc với lượng nước cho trước), đổi nhiệt độ tới t2, tính hiệu suất. */
export function ketTinhLai(c, { m: mF, ran, t, t2, nuoc = null }) {
  const { so, dv, muoi, lop } = c;
  const F = chatRan2(lop).find((d) => d.khoa === ran);
  const deBai = `Hòa tan ${so.gon(mF)} ${dv} ${F ? F.goi : 'chất rắn'} vào ${nuoc ? `${so.gon(nuoc)} ${dv} nước` : 'lượng nước vừa đủ để dung dịch bão hòa'} ở ${vietT(c, t)}, rồi ${t2 && t2.soVoi(t) > 0 ? 'đun nóng' : 'làm lạnh'} tới ${vietT(c, t2 || t)}. Tính lượng tinh thể thu được và hiệu suất kết tinh lại.`;
  const loi = [kiemLuong(mF, 'Lượng chất rắn đem kết tinh lại'), ngoaiKhoang(c, t, 'Nhiệt độ hòa tan'), ngoaiKhoang(c, t2, 'Nhiệt độ kết tinh'),
    nuoc && nuoc.soVoi(0) < 0 && 'Lượng nước không được âm.'].filter(Boolean);
  if (loi.length) return kd(deBai, ...loi);
  if (t.soVoi(t2) === 0) return kd(deBai, 'Nhiệt độ hòa tan và nhiệt độ kết tinh phải khác nhau.');
  if (!F) return kd(deBai, 'Chưa chọn chất rắn đem kết tinh lại.');
  const ke = baoHoaKe(c.gd, KHONG, t);
  const bh = ke && noiSuyNgang(c, ke.tan, t, 'M₁');
  const tanHet = bh && bh.x.soVoi(F.x) >= 0;
  let x1;
  let mDd;
  let mNuoc;
  let hoaTan;
  if (!nuoc) {
    if (!ke) return kd(deBai, `Ở ${vietT(c, t)} bảng không có đường bão hòa nào của muối, không biết bao nhiêu nước thì vừa bão hòa.`);
    if (tanHet) return kd(deBai, `Ở ${vietT(c, t)} dung dịch bão hòa có ${so.viet(bh.x)} % ${muoi}, không loãng hơn ${F.ten} (${so.viet(F.x)} %): ${F.ten} tan hết vào bất kỳ lượng nước nào nên không có lúc vừa bão hòa.`);
    x1 = bh.x;
    mDd = so.lam(mF.nhan(F.x).chia(x1));
    mNuoc = so.lam(mDd.tru(mF));
    hoaTan = {
      giai3: `M₁ (${so.viet(x1)} % ${muoi}): điểm hệ chạm đường bão hòa ${c.goi(ke.khoa)} ở ${vietT(c, t)}, dung dịch vừa bão hòa. Hòa tan vừa đủ nghĩa là dừng ở đây.`,
      phu: bh.dong.length ? [{ ten: 'Cách đọc thành phần M₁', giai: bh.giai, dong: bh.dong }] : [],
      b4: { giai: [`Hòa tan F vào nước: M₁ gồm F và nước (điểm N, 0 %), nên M₁ nằm giữa N và F. Đòn bẩy trên đoạn NF, đo theo % ${muoi}:`],
        dong: [`m_{M₁} = m_{F} × {NF|NM₁} = ${so.gon(mF)} × {${so.viet(F.x)} − 0|${so.viet(x1)} − 0} = ${so.viet(mDd)} ${dv}`, `Nước cần = m_{M₁} − m_{F} = ${so.viet(mDd)} − ${so.gon(mF)} = ${so.viet(mNuoc)} ${dv}`] },
    };
  } else {
    mNuoc = nuoc;
    mDd = so.lam(mF.cong(nuoc));
    x1 = so.lam(mF.nhan(F.x).chia(mDd));
    const ds1 = phaTai(c.gd, x1, t);
    if (!ds1.length) return kd(deBai, khongCoSo(c, x1, t, 'M₁'));
    if (ds1.some((th) => ranCuaTh(th).length)) {
      const it = ke && !tanHet && so.lam(mF.nhan(F.x).chia(bh.x).tru(mF));
      return kd(deBai, `Với ${so.gon(nuoc)} ${dv} nước, ở ${vietT(c, t)} ${F.ten} chưa tan hết (${moTaTh(c, ds1[0], true)}).`, it && `Cần ít nhất ${so.viet(it)} ${dv} nước.`);
    }
    hoaTan = {
      giai3: `M₁ (${so.viet(x1)} % ${muoi}): ${moTaTh(c, ds1[0], true)} ở ${vietT(c, t)}, ${F.ten} đã tan hết.`, phu: [],
      b4: { giai: ['Hòa tan F vào nước: khối lượng cộng lại, lượng muối không đổi.'],
        dong: [`m_{M₁} = m_{F} + m_{nước} = ${so.gon(mF)} + ${so.gon(nuoc)} = ${so.viet(mDd)} ${dv}`, `C_{1} = {m_{F} × C_{F}|m_{M₁}} = {${so.gon(mF)} × ${so.viet(F.x)}|${so.viet(mDd)}} = ${so.viet(x1)} %`] },
    };
  }
  const chieu = t2.soVoi(t);
  const { su, hetSo } = suKienDoc(c, x1, t, t2, 2);
  if (hetSo) return kd(deBai, hetSoLieu(c, hetSo));
  const ds2 = phaTai(c.gd, x1, t2);
  if (!ds2.length) return kd(deBai, khongCoSo(c, x1, t2, 'Điểm cuối'));
  const ky = kyM(su.length + 2);
  const cuoi = donBayCuoi(c, ds2, x1, t2, mDd, chieu);
  const hs = cuoi.map((y) => hieuSuat(c, y, mF, F, t2));
  if (!hs.some((x) => x.H)) return kd(deBai, ...hs.map((x) => hoaDau(x.ly)));
  const lam = `${lamGi(chieu)} tới ${vietT(c, t2)}`;
  const dau = phaTai(c.gd, x1, t);
  const keS = keSuKien(c, x1, su);
  const vt = viTri2(c, x1, t2, ky);
  const dongH = (x) => [`${muoi} trong tinh thể = {m_{S} × C_{S}|100} = {${so.viet(x.S.m)} × ${so.viet(x.S.tp.A)}|100} = ${so.viet(x.S.chat.A)} ${dv}`,
    `${muoi} đem hòa tan = {m_{F} × C_{F}|100} = {${so.gon(mF)} × ${so.viet(F.x)}|100} = ${so.viet(x.muoiF)} ${dv}`,
    `H = {${so.viet(x.S.chat.A)}|${so.viet(x.muoiF)}} × 100 = ${so.viet(x.H)} %`];
  const cauHs = (x, i) => (x.H ? `${cuoi[i].ten || lam}: thu được ${so.viet(x.S.m)} ${dv} tinh thể ${c.goi(x.S.khoa)}, hiệu suất ${so.viet(x.H)} %.${x.L ? ` Nước cái còn ${so.viet(x.L.m)} ${dv}, chứa ${so.viet(x.L.chat.A)} ${dv} ${muoi}.` : ''}` : hoaDau(x.ly));
  return {
    de: deBai,
    ketQua: [`Hòa tan ${so.gon(mF)} ${dv} ${F.ten} vào ${so.viet(mNuoc)} ${dv} nước ở ${vietT(c, t)} (M₁: ${so.viet(x1)} % ${muoi}).`, ...hs.map(cauHs)],
    buoc: namBuoc(
      { giai: [`F là ${F.goi}, chứa ${so.viet(F.x)} % ${muoi}${F.x.soVoi(100) < 0 ? ' (tính từ công thức)' : ''}: trên giản đồ là điểm F ở ${so.viet(F.x)} %, nhiệt độ ${vietT(c, t)}.`,
        'Nước là điểm N ở 0 % (trục nước).'] },
      { giai: [`Hòa tan F vào nước ở ${vietT(c, t)}: hỗn hợp nằm trên đoạn nằm ngang NF, gọi là M₁.`,
        `Sau đó ${thuong(lam)}: không thêm bớt chất nên điểm hệ đi theo đường thẳng đứng ${so.viet(x1)} % từ M₁ ${chieu < 0 ? 'xuống' : 'lên'} tới ${ky}.`] },
      { giai: [hoaTan.giai3, ...keS.giai, `Dừng ở ${ky} (${vietT(c, t2)}) vì đề cho nhiệt độ kết tinh ${vietT(c, t2)}.`, ...vt.giai.slice(1)], phu: [...hoaTan.phu, ...keS.phu, ...vt.phu] },
      gop(hoaTan.b4, ...cuoi.map((x) => phanDonBay(c, x, x.ten ? `${ky} (${thuong(x.ten)})` : ky)),
        ...hs.filter((x) => x.H).map((x) => ({ giai: ['Hiệu suất tính theo muối khan, vì tinh thể thu được có thể ngậm nước khác với chất rắn đem hòa tan.'], dong: dongH(x) }))),
      { giai: [`Hòa tan ${so.gon(mF)} ${dv} ${F.goi} vào ${so.viet(mNuoc)} ${dv} nước ở ${vietT(c, t)} được ${so.viet(mDd)} ${dv} dung dịch M₁.`, ...hs.map(cauHs)] }),
    kiemCheo: kiemCheo(c,
      !nuoc && { ten: `Lúc hòa tan ở ${vietT(c, t)}`, an: [{ ky: 'W', ten: 'lượng nước cần', donBay: mNuoc }, { ky: 'L₁', ten: 'lượng dung dịch M₁', donBay: mDd }],
        dong: [{ m: mF, tp: tpA(F.x), vao: true }, { ky: 'W', tp: tpA(KHONG), vao: true }, { ky: 'L₁', tp: tpA(x1), vao: false }] },
      ...cuoi.map((x) => cheoPha(c, x, [{ m: mDd, tp: tpA(x1) }], `Lúc ${thuong(x.ten || lam)}`))),
    dienBien: bangDoc(c, { a: x1, m: mDd, chieu, dau: { ky: 'M₁', t, ds: donBayCuoi(c, dau, x1, t, mDd, chieu), ke: 'Vừa hòa tan xong' }, su, cuoi: { ky, t: t2, ds: cuoi } }),
    hinh: { diem: [{ ky: 'F', a: F.x, t, vai: 'phu' }, { ky: 'M₁', a: x1, t, vai: 'dau' }, ...su.map((s) => ({ ky: s.ky, a: x1, t: s.u, vai: 'su-kien' })), { ky, a: x1, t: t2, vai: 'cuoi' }],
      mui: [[0, 1], [1, su.length + 2]] },
    donBay: cuoi,
  };
}
