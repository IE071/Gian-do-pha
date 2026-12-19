// Dạng bài 3 cấu tử dùng cả hai nhiệt độ của giản đồ: đổi nhiệt độ khi điểm hệ đứng yên,
// chu trình tách hai muối bằng hai nhiệt độ có nước cái quay vòng (cách tính trong sách, ghi rõ giả thiết).
import { PhanSo } from './phan-so.js';
import { vietNguyen } from './lam-tron.js';
import { phaTai3 } from './pha-3ct.js';
import { KHOA_NUOC } from './vung.js';
import { tenPha } from './mo-ta.js';
import { kiemLuong, sai } from './bai-2ct.js';
import { chiSo } from './bai-chung.js';
import { tp3 } from './duong-3ct.js';
import { donBay3, giao3, keLuong3, khongCoSo3, kiemTp3, moTaTh3, NUOC3, taoBoi3, TT3, vietTp } from './bai-3ct.js';

const CAN_HAI = 'Dạng này cần hai nhiệt độ: chọn thêm bảng nhiệt độ thứ hai cho giản đồ (phần chồng hai nhiệt độ) rồi giải lại.';
const ranTrong = (x) => (x?.kq?.pha || []).filter((p) => p.loai === 'R');
const tenRan = (cs, k) => (k === KHOA_NUOC ? 'nước đá' : tenPha(cs.find((x) => x.ran.has(k)).lop, k));
const net = (du) => `Trên hình, bảng ${vietNguyen(du.lop[0].nhietDo)} °C vẽ nét liền, bảng ${vietNguyen(du.lop[1].nhietDo)} °C vẽ nét đứt.`;

/** Đổi từ nhiệt độ của c sang nhiệt độ còn lại: điểm hệ đứng yên, so các pha và lượng ở hai nhiệt độ. */
export function doiNhietDo3(c, { m, a, b }) {
  if (c.du.lop.length < 2) return sai(CAN_HAI);
  const loi = [kiemLuong(m), kiemTp3(c, a, b)].filter(Boolean);
  if (loi.length) return sai(...loi);
  const c2 = taoBoi3(c.du, 1 - c.i, c.tuy);
  const M = tp3(a, b);
  const [x1, x2] = [c, c2].map((x) => {
    const [th] = phaTai3(x.dn, x.ran, M, x.saiSo);
    return th ? { ...donBay3(x, th, M, m, `Ở ${x.T}`), lop: x.i } : null;
  });
  if (!x1) return sai(khongCoSo3(c, 'Điểm hệ'));
  if (!x2) return sai(khongCoSo3(c2, 'Điểm hệ'));
  const { so, dv } = c;
  const doi = [];
  if (x1.kq && x2.kq) {
    for (const k of new Set([...ranTrong(x1), ...ranTrong(x2)].map((p) => p.khoa))) {
      const [u, v] = [x1, x2].map((x) => ranTrong(x).find((p) => p.khoa === k)?.m || PhanSo.KHONG);
      const ten = tenRan([c, c2], k);
      const d = v.tru(u);
      if (u.laKhong()) doi.push(`${ten} bắt đầu kết tinh, được ${so.viet(v)} ${dv}`);
      else if (v.laKhong()) doi.push(`${ten} tan hết (${so.viet(u)} ${dv})`);
      else if (d.soVoi(0) > 0) doi.push(`${ten} kết tinh thêm ${so.viet(d)} ${dv}`);
      else if (d.soVoi(0) < 0) doi.push(`${ten} tan bớt ${so.viet(d.triTuyetDoi())} ${dv}`);
      else doi.push(`lượng ${ten} không đổi`);
    }
  }
  const ke = (x, cx) => `Ở ${cx.T}: ${TT3[x.th.loai].toLowerCase()}, ${keLuong3(cx, x)}.`;
  const tong = !x1.kq || !x2.kq ? 'Có một nhiệt độ chỉ còn chất rắn mà bảng không cho biết là những chất nào, nên không so được lượng.'
    : doi.length ? `Từ ${c.T} sang ${c2.T}: ${doi.join('; ')}.` : `Ở cả hai nhiệt độ đều không có chất rắn nào.`;
  return {
    ketQua: [ke(x1, c), ke(x2, c2), tong],
    buoc: [{ ten: 'Điểm hệ đứng yên, vùng pha đổi', dong: [], giai: [
      'Đổi nhiệt độ mà không thêm, bớt chất nào thì thành phần cả hệ giữ nguyên: điểm M đứng yên trên tam giác.',
      `Chỉ có các đường bão hòa dời đi theo nhiệt độ, nên M có thể nằm ở vùng khác. ${net(c.du)}`,
      `Ở ${c.T} M ${moTaTh3(c, x1.th, true)}.`, `Ở ${c2.T} M ${moTaTh3(c2, x2.th, true)}.`,
      'Lượng từng pha ở mỗi nhiệt độ tính bằng quy tắc đòn bẩy trên giản đồ của nhiệt độ đó, xem phần đòn bẩy ở dưới.'] }],
    dienBien: null, hinh: { diem: [{ ky: 'M', tp: M, vai: 'cuoi' }], mui: [] },
    donBay: [x1, x2].filter((x) => x.kq), cuoi: { tp: M },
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
export function chuTrinh3(c0, { m, a, b, ran }) {
  if (c0.du.lop.length < 2) return sai(CAN_HAI);
  const loi = [kiemLuong(m, 'Lượng nguyên liệu'), kiemTp3(c0, a, b, 'Nguyên liệu')].filter(Boolean);
  if (loi.length) return sai(...loi);
  const [cN, cL] = [0, 1].map((i) => taoBoi3(c0.du, i, c0.tuy)).sort((x, y) => Number(y.lop.nhietDo) - Number(x.lop.nhietDo));
  const cs = [cN, cL];
  const S = cN.ran.get(ran) || cL.ran.get(ran);
  if (!S || ran === KHOA_NUOC) return sai('Chưa chọn muối cần thu.');
  const tenS = tenRan(cs, ran);
  const k = S.tp.A.laKhong() ? 'B' : 'A';
  const j = k === 'A' ? 'B' : 'A';
  const { so, dv, ten } = cL;
  if (!S.tp[j].laKhong()) return sai(`${tenS} có cả hai muối. Ở đây chỉ tính chu trình tách riêng hai muối.`);
  const F = tp3(a, b);
  if (F[k].laKhong()) return sai(`Nguyên liệu không có ${ten[k]}.`);
  const [hN, hL] = [cN, cL].map((x) => diemHai(x, ran, k));
  for (const [h, x] of [[hN, cN], [hL, cL]]) {
    if (!h) return sai(`Bảng ${x.T} không có điểm bão hòa cùng lúc ${tenS} và một muối chỉ chứa ${ten[j]}, nên không dựng được chu trình.`);
  }
  const kyN = `E${chiSo(vietNguyen(cN.lop.nhietDo))}`;
  const kyL = `E${chiSo(vietNguyen(cL.lop.nhietDo))}`;
  const [Ec, El] = [hN.e.tp, hL.e.tp];
  const Bo = cN.ran.get(hN.bo);
  const tenBo = tenPha(cN.lop, hN.bo);
  const lam = so.lam;
  // Điểm P: dung dịch nóng thêm (hoặc bớt) nước cho tới đường nối muối cần thu với Eₗ
  const g = giao3(cL, [`Đường từ đỉnh H₂O qua ${kyN}`, NUOC3, Ec], [`Đường nối ${tenS} và ${kyL}`, S.tp, El], 'P');
  const q = ['A', 'B', 'W'].reduce((u, v) => (S.tp[v].tru(El[v]).triTuyetDoi().soVoi(S.tp[u].tru(El[u]).triTuyetDoi()) > 0 ? v : u));
  const P = g?.tp;
  const u = P && P[q].tru(El[q]).chia(S.tp[q].tru(El[q]));
  if (!P || u.soVoi(0) <= 0 || u.soVoi(1) >= 0 || P.A.cong(P.B).laKhong()) {
    return sai(`Ở ${cL.T}, đường từ đỉnh H₂O qua ${kyN} không cắt đoạn nối ${tenS} với ${kyL}: thêm hay bớt nước rồi làm lạnh dung dịch ${kyN} đều không cho riêng ${tenS} và nước cái ${kyL}.`,
      `Chu trình này không tách được ${tenS} ở hai nhiệt độ đã chọn. Thường phải chọn muối tan nhiều hơn hẳn khi nóng.`);
  }
  // Lượng, tính ngược từ sản phẩm vì chu trình đã ổn định
  const mS = lam(m.nhan(F[k]).chia(S.tp[k]));
  const mBo = F[j].laKhong() ? PhanSo.KHONG : lam(m.nhan(F[j]).chia(Bo.tp[j]));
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
  const thapHon = (x) => x.soVoi(0) < 0;
  const chuNuoc = thapHon(W) ? `bay hơi ${viet(W.triTuyetDoi())} ${dv} nước khỏi` : W.laKhong() ? 'giữ nguyên' : `thêm ${viet(W)} ${dv} nước vào`;
  const ketQua = [
    `Mỗi lượt ${gon(m)} ${dv} nguyên liệu: thu ${viet(mS)} ${dv} ${tenS}${mBo.laKhong() ? '' : `, lọc bỏ ${viet(mBo)} ${dv} ${tenBo}`}.`,
    `Nước cái ${kyL} quay vòng ${viet(mEl)} ${dv}; dung dịch nóng ${kyN} ${viet(mEc)} ${dv}.`,
    W.laKhong() ? `Làm lạnh thẳng ${kyN} là được, không cần thêm nước.` : `Trước khi làm lạnh phải ${chuNuoc} ${kyN} (tới P) để ${tenBo} không kết tinh lẫn vào ${tenS}.`,
    ...(Wev.laKhong() ? [] : [`Để lượng nước trong vòng không đổi, lúc hòa tan nóng phải ${thapHon(Wev) ? `thêm ${viet(Wev.triTuyetDoi())} ${dv} nước` : `bay hơi ${viet(Wev)} ${dv} nước`}.`]),
    `Mỗi lần làm lạnh chỉ ${viet(hs.nhan(100))} % lượng ${ten[k]} trong dung dịch P kết tinh ra; phần còn lại theo nước cái quay về, nên cả vòng thu hết ${ten[k]} của nguyên liệu (theo lý thuyết).`,
  ];
  const thang = thEc ? `điểm ${kyN} ${moTaTh3(cL, thEc, true)}` : `bảng ${cL.T} chưa có số liệu ở điểm ${kyN}`;
  const tron2 = (x) => `{${gon(m)} × ${gon(F[x])} + ${viet(mEl)} × ${viet(El[x])}|${viet(mK)}}`;
  const dongK = ['A', 'B'].map((x) => `%${ten[x]} của K = ${tron2(x)} = ${viet(K[x])}`);
  const canBang = ['A', 'B'].map((x) => {
    const vao = lam(m.nhan(F[x]).cong(mEl.nhan(El[x])).chia(100));
    const ra = lam(mBo.nhan(Bo.tp[x]).cong(mEc.nhan(Ec[x])).chia(100));
    return `${ten[x]}: vào ${viet(vao)} ${dv}, ra ${viet(ra)} ${dv}${vao.soVoi(ra) === 0 ? '' : ` (lệch ${viet(ra.tru(vao).triTuyetDoi())} do làm tròn)`}`;
  });
  const buoc = [
    { ten: 'Giả thiết của chu trình', dong: [], giai: [
      `Hòa tan ở ${cN.T}, kết tinh ở ${cL.T}. Chu trình đã chạy ổn định: nước cái ${kyL} quay về đúng thành phần và đủ lượng mỗi lượt.`,
      'Mỗi bước hệ kịp cân bằng, lọc tách hoàn toàn, tinh thể lấy ra coi như khô và không hao hụt. Đây là cách tính trong sách, thực tế còn mất mát.',
      `Nguyên liệu F: ${vietTp(cL, F, true)}. ${net(c0.du)}`] },
    { ten: 'Hai dung dịch bão hòa cả hai muối', dong: [], giai: [
      `${kyN}: bão hòa cả ${tenS} và ${tenBo} ở ${cN.T}, ${vietTp(cN, Ec)}.`, `${kyL}: bão hòa cả ${tenS} và ${tenPha(cL.lop, hL.bo)} ở ${cL.T}, ${vietTp(cL, El)}.`] },
    { ten: W.laKhong() ? 'Làm lạnh thẳng dung dịch nóng' : thapHon(W) ? 'Vì sao bay hơi bớt nước trước khi làm lạnh' : 'Vì sao pha loãng trước rồi mới làm lạnh', dong: g.dong, giai: [
      `Đem ${kyN} xuống ${cL.T} mà không thêm bớt nước thì ${thang}.`,
      thapHon(W) ? `Như vậy chưa thu được nhiều ${tenS} nhất. Bay hơi bớt nước, điểm hệ đi ra xa đỉnh H₂O trên đường qua ${kyN}.`
        : `Nếu ${tenBo} cũng kết tinh thì sản phẩm bị lẫn. Thêm nước, điểm hệ đi trên đường từ ${kyN} về đỉnh H₂O.`,
      `Dừng ở P trên đoạn nối ${tenS} với ${kyL}: làm lạnh P thì chỉ ${tenS} kết tinh, nước cái vừa đúng ${kyL} để quay về hòa tan tiếp.`] },
    { ten: 'Lượng sản phẩm', giai: [`Chu trình ổn định thì toàn bộ ${ten[k]} trong nguyên liệu ra ở ${tenS}${mBo.laKhong() ? '' : `, toàn bộ ${ten[j]} ra ở ${tenBo}`}.`],
      dong: [`Lượng ${tenS} = ${gon(m)} × {${gon(F[k])}|${viet(S.tp[k])}} = ${viet(mS)} ${dv}`, ...(mBo.laKhong() ? [] : [`Lượng ${tenBo} = ${gon(m)} × {${gon(F[j])}|${viet(Bo.tp[j])}} = ${viet(mBo)} ${dv}`])] },
    { ten: `Làm lạnh P ở ${cL.T}`, giai: [`P nằm trên đoạn nối ${tenS} với ${kyL}, dùng đòn bẩy theo %${q === 'W' ? 'H₂O' : ten[q]}: phần ${tenS} bằng ${kyL}P chia cho đoạn ${kyL}–${tenS}.`],
      dong: [`Lượng P = ${viet(mS)} × {${so.hieu(S.tp[q], El[q])}|${so.hieu(P[q], El[q])}} = ${viet(mP)} ${dv}`, `Lượng nước cái ${kyL} = ${viet(mP)} − ${viet(mS)} = ${viet(mEl)} ${dv}`] },
    { ten: W.laKhong() ? `Dung dịch nóng ${kyN}` : thapHon(W) ? `Bay hơi ${kyN} tới P` : `Pha loãng ${kyN} tới P`, giai: ['Thêm hay bớt nước thì lượng muối giữ nguyên.'],
      dong: [`Lượng ${kyN} = ${viet(mP)} × {${viet(P.A)} + ${viet(P.B)}|${viet(Ec.A)} + ${viet(Ec.B)}} = ${viet(mEc)} ${dv}`,
        thapHon(W) ? `Nước bay hơi = ${viet(mEc)} − ${viet(mP)} = ${viet(W.triTuyetDoi())} ${dv}` : `Nước thêm = ${viet(mP)} − ${viet(mEc)} = ${viet(W)} ${dv}`] },
    { ten: `Hòa tan nóng ở ${cN.T}`, giai: [
      `Trộn F với nước cái ${kyL} rồi đun tới ${cN.T}: ${tenS} tan hết, ${tenBo} còn lại ở dạng rắn và được lọc bỏ; dung dịch nóng là ${kyN}.`,
      `K là điểm trộn trước khi ${thapHon(Wev) ? 'thêm' : 'bay hơi'} nước, K' là điểm sau đó: K' nằm trên đường nối ${tenBo} với ${kyN} (${vietTp(cN, K2)}).`],
      dong: [`Lượng K = ${gon(m)} + ${viet(mEl)} = ${viet(mK)} ${dv}`, ...dongK,
        thapHon(Wev) ? `Nước thêm = ${viet(mBo)} + ${viet(mEc)} − ${viet(mK)} = ${viet(Wev.triTuyetDoi())} ${dv}`
          : `Nước bay hơi = ${viet(mK)} − ${viet(mBo)} − ${viet(mEc)} = ${viet(Wev)} ${dv}`] },
    { ten: 'Kiểm tra cân bằng muối ở bước hòa tan', giai: ['Vào: nguyên liệu và nước cái. Ra: muối lọc bỏ và dung dịch nóng.'], dong: canBang },
  ];
  const dong = (ky, tp, mm, ghi) => [ky, tp ? viet(tp.A) : '', tp ? viet(tp.B) : '', viet(mm), ghi];
  const dienBien = { cot: ['Dòng', `% ${ten.A}`, `% ${ten.B}`, `Lượng, ${dv}`, 'Ghi chú'], hang: [
    dong('F', F, m, 'Nguyên liệu vào'), dong(kyL, El, mEl, 'Nước cái quay về, đun nóng'), dong('K', K, mK, 'Hỗn hợp nóng'),
    ...(Wev.laKhong() ? [] : [dong('H₂O', null, Wev.triTuyetDoi(), thapHon(Wev) ? 'Nước thêm lúc hòa tan' : 'Nước bay hơi lúc hòa tan')]),
    ...(mBo.laKhong() ? [] : [dong(tenBo, Bo.tp, mBo, `Lọc bỏ ở ${cN.T}`)]), dong(kyN, Ec, mEc, 'Dung dịch nóng'),
    ...(W.laKhong() ? [] : [dong('H₂O', null, W.triTuyetDoi(), thapHon(W) ? 'Nước bay hơi trước khi làm lạnh' : 'Nước thêm trước khi làm lạnh')]),
    dong('P', P, mP, `Đem làm lạnh tới ${cL.T}`), dong(tenS, S.tp, mS, 'Sản phẩm'), dong(kyL, El, mEl, 'Nước cái, quay về đầu vòng')] };
  return {
    ketQua, buoc, dienBien,
    hinh: { diem: [{ ky: 'F', tp: F, vai: 'dau' }, { ky: kyL, tp: El, vai: 'phu' }, { ky: 'K', tp: K, vai: 'tam' }, { ky: 'K\'', tp: K2, vai: 'su-kien' },
      { ky: kyN, tp: Ec, vai: 'su-kien' }, { ky: 'P', tp: P, vai: 'cuoi' }],
    mui: [[0, 2], [1, 2], ...(Wev.laKhong() ? [] : [[2, 3]]), [3, 4], [4, 5], [5, 1]] },
    donBay: [nong, lanh].filter((x) => x.kq), cuoi: { tp: P },
  };
}
