// Dạng 21 (quy đổi muối ngậm nước, muối kép với muối khan và nước kết tinh) và dạng 22 (tìm công thức muối ngậm nước),
// dùng chung cho hệ 2 và 3 cấu tử. Tính từ công thức hóa học và bộ nguyên tử khối đang dùng, không cần bảng độ tan;
// riêng cách bã ướt (Schreinemakers) dùng thành phần dung dịch và bã ướt đề cho. Lời giải 5 bước, có kiểm tra chéo.
import { PhanSo } from './phan-so.js';
import { hienCongThuc, khaiTrien, khoaChat, khoiLuongMol } from './cong-thuc.js';
import { KHOA_NUOC } from './vung.js';
import { hoaDau } from './bai-chung.js';
import { kiemLuong } from './bai-2ct.js';
import { kiemCheo } from './kiem-cheo.js';
import { namBuoc, tenDayDu } from './nam-buoc.js';
import { tp3 } from './duong-3ct.js';
import { giao3, kiemTp3, NUOC3, vietTp } from './bai-3ct.js';
import { lechTp } from './bai-giu-nhiet.js';

const KHONG = PhanSo.KHONG;
const TRAM = PhanSo.TRAM;
const kd = (de, ...ly) => ({ de, khongDuoc: ly.filter(Boolean) });
const laBa = (c) => !!c.du;
const THIEU_NTK = 'Hãy điền nguyên tử khối còn thiếu ở phần cài đặt rồi giải lại.';
/** Thành phần của một cấu tử nguyên chất. */
const thuan = (k) => ({ A: k === 'A' ? TRAM : KHONG, B: k === 'B' ? TRAM : KHONG, W: k === 'W' ? TRAM : KHONG });
/** Các cấu tử của hệ: [{ k, ten, congThuc }]. */
const cauTu = (c) => c.chatDB.map(({ k, ten }) => ({ k, ten, congThuc: k === 'W' ? 'H2O' : laBa(c) ? c.du.chat[k].congThuc : c.lop.muoi }));
/** Các nhiệt độ của hệ (3 cấu tử có thể có hai bảng). */
const cacLop = (c) => (laBa(c) ? [c.lop, ...c.du.lop] : [c.lop]);

/** Chất rắn khoa và tên đầy đủ của nó; hệ 3 cấu tử tìm ở mọi nhiệt độ của giản đồ. */
function timRan(c, khoa) {
  const lop = cacLop(c).find((l) => l.ran.has(khoa));
  return lop ? { r: lop.ran.get(khoa), goi: tenDayDu(lop, khoa) } : null;
}

/** Chất rắn quy đổi được: muối ngậm nước hoặc muối kép (không kể nước đá và muối khan chỉ có một muối). */
export function ranQuyDoi(c) {
  const thay = new Map();
  for (const l of cacLop(c)) {
    for (const [khoa, r] of l.ran) {
      if (khoa === KHOA_NUOC || thay.has(khoa)) continue;
      if (r.tp.W.soVoi(0) > 0 || (!r.tp.A.laKhong() && !r.tp.B.laKhong())) thay.set(khoa, { khoa, ten: tenDayDu(l, khoa) });
    }
  }
  return [...thay.values()];
}
/** Đề cho lượng của cái gì: chính chất rắn, một muối khan, hay nước kết tinh. */
export const bietQuyDoi = (c) => [['ran', 'Chính chất rắn đó'], ...c.chatDB.map(({ k, ten }) => [k, k === 'W' ? 'Nước kết tinh' : `${ten} khan`])];
/** Muối của tinh thể (hệ 3 cấu tử). */
export const muoiChon = (c) => [['A', c.ten.A], ['B', c.ten.B]];
export const CACH_CONG_THUC = [['phan-tram', 'Từ % nước trong tinh thể'], ['ba-uot', 'Từ dung dịch bão hòa và bã ướt (Schreinemakers)']];

/** Khối lượng mol theo bộ nguyên tử khối của hệ: { M } hoặc { loi }. */
function molCua(c, congThuc) {
  try {
    return { M: khoiLuongMol(congThuc, c.lop.bo) };
  } catch (e) {
    return { loi: `${e.message}. ${THIEU_NTK}` };
  }
}
/** "142 + 10 × 18" */
const vietTong = (so, phan) => phan.map((x) => (x.n.soVoi(1) === 0 ? so.gon(x.M) : `${so.gon(x.n)} × ${so.gon(x.M)}`)).join(' + ');

/** Một mol chất rắn gồm bao nhiêu mol mỗi cấu tử: { phan: [{ k, ten, congThuc, n, M, khoi, f (% khối lượng) }], MR } hoặc { loi }. */
function phanMol(c, r) {
  const ct = cauTu(c);
  const mol = khaiTrien(r.congThuc, ct.map((x) => x.congThuc));
  if (!mol) return { loi: `${hienCongThuc(r.congThuc)} không tạo được từ các cấu tử của hệ.` };
  const phan = [];
  for (const [i, x] of ct.entries()) {
    if (mol[i].laKhong()) continue;
    const { M, loi } = molCua(c, x.congThuc);
    if (loi) return { loi };
    phan.push({ ...x, n: mol[i], M, khoi: mol[i].nhan(M) });
  }
  const MR = phan.reduce((s, x) => s.cong(x.khoi), KHONG);
  for (const x of phan) x.f = x.khoi.nhan(100).chia(MR);
  return { phan, MR };
}

/** Điểm chất rắn nằm ở đâu trên giản đồ (câu cho bước 1). */
function viTriRan(c, tp, ky) {
  const { so } = c;
  if (!laBa(c)) return `Trên giản đồ, ${ky} là vạch thẳng đứng ở ${so.viet(tp.A)} % ${c.muoi}; nước ở 0 % (trục bên trái), ${c.muoi} khan ở 100 %.`;
  const { ten } = c;
  const cho = tp.W.laKhong() ? `nằm trên cạnh ${ten.A}–${ten.B}` : tp.A.laKhong() ? `nằm trên cạnh H₂O – ${ten.B}` : tp.B.laKhong() ? `nằm trên cạnh H₂O – ${ten.A}` : 'nằm bên trong tam giác';
  return `Trên tam giác, ${ky} là điểm ${vietTp(c, tp)}, ${so.viet(tp.W)} % H₂O: ${cho}.`;
}

/** Dạng 21: quy đổi giữa chất rắn (muối ngậm nước, muối kép) và các muối khan, nước kết tinh của nó. biet: đề cho lượng của cái gì. */
export function quyDoi(c, { ran, biet = 'ran', m }) {
  const { so, dv } = c;
  const tim = ran && ran !== KHOA_NUOC ? timRan(c, ran) : null;
  const goi = tim?.goi || 'chất rắn';
  const tenK = (k) => (k === 'W' ? 'nước kết tinh' : `${c.chatDB.find((x) => x.k === k)?.ten || ''} khan`);
  const deBai = biet === 'ran'
    ? `Có ${so.gon(m)} ${dv} ${goi}. Quy ra thì được bao nhiêu ${dv} muối khan và bao nhiêu ${dv} nước kết tinh?`
    : `Cần bao nhiêu ${dv} ${goi} để có ${so.gon(m)} ${dv} ${tenK(biet)}? Lượng đó kèm theo bao nhiêu ${dv} mỗi phần còn lại?`;
  if (!tim) return kd(deBai, 'Chọn một muối ngậm nước hoặc muối kép.');
  const { r } = tim;
  if (r.tp.W.laKhong() && (r.tp.A.laKhong() || r.tp.B.laKhong())) return kd(deBai, `${hoaDau(goi)} là muối khan, không có nước kết tinh hay muối nào khác để quy đổi.`);
  const loi = kiemLuong(m, 'Lượng đề cho');
  if (loi) return kd(deBai, loi);
  const pm = phanMol(c, r);
  if (pm.loi) return kd(deBai, pm.loi);
  const { phan, MR } = pm;
  const coBiet = biet === 'ran' ? null : phan.find((x) => x.k === biet);
  if (biet !== 'ran' && !coBiet) return kd(deBai, `${hoaDau(goi)} không chứa ${tenK(biet)}.`);
  const { lam, viet, gon } = so;
  const ct = hienCongThuc(r.congThuc);
  const mR = coBiet ? lam(m.nhan(MR).chia(coBiet.khoi)) : m;
  for (const x of phan) {
    x.m = x === coBiet ? m : lam(mR.nhan(x.khoi).chia(MR));
    x.ky = x.k === 'W' ? 'W' : x.k === 'A' ? 'X' : 'Y';
  }
  const nuoc = phan.find((x) => x.k === 'W');
  const muoi = phan.filter((x) => x.k !== 'W');
  const coNuoc = !!nuoc;
  const mK = lam(muoi.reduce((s, x) => s.cong(x.m), KHONG));
  const kh = muoi.length > 1 ? 'K' : `${muoi[0].ten} khan (K)`;
  const ketCau = `${viet(mR)} ${dv} ${goi} gồm ${phan.map((x) => `${viet(x.m)} ${dv} ${tenK(x.k)}`).join(' + ')}.`;
  const tpK = muoi.length > 1 ? tp3(lam(r.tp.A.nhan(100).chia(r.tp.A.cong(r.tp.B))), lam(r.tp.B.nhan(100).chia(r.tp.A.cong(r.tp.B)))) : thuan(muoi[0].k);
  const b1 = { giai: [`${hoaDau(goi)}: theo công thức, một mol ${ct} gồm ${phan.map((x) => `${gon(x.n)} mol ${x.ten}`).join(', ')}.`,
    `Tính với bộ nguyên tử khối "${c.lop.bo.ten}".`, viTriRan(c, r.tp, 'R')],
  dong: [`M(${ct}) = ${vietTong(so, phan)} = ${viet(MR)} g/mol`,
    ...phan.map((x) => `%${x.ten} = {${x.n.soVoi(1) === 0 ? gon(x.M) : `${gon(x.n)} × ${gon(x.M)}`}|${viet(MR)}} × 100 = ${viet(x.f)} %`)] };
  const b2 = { giai: coNuoc
    ? [`Quy đổi là tách ${goi} thành phần muối khan K và phần nước kết tinh. R là hỗn hợp của K và nước theo tỉ lệ cố định, nên R nằm trên đoạn nối K với ${laBa(c) ? 'đỉnh H₂O (N)' : 'điểm nước N (0 %)'}.`,
      laBa(c) ? 'Bỏ hết nước kết tinh thì điểm R đi trên đường thẳng từ đỉnh H₂O qua R, ra xa đỉnh H₂O, tới K. Muối khan ngậm nước thì đi ngược lại, từ K về phía đỉnh H₂O.'
        : `Bỏ hết nước kết tinh thì điểm đi theo đường nằm ngang từ R sang phải, tới K ở 100 % ${c.muoi}. Muối khan ngậm nước thì đi ngược lại.`]
    : [`${hoaDau(goi)} không có nước kết tinh: R nằm trên cạnh ${c.ten.A}–${c.ten.B}, là hỗn hợp của hai muối khan theo tỉ lệ cố định. Tách ra thì được hai muối ở hai đỉnh của cạnh.`] };
  const b3 = { giai: coNuoc
    ? [`Dừng ở K vì đã bỏ hết nước kết tinh, chỉ còn muối khan.${muoi.length > 1 ? ` K có ${vietTp(c, tpK)} (giữ tỉ lệ ${c.ten.A} : ${c.ten.B} của R), không có nước; K lại là hỗn hợp của ${c.ten.A} khan và ${c.ten.B} khan.` : ''}`]
    : [`Dừng ở hai đỉnh ${c.ten.A} và ${c.ten.B}: đã tách hết thành hai muối khan.`] };
  const dongLuong = coBiet
    ? [`${hoaDau(tenK(biet))} chiếm ${viet(coBiet.f)} % của R, nên m_{R} = {${gon(m)} × 100|${viet(coBiet.f)}} = ${viet(mR)} ${dv}`,
      ...phan.filter((x) => x !== coBiet).map((x) => `m_{${x.ky}} = m_{R} × {${viet(x.f)}|100} = ${viet(mR)} × {${viet(x.f)}|100} = ${viet(x.m)} ${dv}`)]
    : phan.map((x) => `m_{${x.ky}} = m_{R} × {${viet(x.f)}|100} = ${gon(mR)} × {${viet(x.f)}|100} = ${viet(x.m)} ${dv}`);
  const b4 = { giai: [coNuoc ? `R nằm giữa N và K, đòn bẩy đo theo % H₂O: phần muối khan ứng với đoạn NR (${viet(TRAM.tru(nuoc.f))} %), phần nước ứng với đoạn RK (${viet(nuoc.f)} %). Vì vậy mỗi phần bằng lượng R nhân với % của phần đó.`
    : 'Mỗi muối khan bằng lượng R nhân với % của muối đó trong R.', `Ký hiệu: ${phan.map((x) => `${x.ky} là ${tenK(x.k)}`).join(', ')}.`],
  dong: [...dongLuong, ...(coNuoc && muoi.length > 1 ? [`Muối khan K = ${muoi.map((x) => viet(x.m)).join(' + ')} = ${viet(mK)} ${dv}`] : [])] };
  const cheo = kiemCheo(c, {
    an: [...(coBiet ? [{ ky: 'R', ten: `lượng ${goi}`, donBay: mR }] : []), ...phan.filter((x) => x !== coBiet).map((x) => ({ ky: x.ky, ten: `lượng ${tenK(x.k)}`, donBay: x.m }))],
    dong: [coBiet ? { ky: 'R', tp: r.tp, vao: true } : { m: mR, tp: r.tp, vao: true },
      ...phan.map((x) => (x === coBiet ? { m, tp: thuan(x.k), vao: false } : { ky: x.ky, tp: thuan(x.k), vao: false }))],
  });
  return {
    de: deBai,
    ketQua: [ketCau],
    buoc: namBuoc(b1, b2, b3, b4, { giai: [ketCau, ...(coNuoc && muoi.length > 1 ? [`Phần muối khan là ${viet(mK)} ${dv}.`] : [])] }),
    kiemCheo: cheo,
    dienBien: null,
    hinh: laBa(c) ? { diem: [{ ky: 'R', tp: r.tp, vai: 'dau' }, ...(coNuoc ? [{ ky: 'K', tp: tpK, vai: 'cuoi' }] : [])], mui: coNuoc ? [[0, 1]] : [] } : { diem: [], mui: [] },
    donBay: [],
  };
}

/** Số gần n: số nguyên (lệch không quá 0,2) hoặc nửa nguyên (lệch không quá 0,1); không gần thì null. */
function soGon(n) {
  const v = n.so();
  const nguyen = Math.round(v);
  if (Math.abs(v - nguyen) <= 0.2) return PhanSo.tao(nguyen);
  const nua = Math.round(v * 2) / 2;
  return Math.abs(v - nua) <= 0.1 ? PhanSo.tao(String(nua)) : null;
}
/** Công thức ghép từ số mol mỗi phần: [[công thức, hệ số]], hệ số 1 bỏ đi. Trả về chuỗi gõ được (để tìm trong bảng). */
const ghepCongThuc = (ds) => ds.filter(([, n]) => !n.laKhong()).map(([ct, n]) => `${n.soVoi(1) === 0 ? '' : String(n.so())}${ct}`).join('·');
/** Công thức tìm được có trong bảng không: câu nói tên nó trong bảng, hoặc rỗng. */
function trongBang(c, ct) {
  try {
    const tim = timRan(c, khoaChat(ct));
    return tim ? ` Chất này có trong bảng số liệu: ${tim.goi}.` : '';
  } catch {
    return '';
  }
}

/** Dạng 22, cách 1: từ % nước trong tinh thể muối ngậm nước của muối k. */
function tuPhanTram(c, k, xW) {
  const { so } = c;
  const ct = cauTu(c);
  const s = ct.find((x) => x.k === k);
  const ctS = hienCongThuc(s.congThuc);
  const deBai = `Tinh thể muối ngậm nước của ${ctS} chứa ${so.gon(xW)} % H₂O theo khối lượng. Tìm công thức của tinh thể (dạng ${ctS}·nH₂O).`;
  if (xW.soVoi(0) <= 0 || xW.soVoi(100) >= 0) return kd(deBai, '% nước trong tinh thể phải lớn hơn 0 và nhỏ hơn 100.');
  const [ms, mw] = [molCua(c, s.congThuc), molCua(c, 'H2O')];
  if (ms.loi || mw.loi) return kd(deBai, ms.loi || mw.loi);
  const [Ms, Mw] = [ms.M, mw.M];
  const { lam, viet, gon } = so;
  const xS = TRAM.tru(xW);
  const n = lam(xW.nhan(Ms).chia(xS.nhan(Mw)));
  const nT = soGon(n);
  if (!nT || nT.laKhong()) {
    return kd(deBai, `Tính ra n = {${gon(xW)} × ${gon(Ms)}|${gon(xS)} × ${gon(Mw)}} = ${viet(n)}, không gần số nguyên hay nửa nguyên nào${nT ? ' (gần 0: chỉ là muối khan còn ẩm)' : ''}.`,
      'Hãy kiểm tra lại % nước, muối của tinh thể, hoặc bộ nguyên tử khối đang dùng.');
  }
  const tho = ghepCongThuc([[s.congThuc, PhanSo.MOT], ['H2O', nT]]);
  const cong = hienCongThuc(tho);
  const xW2 = lam(nT.nhan(Mw).nhan(100).chia(Ms.cong(nT.nhan(Mw))));
  const lech = xW2.tru(xW).triTuyetDoi();
  const tpR = { A: k === 'A' ? xS : KHONG, B: k === 'B' ? xS : KHONG, W: xW };
  const N = laBa(c) ? 'đỉnh H₂O (N)' : 'điểm nước N (0 %)';
  const ket = [`n = ${viet(n)} ≈ ${gon(nT)} nên công thức của tinh thể là ${cong}.${trongBang(c, tho)}`,
    `Thử lại: % H₂O của ${cong} = {${gon(nT)} × ${gon(Mw)}|${gon(Ms)} + ${gon(nT)} × ${gon(Mw)}} × 100 = ${viet(xW2)} %, đề cho ${gon(xW)} %, lệch ${viet(lech)} %.`];
  return {
    de: deBai,
    ketQua: [`Công thức của tinh thể: ${cong} (n = ${viet(n)} ≈ ${gon(nT)}).`],
    buoc: namBuoc(
      { giai: [`Gọi tinh thể là R = ${ctS}·nH₂O. R có ${gon(xW)} % H₂O và ${gon(xS)} % ${ctS}.`, viTriRan(c, tpR, 'R')] },
      { giai: [`Bỏ hết nước kết tinh thì R thành ${ctS} khan (điểm K, 100 % ${ctS}). R là hỗn hợp của K và nước nên nằm trên đoạn nối ${N} với K: ${laBa(c) ? 'điểm hệ đi trên đường thẳng từ đỉnh H₂O qua R, ra xa đỉnh H₂O, tới K' : 'điểm đi theo đường nằm ngang từ R sang phải tới K'}.`] },
      { giai: [`Dừng ở K vì đã bỏ hết nước kết tinh. Xét 100 g tinh thể cho dễ tính: chia 100 g cho hai đầu N và K bằng quy tắc đòn bẩy.`] },
      { giai: [`Đòn bẩy trên đoạn NK, đo theo % ${ctS}: phần muối khan ứng với đoạn NR, phần nước ứng với đoạn RK. Rồi đổi khối lượng ra số mol, tính với bộ nguyên tử khối "${c.lop.bo.ten}".`],
        dong: [`m_{K} = 100 × {NR|NK} = 100 × {${gon(xS)} − 0|100 − 0} = ${viet(xS)} g ${ctS}`, `m_{nước} = 100 − ${viet(xS)} = ${viet(xW)} g`,
          `M(${ctS}) = ${gon(Ms)} g/mol; M(H₂O) = ${gon(Mw)} g/mol`,
          `n = {số mol H₂O|số mol ${ctS}} = {${gon(xW)} × ${gon(Ms)}|${gon(xS)} × ${gon(Mw)}} = ${viet(n)}`] },
      { giai: ket }),
    kiemCheo: kiemCheo({ ...c, dv: 'g' }, {
      an: [{ ky: 'K', ten: `lượng ${ctS} khan trong 100 g tinh thể`, donBay: xS }, { ky: 'W', ten: 'lượng nước trong 100 g tinh thể', donBay: xW }],
      dong: [{ m: TRAM, tp: tpR, vao: true }, { ky: 'K', tp: thuan(k), vao: false }, { ky: 'W', tp: thuan('W'), vao: false }] }),
    dienBien: null,
    hinh: laBa(c) ? { diem: [{ ky: 'R', tp: tpR, vai: 'dau' }, { ky: 'K', tp: thuan(k), vai: 'cuoi' }], mui: [[0, 1]] } : { diem: [], mui: [] },
    donBay: [],
  };
}

/**
 * Dạng 22, cách 2 (hệ 3 cấu tử): bã ướt. Bã ướt R gồm tinh thể S và dung dịch L dính theo, nên S nằm trên đường LR kéo dài.
 * Một cặp (L, R): S là chỗ đường LR cắt cạnh H₂O – muối đề cho. Hai cặp: S là giao điểm hai đường.
 */
function baUot(c, de) {
  const { so, dv, ten, T } = c;
  const { lam, viet, gon } = so;
  const hai = [de.aL2, de.bL2, de.aR2, de.bR2].filter((x) => x != null).length;
  const [kL, kR] = hai ? ['L₁', 'R₁'] : ['L', 'R'];
  const L = tp3(de.aL, de.bL);
  const R = tp3(de.aR, de.bR);
  const L2 = hai === 4 ? tp3(de.aL2, de.bL2) : null;
  const R2 = hai === 4 ? tp3(de.aR2, de.bR2) : null;
  const mB = de.mBa ?? TRAM;
  const k = de.muoi === 'B' ? 'B' : 'A';
  const j = k === 'A' ? 'B' : 'A';
  const deBai = `Ở ${T}, lọc tinh thể ra khỏi dung dịch bão hòa: dung dịch ${kL} có ${vietTp(c, L, true)}, bã ướt ${kR} (tinh thể còn dính dung dịch) có ${vietTp(c, R, true)}${L2 ? `; lần thứ hai: dung dịch L₂ có ${vietTp(c, L2, true)}, bã ướt R₂ có ${vietTp(c, R2, true)}` : ''}. Tìm thành phần và công thức của tinh thể, và lượng tinh thể trong ${gon(mB)} ${dv} bã ướt ${kR}.`;
  if (hai && hai < 4) return kd(deBai, 'Cặp thứ hai phải nhập đủ bốn %, hoặc để trống cả bốn.');
  const loi = [kiemTp3(c, de.aL, de.bL, `Dung dịch ${kL}`), kiemTp3(c, de.aR, de.bR, `Bã ướt ${kR}`),
    L2 && kiemTp3(c, de.aL2, de.bL2, 'Dung dịch L₂'), R2 && kiemTp3(c, de.aR2, de.bR2, 'Bã ướt R₂'), de.mBa != null && kiemLuong(de.mBa, 'Lượng bã ướt')].filter(Boolean);
  if (loi.length) return kd(deBai, ...loi);
  if (lechTp(L, R).laKhong() || (L2 && lechTp(L2, R2).laKhong())) return kd(deBai, 'Dung dịch và bã ướt trùng thành phần: không kẻ được đường thẳng qua chúng.');
  const g = L2 ? giao3(c, [`Đường ${kL}${kR}`, L, R], ['Đường L₂R₂', L2, R2], 'S') : giao3(c, [`Đường ${kL}${kR}`, L, R], [`Cạnh H₂O – ${ten[k]}`, NUOC3, thuan(k)], 'S');
  if (!g) return kd(deBai, L2 ? 'Hai đường L₁R₁ và L₂R₂ song song: không tìm được điểm tinh thể.' : `Đường LR song song với cạnh H₂O – ${ten[k]}: không tìm được điểm tinh thể.`);
  const S = g.tp;
  if (['A', 'B', 'W'].some((x) => S[x].soVoi(0) < 0 || S[x].soVoi(100) > 0)) {
    return kd(deBai, `Giao điểm (${vietTp(c, S)}, ${viet(S.W)} % H₂O) nằm ngoài tam giác: số liệu dung dịch và bã ướt không hợp lý.`);
  }
  // Bã ướt phải nằm giữa dung dịch và tinh thể; đo theo chất chênh nhiều nhất.
  const giuaLS = (U, V) => {
    const q = ['A', 'B', 'W'].reduce((u, v) => (S[v].tru(U[v]).triTuyetDoi().soVoi(S[u].tru(U[u]).triTuyetDoi()) > 0 ? v : u));
    const t = V[q].tru(U[q]).chia(S[q].tru(U[q]));
    return { q, ok: t.soVoi(0) > 0 && t.soVoi(1) < 0 };
  };
  const [g1, g2] = [giuaLS(L, R), L2 && giuaLS(L2, R2)];
  if (!g1.ok || (g2 && !g2.ok)) return kd(deBai, `Bã ướt ${g1.ok ? 'R₂' : kR} không nằm giữa dung dịch và điểm tinh thể S tìm được (${vietTp(c, S)}): số liệu không hợp lý, hãy kiểm tra lại.`);
  // Số mol trong 100 g tinh thể; muối dưới 0,5 % coi là không có (sai số đo).
  const ct = cauTu(c);
  const M = {};
  for (const x of ct) {
    const r = molCua(c, x.congThuc);
    if (r.loi) return kd(deBai, r.loi);
    M[x.k] = r.M;
  }
  const NUA = PhanSo.tao(1).chia(2);
  const co = ['A', 'B'].filter((x) => S[x].soVoi(NUA) > 0);
  if (!co.length) return kd(deBai, 'Điểm tinh thể gần như là nước nguyên chất: đây là nước đá hoặc số liệu sai.');
  const mol = Object.fromEntries(['A', 'B', 'W'].map((x) => [x, S[x].chia(M[x])]));
  const goc = co.map((x) => mol[x]).reduce((u, v) => (v.soVoi(u) < 0 ? v : u));
  const tiLe = Object.fromEntries(['A', 'B', 'W'].map((x) => [x, lam(mol[x].chia(goc))]));
  const ds = [...co, 'W'].map((x) => [x, x === 'W' && tiLe.W.soVoi(PhanSo.tao(1).chia(5)) <= 0 ? KHONG : soGon(tiLe[x])]);
  const boQua = ['A', 'B'].filter((x) => !co.includes(x) && !S[x].laKhong());
  const dongMol = [...['A', 'B'].filter((x) => co.includes(x)), 'W'].map((x) => `Số mol ${ten[x]} = {${viet(S[x])}|${gon(M[x])}} = ${mol[x].chuoi(so.n + 2)}`);
  const chuTiLe = [...co, 'W'].map((x) => viet(tiLe[x])).join(' : ');
  if (ds.some(([, n]) => n == null)) {
    return kd(deBai, `Tinh thể S có ${vietTp(c, S)}, ${viet(S.W)} % H₂O; tỉ lệ mol ${[...co, 'W'].map((x) => ten[x]).join(' : ')} = ${chuTiLe}, không gần số nguyên hay nửa nguyên: số liệu bã ướt có sai số lớn, hoặc chất rắn không phải một muối ngậm nước, muối kép.`);
  }
  const tho = ghepCongThuc(ds.map(([x, n]) => [ct.find((y) => y.k === x).congThuc, n]));
  const cong = hienCongThuc(tho);
  const { q } = g1;
  const tenQ = q === 'W' ? 'H₂O' : ten[q];
  const mS = lam(mB.nhan(R[q].tru(L[q])).chia(S[q].tru(L[q])));
  // Viết hiệu theo chiều dương cho dễ đọc.
  const [u1, u2] = S[q].soVoi(L[q]) < 0 ? [so.hieu(L[q], R[q]), so.hieu(L[q], S[q])] : [so.hieu(R[q], L[q]), so.hieu(S[q], L[q])];
  const mL = lam(mB.tru(mS));
  const ketCau = `Tinh thể S có ${vietTp(c, S)}, ${viet(S.W)} % H₂O: công thức ${cong}.${trongBang(c, tho)}`;
  const cauLuong = `Trong ${gon(mB)} ${dv} bã ướt ${kR} có ${viet(mS)} ${dv} tinh thể và ${viet(mL)} ${dv} dung dịch ${kL} dính theo.`;
  const b3 = L2
    ? [`Mỗi bã ướt gồm cùng một loại tinh thể S và dung dịch của nó, nên cả hai đường L₁R₁ và L₂R₂ đều đi qua S: S là giao điểm của hai đường.`]
    : [`Tinh thể là ${ten[k]} hoặc muối ngậm nước của nó nên S nằm trên cạnh H₂O – ${ten[k]} (không có ${ten[j]}). Dừng ở chỗ đường ${kL}${kR} cắt cạnh đó.`];
  b3.push(`S: ${vietTp(c, S)}, ${viet(S.W)} % H₂O. ${kR} nằm giữa ${kL} và S${L2 ? ', R₂ nằm giữa L₂ và S' : ''}, đúng như bã ướt phải thế, nên số liệu hợp lý.`,
    ...(boQua.length ? [`${boQua.map((x) => ten[x]).join(', ')} trong S dưới 0,5 %: coi là sai số đo, tinh thể không chứa muối này.`] : []));
  const hinh = { diem: [{ ky: kL, tp: L, vai: 'dau' }, { ky: kR, tp: R, vai: 'su-kien' }, { ky: 'S', tp: S, vai: 'cuoi' },
    ...(L2 ? [{ ky: 'L₂', tp: L2, vai: 'phu' }, { ky: 'R₂', tp: R2, vai: 'phu' }] : [])], mui: [[0, 2], ...(L2 ? [[3, 2]] : [])] };
  return {
    de: deBai,
    ketQua: [ketCau, cauLuong],
    buoc: namBuoc(
      { giai: [`${kL} là dung dịch bão hòa, ${kR} là bã ướt (tinh thể lọc ra còn dính dung dịch), lấy cùng lúc ở ${T}: ${kL} có ${vietTp(c, L, true)}, ${gon(L.W)} % H₂O; ${kR} có ${vietTp(c, R, true)}, ${gon(R.W)} % H₂O.`,
        `Bã ướt gồm tinh thể S và dung dịch ${kL}, nên ${kR} nằm trên đoạn thẳng nối ${kL} với S.${L2 ? ' Cặp thứ hai L₂, R₂ cũng vậy.' : ''}`] },
      { giai: [`Kẻ đường thẳng từ ${kL} qua ${kR}, kéo dài ra phía bên kia ${kR}: tinh thể S nằm trên đường này (phương pháp bã ướt của Schreinemakers).${L2 ? ' Làm như vậy với L₂ và R₂.' : ''}`] },
      { giai: b3, phu: [{ ten: 'Cách tìm S', giai: [`Đặt x = %${ten.A}, y = %${ten.B}, viết phương trình hai đường thẳng rồi giải hệ hai ẩn.`], dong: g.dong }] },
      { giai: [`Chia ${gon(mB)} ${dv} bã ướt ${kR} cho hai đầu ${kL} và S bằng quy tắc đòn bẩy, đo theo % ${tenQ}: phần tinh thể ứng với đoạn ${kL}${kR}.`,
        `Đổi thành phần S ra số mol trong 100 g tinh thể (bộ nguyên tử khối "${c.lop.bo.ten}"), rồi chia cho số mol nhỏ nhất của muối để ra tỉ lệ mol.`],
      dong: [`m_{S} = m_{${kR}} × {${kL}${kR}|${kL}S} = ${gon(mB)} × {${u1}|${u2}} = ${viet(mS)} ${dv}`, `m_{${kL}} = ${gon(mB)} − ${viet(mS)} = ${viet(mL)} ${dv}`,
        ...dongMol, `Tỉ lệ mol ${[...co, 'W'].map((x) => ten[x]).join(' : ')} = ${chuTiLe} ≈ ${ds.map(([, n]) => gon(n)).join(' : ')}`] },
      { giai: [ketCau, cauLuong] }),
    kiemCheo: kiemCheo(c, {
      ten: L2 ? `Bã ướt ${kR}` : '',
      an: [{ ky: 'S', ten: `lượng tinh thể trong ${gon(mB)} ${dv} bã ướt`, donBay: mS }, { ky: kL, ten: `lượng dung dịch ${kL} dính theo`, donBay: mL }],
      dong: [{ m: mB, tp: R, vao: true }, { ky: 'S', tp: S, vao: false }, { ky: kL, tp: L, vao: false }] }),
    dienBien: null,
    hinh,
    donBay: [],
  };
}

/** Dạng 22, hệ 2 cấu tử: tinh thể muối ngậm nước của muối duy nhất. */
export const congThuc2 = (c, de) => tuPhanTram(c, 'A', de.xW);
/** Dạng 22, hệ 3 cấu tử: từ % nước, hoặc từ dung dịch bão hòa và bã ướt. */
export const congThuc3 = (c, de) => (de.cach === 'ba-uot' ? baUot(c, de) : tuPhanTram(c, de.muoi === 'B' ? 'B' : 'A', de.xW));
