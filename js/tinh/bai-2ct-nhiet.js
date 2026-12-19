// Dạng bài hệ 2 cấu tử đi theo đường thẳng đứng (giữ thành phần, đổi nhiệt độ): làm lạnh, đun nóng,
// tìm nhiệt độ bắt đầu kết tinh, tìm nhiệt độ để thu được lượng tinh thể cho trước, kết tinh lại và hiệu suất.
import { PhanSo } from './phan-so.js';
import { KHOA_NUOC } from './vung.js';
import { baoHoaKe, phaTai } from './vung-2ct.js';
import { diTheo } from './duong-2ct.js';
import { loaiBaPha, tenBaPha, tenPha2, TT } from './mo-ta-2ct.js';
import { hoaDau } from './bai-chung.js';
import {
  buocCuoi, chatRan2, coLong, coMuoiRan, donBay2, donBayCuoi, keBaPha, keCuoi, keDoi, keLuong, khongCoSo, kiemLuong, kiemPhan,
  kyM, moTaTh, ngoaiKhoang, noiSuyDoc, noiSuyNgang, ranCuaTh, sai, tenTruong, theoChieu, vietT,
} from './bai-2ct.js';

const KHONG = PhanSo.KHONG;
const thuong = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const lamGi = (chieu) => (chieu < 0 ? 'Làm lạnh' : 'Đun nóng');
const bienKhoang = (gd) => [PhanSo.tao(String(gd.khoang.day)), PhanSo.tao(String(gd.khoang.dinh))];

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
      su.push({ ky, u: ns ? ns.t : d.u, ns, nguon: d.nguon, khoa: d.nguon?.khoa, ds: d.ds, truoc, sau, ke: keDoi(c.lop, truoc, sau) });
    }
  }
  return { su, hetSo, dauKhuc: di.khuc[0]?.ds[0] || null };
}

const hetSoLieu = (c, t) => `Đi tới ${vietT(c, t, true)} thì ra khỏi phần có số liệu, app không đoán tiếp được.`;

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

/** Các bước giải thích từng chỗ đổi pha dọc đường thẳng đứng. */
const buocSuKien = (c, a, su) => su.map((s) => (s.bp
  ? { ten: `${s.ky}: ${loaiBaPha(s.bp)} ${tenBaPha(c.gd, s.bp)}, ${vietT(c, s.u)}`, dong: [],
    giai: [`${hoaDau(s.ke)}.`, 'Ở đúng nhiệt độ này có hai trường hợp: lúc vừa chạm và lúc đã chuyển pha xong. Lượng từng pha của cả hai ghi trong bảng diễn biến.'] }
  : { ten: `${s.ky}: ${s.ke}`, dong: s.ns?.dong || [],
    giai: [`Đường thẳng đứng ở ${c.so.gon(a)} % cắt ${s.khoa ? `đường bão hòa ${tenPha2(c.lop, s.khoa)}` : 'biên vùng'} ở ${vietT(c, s.u, !!s.ns)}.`, ...(s.ns?.giai || [])] }));

/** So lượng tinh thể lúc đầu và lúc cuối. */
function soSanh(c, x, y) {
  if (!x?.kq?.pha || !y?.kq?.pha) return [];
  const ran = (z) => new Map(z.kq.pha.filter((p) => p.loai === 'R').map((p) => [p.khoa, p.m]));
  const [r0, r1] = [ran(x), ran(y)];
  const cau = [];
  for (const k of new Set([...r0.keys(), ...r1.keys()])) {
    const d = (r1.get(k) || KHONG).tru(r0.get(k) || KHONG);
    if (d.laKhong()) continue;
    const ten = tenPha2(c.lop, k);
    const so = `${c.so.viet(d.triTuyetDoi())} ${c.dv}`;
    if (d.soVoi(0) > 0) cau.push(k === KHOA_NUOC ? `tách thêm ${so} nước đá` : `kết tinh thêm ${so} ${ten}`);
    else cau.push(r1.has(k) ? `${ten} tan bớt ${so}` : `${ten} tan hết (${so})`);
  }
  return cau.length ? [`So với lúc đầu: ${cau.join(', ')}.`] : [];
}

/** Làm lạnh hoặc đun nóng từ t đến t2. */
export function doiNhietDo(c, { m, a, t, t2 }) {
  const loi = [kiemLuong(m), kiemPhan(c, a), ngoaiKhoang(c, t, 'Nhiệt độ đầu'), ngoaiKhoang(c, t2, 'Nhiệt độ cuối')].filter(Boolean);
  if (loi.length) return sai(...loi);
  if (t.soVoi(t2) === 0) return sai('Nhiệt độ đầu và nhiệt độ cuối bằng nhau, điểm hệ đứng yên.');
  const { so, dv, muoi } = c;
  const chieu = t2.soVoi(t);
  const ds0 = phaTai(c.gd, a, t);
  if (!ds0.length) return sai(khongCoSo(c, a, t, 'Điểm ban đầu M₀'));
  const { su, hetSo } = suKienDoc(c, a, t, t2);
  if (hetSo) return sai(hetSoLieu(c, hetSo));
  const ds2 = phaTai(c.gd, a, t2);
  if (!ds2.length) return sai(khongCoSo(c, a, t2, 'Điểm cuối'));
  const dau = donBayCuoi(c, ds0, a, t, m, chieu);
  const ky = kyM(su.length + 1);
  const cuoi = donBayCuoi(c, ds2, a, t2, m, chieu);
  const keDau = dau.length > 1 ? keBaPha(c, ds0[0].bp, dau[0].th, dau[1].th, chieu) : '';
  return {
    ketQua: [`${lamGi(chieu)} ${so.gon(m)} ${dv} hệ có ${so.gon(a)} % ${muoi} từ ${vietT(c, t)} đến ${vietT(c, t2)}.`,
      ...(keDau ? [`Ngay ở ${vietT(c, t)}: ${keDau}.`] : []),
      ...su.map((s) => `${s.ky}, ${vietT(c, s.u, !!s.ns)}: ${s.ke}.`), ...keCuoi(c, cuoi, t2),
      ...(cuoi.length === 1 ? soSanh(c, dau[dau.length - 1], cuoi[0]) : [])],
    buoc: [{ ten: 'Điểm hệ đi trên đường nào', dong: [], giai: [`${lamGi(chieu)} không thêm bớt chất nên % ${muoi} của cả hệ giữ nguyên ${so.gon(a)} % và cả hệ vẫn nặng ${so.gon(m)} ${dv}: điểm hệ đi thẳng ${chieu < 0 ? 'xuống' : 'lên'} từ ${vietT(c, t)} đến ${vietT(c, t2)}.`] },
      ...(keDau ? [{ ten: `M₀: đúng nhiệt độ ${tenBaPha(c.gd, ds0[0].bp)}`, dong: [], giai: [`${hoaDau(keDau)}.`, 'Lượng từng pha lúc vừa chạm và lúc chuyển pha xong ghi trong bảng diễn biến.'] }] : []),
      ...buocSuKien(c, a, su), buocCuoi(c, ky, a, t2, cuoi)],
    dienBien: bangDoc(c, { a, m, chieu, dau: { ky: 'M₀', t, ds: dau, ke: keDau ? `Ban đầu. ${hoaDau(keDau)}` : '' }, su, cuoi: { ky, t: t2, ds: cuoi } }),
    hinh: { diem: [{ ky: 'M₀', a, t, vai: 'dau' }, ...su.map((s) => ({ ky: s.ky, a, t: s.u, vai: 'su-kien' })), { ky, a, t: t2, vai: 'cuoi' }], mui: [[0, su.length + 1]] },
    donBay: cuoi, cuoi: { a, t: t2 },
  };
}

/** Nhiệt độ bắt đầu kết tinh khi làm lạnh, và khi đun nóng nếu muối tan ít đi lúc nóng lên. */
export function nhietDoKetTinh(c, { a, t }) {
  const loi = [kiemPhan(c, a), ngoaiKhoang(c, t)].filter(Boolean);
  if (loi.length) return sai(...loi);
  const ds0 = phaTai(c.gd, a, t);
  if (!ds0.length) return sai(khongCoSo(c, a, t, 'Điểm M₀'));
  const { so, muoi } = c;
  const coRan = ds0.some((th) => ranCuaTh(th).length > 0);
  const tim = [];
  bienKhoang(c.gd).forEach((den, i) => {
    const chieu = i ? 1 : -1;
    if (den.soVoi(t) * chieu <= 0) return;
    const { su, dauKhuc } = suKienDoc(c, a, t, den, tim.length + 1);
    if (!coRan && dauKhuc && ranCuaTh(dauKhuc).length) tim.push({ chieu, ngay: true, ky: 'M₀', u: t, ke: keDoi(c.lop, ds0[0], dauKhuc) });
    else {
      const s = coRan ? su.find((x) => !ranCuaTh(x.sau).length && coLong(x.sau)) : su.find((x) => ranCuaTh(x.sau).length > 0);
      // Đánh lại ký hiệu: chỉ lấy một điểm mỗi chiều nên M₁, M₂ đi liền nhau.
      const ky = kyM(tim.length + 1);
      if (s) tim.push({ ...s, chieu, ky, ns: s.ns && noiSuyDoc(c, s.nguon.p, s.nguon.q, a, ky) });
    }
  });
  if (!tim.length) {
    const [day, dinh] = bienKhoang(c.gd);
    return sai(`Trong khoảng có số liệu (${vietT(c, day)} đến ${vietT(c, dinh)}), hệ ${so.gon(a)} % ${muoi} ${coRan ? 'không lúc nào tan hết tinh thể' : 'không kết tinh'}, nên bảng không cho biết nhiệt độ đó.`);
  }
  const cau = (x) => {
    const T = vietT(c, x.u, !!x.ns);
    if (x.ngay) return `${lamGi(x.chieu)}: dung dịch đã vừa bão hòa nên ${x.ke} ngay khi bắt đầu ${thuong(lamGi(x.chieu))}.`;
    if (coRan) return `${lamGi(x.chieu)} tới ${T} (${x.ky}) thì ${x.ke}. Nghĩa là dung dịch ${so.gon(a)} % bắt đầu kết tinh ở ${T} khi ${thuong(lamGi(-x.chieu))}.`;
    const nghich = x.chieu > 0 && coMuoiRan(x.sau) ? ' Chất này tan ít đi khi nóng lên nên đun nóng lại làm nó kết tinh.' : '';
    return `${lamGi(x.chieu)}: ${x.ke} ở ${T} (${x.ky}).${nghich}`;
  };
  return {
    ketQua: [...(coRan ? [`Ở ${vietT(c, t)} hệ đã có tinh thể (${moTaTh(c, ds0[0], true)}).`] : []), ...tim.map(cau)],
    buoc: [{ ten: 'Điểm hệ đi trên đường nào', dong: [], giai: [`Đổi nhiệt độ không làm đổi thành phần cả hệ: điểm hệ đi trên đường thẳng đứng ở ${so.gon(a)} % ${muoi}. Chỗ đường này cắt biên vùng là chỗ đổi pha.`] },
      ...tim.filter((x) => !x.ngay).map((x) => ({ ten: `${x.ky}: ${x.ke}`, dong: x.ns?.dong || [],
        giai: [`${lamGi(x.chieu)} từ ${vietT(c, t)}: đường thẳng đứng gặp ${x.khoa ? `đường bão hòa ${tenPha2(c.lop, x.khoa)}` : `${loaiBaPha(x.bp)} ${tenBaPha(c.gd, x.bp)}`} ở ${vietT(c, x.u, !!x.ns)}.`, ...(x.ns?.giai || [])] }))],
    dienBien: null,
    hinh: { diem: [{ ky: 'M₀', a, t, vai: 'dau' }, ...tim.filter((x) => !x.ngay).map((x) => ({ ky: x.ky, a, t: x.u, vai: 'cuoi' }))],
      mui: tim.filter((x) => !x.ngay).map((_, i) => [0, i + 1]) },
    donBay: [], cuoi: { a, t: tim.find((x) => !x.ngay)?.u || t },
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
  const loi = [kiemLuong(m), kiemLuong(mS, 'Lượng tinh thể cần thu'), kiemPhan(c, a), ngoaiKhoang(c, t)].filter(Boolean);
  if (loi.length) return sai(...loi);
  if (mS.soVoi(m) >= 0) return sai('Lượng tinh thể cần thu phải nhỏ hơn khối lượng cả hệ.');
  if (!phaTai(c.gd, a, t).length) return sai(khongCoSo(c, a, t, 'Điểm ban đầu M₀'));
  const { so, dv, muoi, lop } = c;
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
    return sai(`Muốn thu ${so.gon(mS)} ${dv} tinh thể thì dung dịch còn lại phải có thành phần tính từ bảo toàn muối, mà trên các đường bão hòa trong bảng không có điểm nào như vậy.`,
      td ? `Đổi nhiệt độ hệ này chỉ thu được nhiều nhất ${so.viet(td.m)} ${dv} ${tenPha2(lop, td.khoa)} rắn (${td.th.luc ? thuong(tenTruong(c, td.th, -1)) : `ở ${vietT(c, td.t, true)}`}). Muốn thu nhiều hơn phải bay hơi bớt nước trước.`
        : `Đường thẳng đứng ở ${so.gon(a)} % không đi qua vùng kết tinh muối nào có số liệu.`);
  }
  const giai = ung.map((u) => ({ ...u, db: donBay2(c, u.th, a, u.t, m, ung.length > 1 ? `${u.ky}, ${vietT(c, u.t, true)}` : tenTruong(c, u.th, -1)) }));
  const cach = (u) => { const d = u.t.soVoi(t); return d < 0 ? 'Làm lạnh tới' : d > 0 ? 'Đun nóng tới' : 'Ngay ở'; };
  return {
    ketQua: [...(ung.length > 1 ? [`Có ${ung.length} nhiệt độ thỏa đề:`] : []),
      ...giai.map((u) => `${cach(u)} ${vietT(c, u.t, true)} (${u.ky}) thì thu được ${so.gon(mS)} ${dv} ${tenPha2(lop, u.khoa)} rắn.`)],
    buoc: [{ ten: 'Dung dịch còn lại', dong: [`m_{L} = m − m_{S} = ${so.gon(m)} − ${so.gon(mS)} = ${so.viet(mL)} ${dv}`],
      giai: ['S là tinh thể thu được, L là dung dịch còn lại. Bảo toàn khối lượng: m = m_{S} + m_{L}. Bảo toàn muối: m × C = m_{S} × C_{S} + m_{L} × C_{L}, C là % muối.'] },
    ...giai.map((u) => ({ ten: `${u.ky}: nếu tinh thể là ${tenPha2(lop, u.khoa)}`,
      giai: [`${tenPha2(lop, u.khoa)} có C_{S} = ${so.viet(u.xS)} % ${muoi}. Tìm nhiệt độ mà dung dịch bão hòa ${tenPha2(lop, u.khoa)} có đúng C_{L}.`, ...u.ns.giai],
      dong: [`C_{L} = {m × C − m_{S} × C_{S}|m_{L}} = {${so.gon(m)} × ${so.gon(a)} − ${so.gon(mS)} × ${so.viet(u.xS)}|${so.viet(mL)}} = ${so.viet(u.xL)} %`, ...u.ns.dong] })),
    { ten: 'Kiểm tra lại bằng đòn bẩy', dong: [], giai: ['Đặt điểm hệ ở nhiệt độ vừa tìm, giải đòn bẩy thì lượng tinh thể phải đúng bằng đề cho (làm tròn từng bước có thể lệch ở chữ số cuối).'] }],
    dienBien: null,
    hinh: { diem: [{ ky: 'M₀', a, t, vai: 'dau' }, ...giai.map((u) => ({ ky: u.ky, a, t: u.t, vai: 'cuoi' }))], mui: giai.map((_, i) => [0, i + 1]) },
    donBay: giai.map((u) => u.db), cuoi: { a, t: giai[0].t },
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
  const loi = [kiemLuong(mF, 'Lượng chất rắn đem kết tinh lại'), ngoaiKhoang(c, t, 'Nhiệt độ hòa tan'), ngoaiKhoang(c, t2, 'Nhiệt độ kết tinh'),
    nuoc && nuoc.soVoi(0) < 0 && 'Lượng nước không được âm.'].filter(Boolean);
  if (loi.length) return sai(...loi);
  if (t.soVoi(t2) === 0) return sai('Nhiệt độ hòa tan và nhiệt độ kết tinh phải khác nhau.');
  const F = chatRan2(lop).find((d) => d.khoa === ran);
  if (!F) return sai('Chưa chọn chất rắn đem kết tinh lại.');
  const ke = baoHoaKe(c.gd, KHONG, t);
  const bh = ke && noiSuyNgang(c, ke.tan, t, 'M₁');
  const tanHet = bh && bh.x.soVoi(F.x) >= 0;
  let x1;
  let mDd;
  let mNuoc;
  let hoaTan;
  if (!nuoc) {
    if (!ke) return sai(`Ở ${vietT(c, t)} bảng không có đường bão hòa nào của muối, không biết bao nhiêu nước thì vừa bão hòa.`);
    if (tanHet) return sai(`Ở ${vietT(c, t)} dung dịch bão hòa có ${so.viet(bh.x)} % ${muoi}, không loãng hơn ${F.ten} (${so.viet(F.x)} %): ${F.ten} tan hết vào bất kỳ lượng nước nào nên không có lúc vừa bão hòa.`);
    x1 = bh.x;
    mDd = so.lam(mF.nhan(F.x).chia(x1));
    mNuoc = so.lam(mDd.tru(mF));
    hoaTan = { ten: `Hòa tan ở ${vietT(c, t)} vừa đủ bão hòa`,
      giai: [`Hòa tan ${F.ten} vào nước: điểm hệ nằm trên đường ngang nối điểm nước (0 %) với điểm ${F.ten} (${so.viet(F.x)} %). Vừa bão hòa khi điểm hệ chạm đường bão hòa ${tenPha2(lop, ke.khoa)} ở M₁.`, ...bh.giai],
      dong: [...bh.dong, `m_{dd} = {m_{F} × C_{F}|C_{1}} = {${so.gon(mF)} × ${so.viet(F.x)}|${so.viet(x1)}} = ${so.viet(mDd)} ${dv}`,
        `Nước cần = m_{dd} − m_{F} = ${so.viet(mDd)} − ${so.gon(mF)} = ${so.viet(mNuoc)} ${dv}`] };
  } else {
    mNuoc = nuoc;
    mDd = so.lam(mF.cong(nuoc));
    x1 = so.lam(mF.nhan(F.x).chia(mDd));
    const ds1 = phaTai(c.gd, x1, t);
    if (!ds1.length) return sai(khongCoSo(c, x1, t, 'M₁'));
    if (ds1.some((th) => ranCuaTh(th).length)) {
      const it = ke && !tanHet && so.lam(mF.nhan(F.x).chia(bh.x).tru(mF));
      return sai(`Với ${so.gon(nuoc)} ${dv} nước, ở ${vietT(c, t)} ${F.ten} chưa tan hết (${moTaTh(c, ds1[0], true)}).`, it && `Cần ít nhất ${so.viet(it)} ${dv} nước.`);
    }
    hoaTan = { ten: `Hòa tan ở ${vietT(c, t)}`, giai: [`Hòa tan ${F.ten} vào ${so.gon(nuoc)} ${dv} nước: ${moTaTh(c, ds1[0], true)}.`],
      dong: [`m_{dd} = m_{F} + m_{nước} = ${so.gon(mF)} + ${so.gon(nuoc)} = ${so.viet(mDd)} ${dv}`, `C_{1} = {m_{F} × C_{F}|m_{dd}} = {${so.gon(mF)} × ${so.viet(F.x)}|${so.viet(mDd)}} = ${so.viet(x1)} %`] };
  }
  const chieu = t2.soVoi(t);
  const { su, hetSo } = suKienDoc(c, x1, t, t2, 2);
  if (hetSo) return sai(hetSoLieu(c, hetSo));
  const ds2 = phaTai(c.gd, x1, t2);
  if (!ds2.length) return sai(khongCoSo(c, x1, t2, 'Điểm cuối'));
  const ky = kyM(su.length + 2);
  const cuoi = donBayCuoi(c, ds2, x1, t2, mDd, chieu);
  const hs = cuoi.map((y) => hieuSuat(c, y, mF, F, t2));
  if (!hs.some((x) => x.H)) return sai(...hs.map((x) => hoaDau(x.ly)));
  const lam = `${lamGi(chieu)} tới ${vietT(c, t2)}`;
  const dau = phaTai(c.gd, x1, t);
  return {
    ketQua: [`Hòa tan ${so.gon(mF)} ${dv} ${F.ten} vào ${so.viet(mNuoc)} ${dv} nước ở ${vietT(c, t)} (M₁: ${so.viet(x1)} % ${muoi}).`,
      ...hs.map((x, i) => (x.H ? `${cuoi[i].ten || lam}: thu được ${so.viet(x.S.m)} ${dv} ${tenPha2(lop, x.S.khoa)} rắn, hiệu suất ${so.viet(x.H)} %.${x.L ? ` Nước cái còn ${so.viet(x.L.m)} ${dv}, chứa ${so.viet(x.L.chat.A)} ${dv} ${muoi}.` : ''}` : hoaDau(x.ly)))],
    buoc: [hoaTan, { ten: lam, dong: [], giai: [`Không thêm bớt chất nên điểm hệ đi thẳng ${chieu < 0 ? 'xuống' : 'lên'} từ M₁ tới ${ky} (${so.viet(x1)} %, ${vietT(c, t2)}).`] },
      ...buocSuKien(c, x1, su), buocCuoi(c, ky, x1, t2, cuoi),
      ...hs.flatMap((x, i) => (x.H ? [{ ten: `Hiệu suất${cuoi[i].ten ? ` (${thuong(cuoi[i].ten)})` : ''}`,
        giai: ['Hiệu suất tính theo muối khan, vì tinh thể thu được có thể ngậm nước khác với chất rắn đem hòa tan.'],
        dong: [`${muoi} trong tinh thể = {m_{S} × C_{S}|100} = {${so.viet(x.S.m)} × ${so.viet(x.S.tp.A)}|100} = ${so.viet(x.S.chat.A)} ${dv}`,
          `${muoi} đem hòa tan = {m_{F} × C_{F}|100} = {${so.gon(mF)} × ${so.viet(F.x)}|100} = ${so.viet(x.muoiF)} ${dv}`,
          `H = {${so.viet(x.S.chat.A)}|${so.viet(x.muoiF)}} × 100 = ${so.viet(x.H)} %`] }] : []))],
    dienBien: bangDoc(c, { a: x1, m: mDd, chieu, dau: { ky: 'M₁', t, ds: donBayCuoi(c, dau, x1, t, mDd, chieu), ke: 'Vừa hòa tan xong' }, su, cuoi: { ky, t: t2, ds: cuoi } }),
    hinh: { diem: [{ ky: 'F', a: F.x, t, vai: 'phu' }, { ky: 'M₁', a: x1, t, vai: 'dau' }, ...su.map((s) => ({ ky: s.ky, a: x1, t: s.u, vai: 'su-kien' })), { ky, a: x1, t: t2, vai: 'cuoi' }],
      mui: [[0, 1], [1, su.length + 2]] },
    donBay: cuoi, cuoi: { a: x1, t: t2 },
  };
}
