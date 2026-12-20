// Dạng bài 3 cấu tử dùng cả hai nhiệt độ của giản đồ: đổi nhiệt độ khi điểm hệ đứng yên,
// chu trình tách hai muối bằng hai nhiệt độ có nước cái quay vòng (cách tính trong sách, ghi rõ giả thiết). Lời giải 5 bước.
import { PhanSo } from './phan-so.js';
import { vietNguyen } from './lam-tron.js';
import { phaTai3 } from './pha-3ct.js';
import { KHOA_NUOC } from './vung.js';
import { chiSo, coLong, soMuoi } from './bai-chung.js';
import { kiemLuong } from './bai-2ct.js';
import { kiemCheo } from './kiem-cheo.js';
import { cauPha, gop, goiPha, namBuoc, phanDonBay, vietCacPha } from './nam-buoc.js';
import { tp3 } from './duong-3ct.js';
import { chuTrinhKep } from './bai-chu-trinh.js';
import { donBay3, giao3, keLuong3, khongCoSo3, kiemTp3, moTaTh3, NUOC3, suKien3, taoBoi3, TT3, viTri3, vietTp } from './bai-3ct.js';

const KHONG = PhanSo.KHONG;
const TRAM = PhanSo.TRAM;
const CAN_HAI = 'Dạng này cần hai nhiệt độ: chọn thêm bảng nhiệt độ thứ hai cho giản đồ (phần chồng hai nhiệt độ) rồi giải lại.';
const ranTrong = (x) => (x?.kq?.pha || []).filter((p) => p.loai === 'R');
const goiRan = (cs, k) => cs.find((x) => x.ran.has(k))?.goi(k) || '';
const net = (du) => `Trên hình, bảng ${vietNguyen(du.lop[0].nhietDo)} °C vẽ nét liền, bảng ${vietNguyen(du.lop[1].nhietDo)} °C vẽ nét đứt.`;
const kd = (de, ...ly) => ({ de, khongDuoc: ly.filter(Boolean) });
/** Khối kiểm tra chéo cho các pha của một mục đòn bẩy x; vao là các dòng vào { m, tp }. */
const cheoPha = (c, x, vao, ten = '') => x?.kq?.pha && ({
  ten, an: x.kq.pha.map((p) => ({ ky: p.ky, ten: `lượng ${goiPha(c, p)}`, donBay: p.m })),
  dong: [...vao.map((v) => ({ ...v, vao: true })), ...x.kq.pha.map((p) => ({ ky: p.ky, tp: p.tp, vao: false }))],
});

/** Đổi từ nhiệt độ của c sang nhiệt độ còn lại: điểm hệ đứng yên, so các pha và lượng ở hai nhiệt độ. */
export function doiNhietDo3(c, { m, a, b }) {
  const c2 = c.du.lop.length > 1 ? taoBoi3(c.du, 1 - c.i, c.tuy) : null;
  const { so, dv } = c;
  const M = tp3(a, b);
  const deBai = `Cho hệ ban đầu M (${c.T}; ${vietTp(c, M, true)}), khối lượng ${so.gon(m)} ${dv}. ${c2 ? `Đưa hệ từ ${c.T} sang ${c2.T}` : 'Đổi nhiệt độ của hệ'}, không thêm bớt chất nào. Ở mỗi nhiệt độ hệ gồm những pha nào, mỗi pha bao nhiêu ${dv}; chất nào kết tinh thêm, chất nào tan bớt?`;
  if (!c2) return kd(deBai, CAN_HAI);
  const loi = [kiemLuong(m), kiemTp3(c, a, b)].filter(Boolean);
  if (loi.length) return kd(deBai, ...loi);
  const [x1, x2] = [c, c2].map((x) => {
    const [th] = phaTai3(x.dn, x.ran, M, x.saiSo);
    return th ? { ...donBay3(x, th, M, m, `Ở ${x.T}`), lop: x.i } : null;
  });
  if (!x1) return kd(deBai, khongCoSo3(c, 'Điểm hệ M'));
  if (!x2) return kd(deBai, khongCoSo3(c2, 'Điểm hệ M'));
  const doi = [];
  if (x1.kq && x2.kq) {
    for (const k of new Set([...ranTrong(x1), ...ranTrong(x2)].map((p) => p.khoa))) {
      const [u, v] = [x1, x2].map((x) => ranTrong(x).find((p) => p.khoa === k)?.m || KHONG);
      const ten = goiRan([c, c2], k);
      const d = v.tru(u);
      if (u.laKhong()) doi.push(`${ten} bắt đầu kết tinh, được ${so.viet(v)} ${dv}`);
      else if (v.laKhong()) doi.push(`${ten} tan hết (${so.viet(u)} ${dv})`);
      else if (d.soVoi(0) > 0) doi.push(`${ten} kết tinh thêm ${so.viet(d)} ${dv}`);
      else if (d.soVoi(0) < 0) doi.push(`${ten} tan bớt ${so.viet(d.triTuyetDoi())} ${dv}`);
      else doi.push(`lượng ${ten} không đổi`);
    }
  }
  const ke = (x, cx) => `Ở ${cx.T}: ${TT3[x.th.loai].toLowerCase()}, ${x.kq?.pha ? vietCacPha(cx, x.kq) : keLuong3(cx, x)}.`;
  const tong = !x1.kq || !x2.kq ? 'Có một nhiệt độ chỉ còn chất rắn mà bảng không cho biết là những chất nào, nên không so được lượng.'
    : doi.length ? `Từ ${c.T} sang ${c2.T}: ${doi.join('; ')}.` : 'Ở cả hai nhiệt độ đều không có chất rắn nào.';
  const [v1, v2] = [viTri3(c, M, 'M'), viTri3(c2, M, 'M')];
  return {
    de: deBai,
    ketQua: [ke(x1, c), ke(x2, c2), tong],
    buoc: namBuoc(
      { giai: [`Xét trên giản đồ ${c.T} (nhiệt độ đầu).`, ...v1.giai], phu: v1.phu },
      { giai: ['Đổi nhiệt độ mà không thêm, bớt chất nào thì thành phần cả hệ giữ nguyên: điểm M đứng yên trên tam giác.',
        `Chỉ có các đường bão hòa dời đi theo nhiệt độ, nên M có thể rơi vào vùng khác. ${net(c.du)}`] },
      { giai: [`Dừng ở ${c2.T} vì đề cho nhiệt độ cuối. Xét M trên giản đồ ${c2.T}:`, ...v2.giai.slice(1)], phu: v2.phu },
      gop({ giai: [`Lúc đầu, ở ${c.T}:`] }, phanDonBay(c, x1, `M (${c.T})`), { giai: [`Lúc cuối, ở ${c2.T}:`] }, phanDonBay(c2, x2, `M (${c2.T})`)),
      { giai: [cauPha(c, x1, c.T), cauPha(c2, x2, c2.T), tong] }),
    kiemCheo: kiemCheo(c, cheoPha(c, x1, [{ m, tp: M }], `Ở ${c.T}`), cheoPha(c2, x2, [{ m, tp: M }], `Ở ${c2.T}`)),
    dienBien: null, hinh: { diem: [{ ky: 'M', tp: M, vai: 'cuoi' }], mui: [] },
    donBay: [x1, x2].filter((x) => x.kq),
  };
}

/**
 * Dạng 23, hệ 3 cấu tử: kết tinh lại. Hòa tan muối thô F (m, a, b) ở nhiệt độ của c, vừa đủ cho tan hết hoặc với lượng nước đề cho,
 * rồi đưa dung dịch sang nhiệt độ còn lại: điểm hệ đứng yên, muối cần thu kết tinh. Tính lượng tinh thể, độ sạch, hiệu suất.
 */
export function ketTinhLai3(c, { m, a, b, ran, nuoc = null }) {
  const c2 = c.du.lop.length > 1 ? taoBoi3(c.du, 1 - c.i, c.tuy) : null;
  const { so, dv, ten } = c;
  const { lam, viet, gon } = so;
  const F = tp3(a, b);
  const cs = [c, c2].filter(Boolean);
  const S = ran && ran !== KHOA_NUOC ? cs.map((x) => x.ran.get(ran)).find(Boolean) : null;
  const tenS = S ? goiRan(cs, ran) : 'muối cần thu';
  const deBai = `Kết tinh lại ${gon(m)} ${dv} muối thô F (${vietTp(c, F, true)}) để thu ${tenS}: hòa tan F vào ${nuoc ? `${gon(nuoc)} ${dv} nước` : 'lượng nước vừa đủ để tan hết'} ở ${c.T}, rồi đưa dung dịch sang ${c2 ? c2.T : 'nhiệt độ thứ hai'}. Thu được bao nhiêu tinh thể, có sạch không, hiệu suất bao nhiêu?`;
  if (!c2) return kd(deBai, CAN_HAI);
  const loi = [kiemLuong(m, 'Lượng muối thô'), kiemTp3(c, a, b, 'Muối thô F'), nuoc && nuoc.soVoi(0) < 0 && 'Lượng nước không được âm.'].filter(Boolean);
  if (loi.length) return kd(deBai, ...loi);
  if (!S) return kd(deBai, 'Chưa chọn muối cần thu.');
  const k = S.tp.A.laKhong() ? 'B' : 'A';
  const j = k === 'A' ? 'B' : 'A';
  if (F[k].laKhong()) return kd(deBai, `Muối thô không có ${ten[k]}.`);
  const [thF] = phaTai3(c.dn, c.ran, F, c.saiSo);
  if (!thF) return kd(deBai, khongCoSo3(c, 'Muối thô F'));
  // Hòa tan ở nhiệt độ của c: điểm hệ đi từ F về đỉnh H₂O.
  const { su, hetSo } = suKien3(c, F, NUOC3, 'Đường từ F tới đỉnh H₂O', 1, [NUOC3, F], 'M₁');
  const tan = su.find((x) => soMuoi(x.sau) === 0 && coLong(x.sau));
  const truocTan = tan ? su.slice(0, su.indexOf(tan)) : [];
  const itNhat = thF.loai === 'L' ? KHONG : tan && lam(m.nhan(TRAM.tru(F.W)).chia(TRAM.tru(tan.tp.W)).tru(m));
  let M1;
  let mM1;
  let mNuoc;
  let hoaTan;
  if (!nuoc) {
    if (thF.loai !== 'L' && !tan) return kd(deBai, hetSo ? `Thêm nước vào F ở ${c.T} thì ra khỏi phần bảng có số liệu trước khi tan hết.` : `Ở ${c.T} thêm nước mãi mà F không tan hết theo bảng.`);
    M1 = thF.loai === 'L' ? F : tan.tp;
    mM1 = lam(m.nhan(TRAM.tru(F.W)).chia(TRAM.tru(M1.W)));
    mNuoc = lam(mM1.tru(m));
    hoaTan = thF.loai === 'L'
      ? { giai: [`Ở ${c.T} F đã là dung dịch chưa bão hòa, không cần thêm nước: M₁ chính là F.`], phu: [] }
      : { giai: [...(truocTan.length ? [`Thêm nước dần ở ${c.T}, trước khi tan hết điểm hệ lần lượt chạm: ${truocTan.map((x) => `${x.cat} (${x.ke})`).join('; ')}.`] : []),
        `Dừng hòa tan ở M₁ (${vietTp(c, M1)}): điểm hệ chạm ${tan.cat}, ${tan.ke}. Thêm nước vừa đủ nghĩa là dừng ở đây.`],
        phu: [{ ten: 'Cách tìm M₁', giai: tan.cach.giai, dong: tan.cach.dong }] };
  } else {
    mNuoc = nuoc;
    mM1 = lam(m.cong(nuoc));
    M1 = tp3(lam(m.nhan(F.A).chia(mM1)), lam(m.nhan(F.B).chia(mM1)));
    const [th1] = phaTai3(c.dn, c.ran, M1, c.saiSo);
    if (!th1) return kd(deBai, khongCoSo3(c, 'Dung dịch sau khi hòa tan'));
    if (soMuoi(th1)) {
      return kd(deBai, `Với ${gon(nuoc)} ${dv} nước, ở ${c.T} muối thô chưa tan hết (${moTaTh3(c, th1, true)}).`, itNhat && `Cần ít nhất ${viet(itNhat)} ${dv} nước.`);
    }
    hoaTan = { giai: [`M₁ (${vietTp(c, M1)}): ${moTaTh3(c, th1, true)} ở ${c.T}, muối thô đã tan hết.`], phu: [] };
  }
  // Kết tinh ở nhiệt độ kia: điểm hệ đứng yên ở M₁.
  const [th2] = phaTai3(c2.dn, c2.ran, M1, c2.saiSo);
  if (!th2) return kd(deBai, khongCoSo3(c2, 'Dung dịch M₁'));
  const x2 = { ...donBay3(c2, th2, M1, mM1, `Ở ${c2.T}`), lop: c2.i };
  const ranRa = (x2.kq?.pha || []).filter((p) => p.loai === 'R');
  if (!ranRa.length && th2.pha.some((p) => p.loai === 'R')) return kd(deBai, `Ở ${c2.T} chưa chia được lượng từng pha.`);
  if (!ranRa.length) {
    return kd(deBai, `Ở ${c2.T} dung dịch M₁ ${th2.loai === 'L' ? 'chưa bão hòa' : 'vừa bão hòa'}: không có tinh thể nào kết tinh, hiệu suất 0 %.`,
      'Phải dùng ít nước hơn lúc hòa tan, hoặc bay hơi bớt nước trước khi đổi nhiệt độ.');
  }
  const chiK = (p) => p.khoa !== KHOA_NUOC && p.tp[j].laKhong() && !p.tp[k].laKhong();
  const thu = ranRa.filter(chiK);
  const lan = ranRa.filter((p) => !chiK(p));
  if (!thu.length) return kd(deBai, `Ở ${c2.T} M₁ kết tinh ra ${lan.map((p) => goiPha(c2, p)).join(' và ')} chứ không có ${tenS}: kết tinh lại theo cách này không thu được ${tenS}.`);
  const muoiTinh = lam(thu.reduce((s, p) => s.cong(p.m.nhan(p.tp[k]).chia(100)), KHONG));
  const muoiF = lam(m.nhan(F[k]).chia(100));
  const H = lam(muoiTinh.nhan(100).chia(muoiF));
  const tenThu = thu.map((p) => goiPha(c2, p)).join(' và ');
  const sach = !lan.length;
  // Lẫn muối kia: thêm nước lúc hòa tan tới Q (trên cạnh E – S của tam giác ba pha) thì tinh thể sạch.
  let goiY = '';
  const phuQ = [];
  if (!sach && th2.e && thu.length === 1) {
    const Sx = c2.ran.get(thu[0].khoa).tp;
    const g = giao3(c2, ['Đường từ F tới đỉnh H₂O', NUOC3, F], [`Đường nối ${goiRan([c2], thu[0].khoa)} với điểm hai muối`, Sx, th2.e.tp], 'Q');
    const Q = g?.tp;
    if (Q && Q.W.soVoi(M1.W) > 0 && Q.W.soVoi(100) < 0) {
      const wQ = lam(m.nhan(TRAM.tru(F.W)).chia(TRAM.tru(Q.W)).tru(m));
      goiY = `Muốn tinh thể sạch thì lúc hòa tan dùng ít nhất ${viet(wQ)} ${dv} nước (tới Q, ${vietTp(c2, Q)}): khi đó ở ${c2.T} điểm hệ nằm trên ranh giới, chỉ ${tenThu} kết tinh.`;
      phuQ.push({ ten: 'Cách tìm Q', giai: [`Q là chỗ đường từ F tới đỉnh H₂O cắt cạnh nối điểm tinh thể với điểm hai muối của tam giác ba pha ở ${c2.T}.`], dong: g.dong });
    }
  }
  const khacMuon = thu.filter((p) => p.khoa !== ran).map((p) => goiPha(c2, p));
  const ketQua = [...(khacMuon.length ? [`Lưu ý: ở ${c2.T} kết tinh ra ${khacMuon.join(' và ')} chứ không phải ${tenS}.`] : []),
    `Hòa tan ${gon(m)} ${dv} muối thô vào ${viet(mNuoc)} ${dv} nước ở ${c.T} (M₁: ${vietTp(c, M1)}).`,
    `Ở ${c2.T}: thu được ${thu.map((p) => `${viet(p.m)} ${dv} ${goiPha(c2, p)}`).join(' + ')}${sach ? ', tinh thể sạch' : `, nhưng lẫn ${lan.map((p) => `${viet(p.m)} ${dv} ${goiPha(c2, p)}`).join(' + ')}`}. Hiệu suất ${viet(H)} %.`,
    ...(goiY ? [goiY] : [])];
  const vtF = viTri3(c, F, 'F');
  const vt2 = viTri3(c2, M1, 'M₁');
  return {
    de: deBai,
    ketQua,
    buoc: namBuoc(
      { giai: [`F là muối thô, nặng ${gon(m)} ${dv}. Kết tinh lại: hòa tan F ở ${c.T}, rồi đưa dung dịch sang ${c2.T} để ${tenS} kết tinh. ${net(c.du)}`, ...vtF.giai], phu: vtF.phu },
      { giai: [`Hòa tan: thêm nước thì ${ten.A} và ${ten.B} giữ nguyên tỉ lệ của F, điểm hệ đi trên đường thẳng từ F về đỉnh H₂O.`,
        `Đổi nhiệt độ: không thêm bớt chất nên điểm hệ đứng yên ở M₁, chỉ có các đường bão hòa dời đi.`] },
      { giai: [...hoaTan.giai, `Sang ${c2.T}, xét M₁ trên giản đồ ${c2.T}:`, ...vt2.giai.slice(1)], phu: [...hoaTan.phu, ...vt2.phu, ...phuQ] },
      gop({ giai: [`Hòa tan: hai muối giữ nguyên (bảo toàn muối). ${mNuoc.laKhong() ? 'Không thêm nước.' : 'M₁ nằm giữa N (đỉnh H₂O) và F, đòn bẩy đo theo % H₂O:'}`],
        dong: mNuoc.laKhong() || nuoc ? [`m_{M₁} = ${gon(m)} + ${gon(mNuoc)} = ${viet(mM1)} ${dv}`]
          : [`m_{M₁} = m_{F} × {NF|NM₁} = ${gon(m)} × {100 − ${gon(F.W)}|100 − ${viet(M1.W)}} = ${viet(mM1)} ${dv}`, `Nước cần = ${viet(mM1)} − ${gon(m)} = ${viet(mNuoc)} ${dv}`] },
      phanDonBay(c2, x2, `M₁ (${c2.T})`),
      { giai: [`Hiệu suất tính theo ${ten[k]} khan: phần ${ten[k]} vào tinh thể so với ${ten[k]} trong muối thô.`],
        dong: [`${ten[k]} trong tinh thể = ${thu.map((p) => `${viet(p.m)} × ${viet(p.tp[k])} %`).join(' + ')} = ${viet(muoiTinh)} ${dv}`,
          `${ten[k]} trong muối thô = ${gon(m)} × ${gon(F[k])} % = ${viet(muoiF)} ${dv}`, `H = {${viet(muoiTinh)}|${viet(muoiF)}} × 100 = ${viet(H)} %`] }),
      { giai: ketQua }),
    kiemCheo: kiemCheo(c,
      !mNuoc.laKhong() && { ten: `Lúc hòa tan ở ${c.T}`, an: [...(nuoc ? [] : [{ ky: 'W', ten: 'lượng nước cần', donBay: mNuoc }]), { ky: 'M₁', ten: 'lượng dung dịch M₁', donBay: mM1 }],
        dong: [{ m, tp: F, vao: true }, nuoc ? { m: nuoc, tp: NUOC3, vao: true } : { ky: 'W', tp: NUOC3, vao: true }, { ky: 'M₁', tp: M1, vao: false }] },
      cheoPha(c2, x2, [{ m: mM1, tp: M1 }], `Ở ${c2.T}`)),
    dienBien: null,
    hinh: { diem: [{ ky: 'F', tp: F, vai: 'dau' }, { ky: 'M₁', tp: M1, vai: 'cuoi' }], mui: M1 === F ? [] : [[0, 1]] },
    donBay: [x2],
  };
}

/** Điểm bão hòa cùng lúc chất khoa (chỉ chứa muối k) và một chất rắn chỉ chứa muối còn lại, ở nhiệt độ của x. */
function diemHai(x, khoa, k) {
  const j = k === 'A' ? 'B' : 'A';
  for (const e of x.dn.haiPha) {
    const bo = e.pha.find((p) => p !== khoa);
    if (e.pha.includes(khoa) && bo && bo !== KHOA_NUOC && x.ran.get(bo).tp[k].laKhong() && !x.ran.get(bo).tp[j].laKhong()) return { e, bo };
  }
  return null;
}
/** Dung dịch e cân bằng với chất rắn khoa (đúng trên đường nối hai điểm đó). */
const truongHai = (e, khoa, ran) => ({ luc: null, loai: 'L1', vung: null, pha: [
  { loai: 'L', tp: e.tp, tan: { tp: e.tp, p: e, q: e } }, { loai: 'R', khoa, tp: ran.get(khoa).tp }] });

/**
 * Chu trình hòa tan nóng – kết tinh lạnh có nước cái quay vòng (vd tách KCl khỏi sylvinit).
 * Nguyên liệu F (m, a, b) trộn với nước cái Eₗ ở nhiệt độ cao: muối cần thu tan hết, muối kia lọc bỏ, được dung dịch Eₙ.
 * Thêm nước (hoặc bay hơi) tới P trên đường nối muối cần thu với Eₗ, làm lạnh: thu muối, nước cái đúng Eₗ quay về.
 */
export function chuTrinh3(c0, de) {
  const { m, a, b, ran } = de;
  const cs0 = c0.du.lop.map((_, i) => taoBoi3(c0.du, i, c0.tuy));
  const tenS0 = ran && goiRan(cs0, ran);
  const deBai = `Tách ${tenS0 || 'một muối'} khỏi ${c0.so.gon(m)} ${c0.dv} nguyên liệu F (${vietTp(c0, tp3(a, b), true)}) bằng chu trình hòa tan nóng, kết tinh lạnh, nước cái quay vòng. Mỗi lượt thu được bao nhiêu muối, cần thêm hoặc bay hơi bao nhiêu nước, nước cái quay vòng bao nhiêu?`;
  if (c0.du.lop.length < 2) return kd(deBai, CAN_HAI);
  const loi = [kiemLuong(m, 'Lượng nguyên liệu'), kiemTp3(c0, a, b, 'Nguyên liệu')].filter(Boolean);
  if (loi.length) return kd(deBai, ...loi);
  const [cN, cL] = [...cs0].sort((x, y) => Number(y.lop.nhietDo) - Number(x.lop.nhietDo));
  const cs = [cN, cL];
  const S = cN.ran.get(ran) || cL.ran.get(ran);
  if (!S || ran === KHOA_NUOC) return kd(deBai, 'Chưa chọn muối cần thu.');
  const tenS = goiRan(cs, ran);
  const k = S.tp.A.laKhong() ? 'B' : 'A';
  const j = k === 'A' ? 'B' : 'A';
  const { so, dv, ten } = cL;
  if (!S.tp[j].laKhong()) return kd(deBai, `${tenS} có cả hai muối. Ở đây chỉ tính chu trình tách riêng hai muối.`);
  const F = tp3(a, b);
  if (F[k].laKhong()) return kd(deBai, `Nguyên liệu không có ${ten[k]}.`);
  const [hN, hL] = [cN, cL].map((x) => diemHai(x, ran, k));
  if (!hN || !hL) {
    // Có muối kép chen giữa hai muối thì dựng sơ đồ có hoàn lưu (bai-chu-trinh.js).
    const kep = chuTrinhKep(c0, de, `Tách ${ten.A} và ${ten.B} từ ${so.gon(m)} ${dv} nguyên liệu F (${vietTp(c0, F, true)}) bằng sơ đồ công nghệ có nước cái quay vòng, dùng hai nhiệt độ ${cN.T} và ${cL.T}. Tính khối lượng mọi dòng và lượng sản phẩm.`);
    if (kep) return kep;
  }
  for (const [h, x] of [[hN, cN], [hL, cL]]) {
    if (!h) return kd(deBai, `Bảng ${x.T} không có điểm bão hòa cùng lúc ${tenS} và một muối chỉ chứa ${ten[j]}, nên không dựng được chu trình.`);
  }
  const kyN = `E${chiSo(vietNguyen(cN.lop.nhietDo))}`;
  const kyL = `E${chiSo(vietNguyen(cL.lop.nhietDo))}`;
  const [Ec, El] = [hN.e.tp, hL.e.tp];
  const Bo = cN.ran.get(hN.bo);
  const tenBo = cN.goi(hN.bo);
  const lam = so.lam;
  // Điểm P: dung dịch nóng thêm (hoặc bớt) nước cho tới đường nối muối cần thu với Eₗ
  const g = giao3(cL, [`Đường từ đỉnh H₂O qua ${kyN}`, NUOC3, Ec], [`Đường nối điểm ${tenS} với ${kyL}`, S.tp, El], 'P');
  const q = ['A', 'B', 'W'].reduce((u, v) => (S.tp[v].tru(El[v]).triTuyetDoi().soVoi(S.tp[u].tru(El[u]).triTuyetDoi()) > 0 ? v : u));
  const P = g?.tp;
  const u = P && P[q].tru(El[q]).chia(S.tp[q].tru(El[q]));
  if (!P || u.soVoi(0) <= 0 || u.soVoi(1) >= 0 || P.A.cong(P.B).laKhong()) {
    return kd(deBai, `Ở ${cL.T}, đường từ đỉnh H₂O qua ${kyN} không cắt đoạn nối ${tenS} với ${kyL}: thêm hay bớt nước rồi làm lạnh dung dịch ${kyN} đều không cho riêng ${tenS} và nước cái ${kyL}.`,
      `Chu trình này không tách được ${tenS} ở hai nhiệt độ đã chọn. Thường phải chọn muối tan nhiều hơn hẳn khi nóng.`);
  }
  // Lượng, tính ngược từ sản phẩm vì chu trình đã ổn định
  const mS = lam(m.nhan(F[k]).chia(S.tp[k]));
  const mBo = F[j].laKhong() ? KHONG : lam(m.nhan(F[j]).chia(Bo.tp[j]));
  const mP = lam(mS.nhan(S.tp[q].tru(El[q])).chia(P[q].tru(El[q])));
  const mEl = lam(mP.tru(mS));
  const mEc = lam(mP.nhan(P.A.cong(P.B)).chia(Ec.A.cong(Ec.B)));
  const W = lam(mP.tru(mEc));
  const mK = lam(m.cong(mEl));
  const Wev = lam(mK.tru(mBo).tru(mEc));
  const mK2 = lam(mK.tru(Wev));
  const tron = (x) => lam(m.nhan(F[x]).cong(mEl.nhan(El[x])).chia(mK));
  const K = tp3(tron('A'), tron('B'));
  const K2 = tp3(...['A', 'B'].map((x) => lam(m.nhan(F[x]).cong(mEl.nhan(El[x])).chia(mK2))));
  const nong = { ...donBay3(cN, truongHai(hN.e, hN.bo, cN.ran), K2, mK2, `Hòa tan ở ${cN.T}`), lop: cN.i };
  const lanh = { ...donBay3(cL, truongHai(hL.e, ran, cL.ran), P, mP, `Làm lạnh ở ${cL.T}`), lop: cL.i };
  const hs = lam(mS.nhan(S.tp[k]).chia(mP.nhan(P[k])));
  const [thEc] = phaTai3(cL.dn, cL.ran, Ec, cL.saiSo);
  const viet = so.viet;
  const gon = so.gon;
  const am = (x) => x.soVoi(0) < 0;
  const chuNuoc = am(W) ? `bay hơi ${viet(W.triTuyetDoi())} ${dv} nước khỏi` : W.laKhong() ? 'giữ nguyên' : `thêm ${viet(W)} ${dv} nước vào`;
  const ketQua = [
    `Mỗi lượt ${gon(m)} ${dv} nguyên liệu: thu ${viet(mS)} ${dv} ${tenS}${mBo.laKhong() ? '' : `, lọc bỏ ${viet(mBo)} ${dv} ${tenBo}`}.`,
    `Nước cái ${kyL} quay vòng ${viet(mEl)} ${dv}; dung dịch nóng ${kyN} ${viet(mEc)} ${dv}.`,
    W.laKhong() ? `Làm lạnh thẳng ${kyN} là được, không cần thêm nước.` : `Trước khi làm lạnh phải ${chuNuoc} ${kyN} (tới P) để ${tenBo} không kết tinh lẫn vào ${tenS}.`,
    ...(Wev.laKhong() ? [] : [`Để lượng nước trong vòng không đổi, lúc hòa tan nóng phải ${am(Wev) ? `thêm ${viet(Wev.triTuyetDoi())} ${dv} nước` : `bay hơi ${viet(Wev)} ${dv} nước`}.`]),
    `Mỗi lần làm lạnh chỉ ${viet(hs.nhan(100))} % lượng ${ten[k]} trong dung dịch P kết tinh ra; phần còn lại theo nước cái quay về, nên cả vòng thu hết ${ten[k]} của nguyên liệu (theo lý thuyết).`,
  ];
  const thang = thEc ? `điểm ${kyN} ${moTaTh3(cL, thEc, true)}` : `bảng ${cL.T} chưa có số liệu ở điểm ${kyN}`;
  const tron2 = (x) => `{${gon(m)} × ${gon(F[x])} + ${viet(mEl)} × ${viet(El[x])}|${viet(mK)}}`;
  const vtF = viTri3(cN, F, 'F');
  const b1 = { giai: [
    `Hòa tan ở ${cN.T}, kết tinh ở ${cL.T}. Chu trình đã chạy ổn định: nước cái ${kyL} quay về đúng thành phần và đủ lượng mỗi lượt.`,
    'Mỗi bước hệ kịp cân bằng, lọc tách hoàn toàn, tinh thể lấy ra coi như khô và không hao hụt. Đây là cách tính trong sách, thực tế còn mất mát.',
    ...vtF.giai, net(c0.du),
    `${kyN}: bão hòa cả ${tenS} và ${tenBo} ở ${cN.T}, ${vietTp(cN, Ec)}.`, `${kyL}: bão hòa cả ${tenS} và ${cL.goi(hL.bo)} ở ${cL.T}, ${vietTp(cL, El)}.`], phu: vtF.phu };
  const b2 = { giai: [
    `Trộn F với nước cái ${kyL}: điểm trộn K nằm trên đoạn F${kyL}.`,
    Wev.laKhong() ? '' : `${am(Wev) ? 'Thêm' : 'Bay hơi'} nước lúc hòa tan: điểm hệ đi trên đường qua đỉnh H₂O, từ K tới K'.`,
    `Đun tới ${cN.T}: ${tenS} tan hết, ${tenBo} còn lại ở dạng rắn và được lọc bỏ; dung dịch nóng là ${kyN}. K' nằm trên đường nối điểm ${tenBo} với ${kyN}.`,
    W.laKhong() ? '' : `${am(W) ? 'Bay hơi bớt nước' : 'Thêm nước'}: điểm hệ đi trên đường từ đỉnh H₂O qua ${kyN}, tới P.`,
    `Làm lạnh P tới ${cL.T}: ${tenS} kết tinh, nước cái là ${kyL}; P nằm trên đoạn nối điểm ${tenS} với ${kyL}.`].filter(Boolean) };
  const b3 = { giai: [
    `Đem ${kyN} xuống ${cL.T} mà không thêm bớt nước thì ${thang}.`,
    am(W) ? `Như vậy chưa thu được nhiều ${tenS} nhất: phải bay hơi bớt nước, điểm hệ đi ra xa đỉnh H₂O trên đường qua ${kyN}.`
      : W.laKhong() ? `Điểm ${kyN} đã nằm đúng trên đoạn nối ${tenS} với ${kyL}.` : `Nếu ${tenBo} cũng kết tinh thì sản phẩm bị lẫn: phải thêm nước, điểm hệ đi trên đường từ ${kyN} về đỉnh H₂O.`,
    `Dừng ở P, chỗ đường từ đỉnh H₂O qua ${kyN} cắt đoạn nối ${tenS} với ${kyL}: làm lạnh P thì chỉ ${tenS} kết tinh, nước cái vừa đúng ${kyL} để quay về hòa tan tiếp.`],
  phu: [{ ten: 'Cách tìm P', giai: ['Đặt x, y là % hai muối, viết phương trình hai đường thẳng rồi giải hệ hai ẩn.'], dong: g.dong }] };
  const b4 = gop(
    { giai: [`Chu trình ổn định thì toàn bộ ${ten[k]} trong nguyên liệu ra ở ${tenS}${mBo.laKhong() ? '' : `, toàn bộ ${ten[j]} ra ở ${tenBo}`}.`],
      dong: [`Lượng ${tenS} = ${gon(m)} × {${gon(F[k])}|${viet(S.tp[k])}} = ${viet(mS)} ${dv}`, ...(mBo.laKhong() ? [] : [`Lượng ${tenBo} = ${gon(m)} × {${gon(F[j])}|${viet(Bo.tp[j])}} = ${viet(mBo)} ${dv}`])] },
    { giai: [`Làm lạnh P ở ${cL.T}: P nằm trên đoạn nối ${tenS} với ${kyL}. Đòn bẩy đo theo %${q === 'W' ? 'H₂O' : ten[q]}: phần ${tenS} ứng với đoạn ${kyL}P.`],
      dong: [`m_{P} = m_{S} × {${so.hieu(S.tp[q], El[q])}|${so.hieu(P[q], El[q])}} = ${viet(mS)} × {${so.hieu(S.tp[q], El[q])}|${so.hieu(P[q], El[q])}} = ${viet(mP)} ${dv}`,
        `Nước cái ${kyL} = ${viet(mP)} − ${viet(mS)} = ${viet(mEl)} ${dv}`] },
    { giai: [`${W.laKhong() ? `Dung dịch nóng ${kyN}` : am(W) ? `Bay hơi ${kyN} tới P` : `Pha loãng ${kyN} tới P`}: thêm hay bớt nước thì lượng muối giữ nguyên.`],
      dong: [`Lượng ${kyN} = ${viet(mP)} × {${viet(P.A)} + ${viet(P.B)}|${viet(Ec.A)} + ${viet(Ec.B)}} = ${viet(mEc)} ${dv}`,
        am(W) ? `Nước bay hơi = ${viet(mEc)} − ${viet(mP)} = ${viet(W.triTuyetDoi())} ${dv}` : `Nước thêm = ${viet(mP)} − ${viet(mEc)} = ${viet(W)} ${dv}`] },
    { giai: [`Hòa tan nóng ở ${cN.T}: K là điểm trộn F với ${kyL}, K' là điểm sau khi ${am(Wev) ? 'thêm' : 'bay hơi'} nước (${vietTp(cN, K2)}).`],
      dong: [`Lượng K = ${gon(m)} + ${viet(mEl)} = ${viet(mK)} ${dv}`, ...['A', 'B'].map((x) => `%${ten[x]} của K = ${tron2(x)} = ${viet(K[x])}`),
        am(Wev) ? `Nước thêm = ${viet(mBo)} + ${viet(mEc)} − ${viet(mK)} = ${viet(Wev.triTuyetDoi())} ${dv}` : `Nước bay hơi = ${viet(mK)} − ${viet(mBo)} − ${viet(mEc)} = ${viet(Wev)} ${dv}`] },
    { giai: ['Thử lại hai lần chia pha bằng quy tắc đòn bẩy:'] }, phanDonBay(cN, nong, `K' (${cN.T})`), phanDonBay(cL, lanh, `P (${cL.T})`));
  const nuocRa = lam(Wev.tru(W));
  const cheo = kiemCheo(cL,
    { ten: 'Cả vòng: nguyên liệu vào, sản phẩm và nước ra', an: [{ ky: 'x', ten: `lượng ${tenS} thu được`, donBay: mS },
      ...(F[j].laKhong() ? [] : [{ ky: 'y', ten: `lượng ${tenBo} lọc bỏ`, donBay: mBo }]), { ky: 'z', ten: 'lượng nước ra khỏi vòng (bay hơi trừ nước thêm)', donBay: nuocRa }],
    dong: [{ m, tp: F, vao: true }, { ky: 'x', tp: S.tp }, ...(F[j].laKhong() ? [] : [{ ky: 'y', tp: Bo.tp }]), { ky: 'z', tp: NUOC3 }] },
    { ten: `${W.laKhong() ? 'Làm lạnh' : am(W) ? 'Bay hơi rồi làm lạnh' : 'Pha loãng rồi làm lạnh'} (biết lượng ${tenS})`,
      an: [{ ky: 'u', ten: `lượng dung dịch nóng ${kyN}`, donBay: mEc }, { ky: 'v', ten: 'lượng nước thêm trước khi làm lạnh (âm là bay hơi)', donBay: W },
        { ky: 'w', ten: `lượng nước cái ${kyL}`, donBay: mEl }],
      dong: [{ ky: 'u', tp: Ec, vao: true }, { ky: 'v', tp: NUOC3, vao: true }, { m: mS, tp: S.tp }, { ky: 'w', tp: El }] },
    { ten: `Hòa tan nóng (biết lượng nước cái ${kyL})`,
      an: [...(F[j].laKhong() ? [] : [{ ky: 'y', ten: `lượng ${tenBo} lọc bỏ`, donBay: mBo }]), { ky: 'u', ten: `lượng dung dịch nóng ${kyN}`, donBay: mEc },
        { ky: 't', ten: 'lượng nước bay hơi lúc hòa tan (âm là thêm)', donBay: Wev }],
      dong: [{ m, tp: F, vao: true }, { m: mEl, tp: El, vao: true }, ...(F[j].laKhong() ? [] : [{ ky: 'y', tp: Bo.tp }]), { ky: 'u', tp: Ec }, { ky: 't', tp: NUOC3 }] });
  const dong = (ky, tp, mm, ghi) => [ky, tp ? viet(tp.A) : '', tp ? viet(tp.B) : '', viet(mm), ghi];
  const dienBien = { cot: ['Dòng', `% ${ten.A}`, `% ${ten.B}`, `Lượng, ${dv}`, 'Ghi chú'], hang: [
    dong('F', F, m, 'Nguyên liệu vào'), dong(kyL, El, mEl, 'Nước cái quay về, đun nóng'), dong('K', K, mK, 'Hỗn hợp nóng'),
    ...(Wev.laKhong() ? [] : [dong('H₂O', null, Wev.triTuyetDoi(), am(Wev) ? 'Nước thêm lúc hòa tan' : 'Nước bay hơi lúc hòa tan')]),
    ...(mBo.laKhong() ? [] : [dong(tenBo, Bo.tp, mBo, `Lọc bỏ ở ${cN.T}`)]), dong(kyN, Ec, mEc, 'Dung dịch nóng'),
    ...(W.laKhong() ? [] : [dong('H₂O', null, W.triTuyetDoi(), am(W) ? 'Nước bay hơi trước khi làm lạnh' : 'Nước thêm trước khi làm lạnh')]),
    dong('P', P, mP, `Đem làm lạnh tới ${cL.T}`), dong(tenS, S.tp, mS, 'Sản phẩm'), dong(kyL, El, mEl, 'Nước cái, quay về đầu vòng')] };
  return {
    de: deBai, ketQua,
    buoc: namBuoc(b1, b2, b3, b4, { giai: ketQua }),
    kiemCheo: cheo, dienBien,
    hinh: { diem: [{ ky: 'F', tp: F, vai: 'dau' }, { ky: kyL, tp: El, vai: 'phu' }, { ky: 'K', tp: K, vai: 'tam' }, { ky: 'K\'', tp: K2, vai: 'su-kien' },
      { ky: kyN, tp: Ec, vai: 'su-kien' }, { ky: 'P', tp: P, vai: 'cuoi' }],
    mui: [[0, 2], [1, 2], ...(Wev.laKhong() ? [] : [[2, 3]]), [3, 4], [4, 5], [5, 1]] },
    donBay: [nong, lanh].filter((x) => x.kq),
  };
}
