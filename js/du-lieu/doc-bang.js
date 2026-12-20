// Đọc bảng dán từ Excel, Word, PDF hoặc CSV thành các cột, đoán cột nào là gì để người dùng kiểm lại.
import { docSo, vietSo } from '../tinh/lam-tron.js';
import { khoaChat } from '../tinh/cong-thuc.js';
import { PhanSo } from '../tinh/phan-so.js';
import { docPhaRan } from './doc-pha-ran.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { sangPhanTram } from '../tinh/don-vi.js';
import { KHOA_NUOC } from '../tinh/vung.js';
import { phanTichHe, thanhPhanRan, thu } from './kiem-tra-bang.js';

export const COT = {
  bo: 'Bỏ qua', nhietDo: 'Nhiệt độ', a: 'Muối A', b: 'Muối B', nuoc: 'H₂O', pha: 'Pha rắn',
};

const laSo = (s) => docSo(s).giaTri !== undefined;
const laTrong = (s) => !!docSo(s).trong;

/** Dòng chỉ cách nhau bằng dấu cách (hay gặp khi chép từ PDF): gom các chữ liền nhau thành một ô. */
function tachTheoDauCach(dong) {
  const o = [];
  let cuoiLaChu = false;
  for (const t of dong.trim().split(/\s+/)) {
    const chu = !laSo(t) && !/^[-–—]$/.test(t);
    if (chu && cuoiLaChu) o[o.length - 1] += ` ${t}`;
    else o.push(t);
    cuoiLaChu = chu;
  }
  return o;
}

function tachO(dsDong) {
  const tatCa = dsDong.join('\n');
  if (tatCa.includes('\t')) return dsDong.map((d) => d.split('\t'));
  if (/^\s*\|.*\|\s*$/m.test(tatCa)) {
    return dsDong.filter((d) => !/^[\s|:-]+$/.test(d)).map((d) => d.trim().replace(/^\||\|$/g, '').split('|'));
  }
  // Ngăn bằng ";": chỉ cần đa số dòng đúng, dòng gõ thiếu dấu ";" vẫn tách theo ";" để báo lỗi đúng dòng đó.
  const dongChamPhay = dsDong.filter((d) => d.split(';').length > 2 || /^[^;]*;\s*[\d.,]+\s*$/.test(d)).length;
  if (tatCa.includes(';') && dongChamPhay * 2 > dsDong.length) return dsDong.map((d) => d.split(';'));
  if (dsDong.every((d) => /^[^,]*(,[^,]*){2,}$/.test(d)) && !dsDong.some((d) => /\d,\d.*\s/.test(d)) && /\d\.\d|^\d+,\D/m.test(tatCa)) {
    return dsDong.map((d) => d.split(','));
  }
  if (dsDong.every((d) => d.trim().split(/\s{2,}/).length > 2)) return dsDong.map((d) => d.trim().split(/\s{2,}/));
  return dsDong.map(tachTheoDauCach);
}

/** "0 °C  10 °C  20 °C" → "0  10  20": bỏ đơn vị dính sau số khi cả hàng hoặc cả cột đầu đều ghi như vậy. */
function boDoC(dsDong) {
  const coDo = /(\d)\s*(?:[°º]\s*C|℃|oC)(?![a-z])/g;
  const dau = /^\s*[-−–]?\d+(?:[.,]\d+)?\s*(?:[°º]\s*C|℃|oC)(?![a-z])/;
  const caCot = dsDong.filter((d) => dau.test(d)).length > 1;
  return dsDong.map((d) => ((d.match(coDo) || []).length > 1 || (caCot && dau.test(d)) ? d.replace(coDo, '$1') : d));
}

/** { hang: [[ô, ...]], tieuDe: [ô, ...] | null, soCot, tho: [[ô, ...]] mọi dòng kể cả tiêu đề } */
export function docBang(chu) {
  const dsDong = boDoC(String(chu ?? '').replace(/\r/g, '').split('\n').filter((d) => d.trim()));
  if (!dsDong.length) return { hang: [], tieuDe: null, soCot: 0, tho: [] };
  let hang = tachO(dsDong).map((d) => d.map((o) => o.replace(/[  ]/g, ' ').trim()));
  const soCot = Math.max(...hang.map((d) => d.length));
  hang = hang.map((d) => [...d, ...Array(soCot - d.length).fill('')]);
  // Các dòng đầu không có ô số nào là tiêu đề, gộp lại theo từng cột.
  let n = 0;
  while (n < hang.length && !hang[n].some(laSo)) n++;
  const dau = hang.slice(0, n);
  return {
    hang: hang.slice(n),
    tieuDe: dau.length ? Array.from({ length: soCot }, (_, c) => dau.map((d) => d[c]).filter(Boolean).join(' ')) : null,
    soCot, tho: hang,
  };
}

/** Bảng in nằm ngang: mỗi dòng là một đại lượng, dòng nhiệt độ ở trên cùng và tăng dần (hoặc giảm dần) từ trái sang phải. */
export function laNamNgang({ tho, soCot }) {
  if (tho.length === 2 && soCot > 3 && tho.every((d) => d.every(laSo))) return true;
  const dongSo = tho.filter((d) => d.slice(1).filter(laSo).length > 1);
  if (dongSo.length < 2 || dongSo.some((d) => laSo(d[0]))) return false;
  // Cột đầu là pha rắn thì đó là bảng dọc có cột pha rắn đứng trước.
  if (docPhaRan(dongSo[0][0]).pha.length) return false;
  const t = dongSo[0].slice(1).filter(laSo).map((o) => Number(docSo(o).giaTri));
  return t.every((x, i) => !i || x > t[i - 1]) || t.every((x, i) => !i || x < t[i - 1]);
}

/** Xoay bảng nằm ngang thành bảng thường, mỗi dòng một điểm. Cột đầu là chữ thì thành tiêu đề. */
export function xoayBang({ tho, soCot }) {
  // Các dòng phía trên dòng nhiệt độ là tên bảng.
  const ds = tho.slice(Math.max(0, tho.findIndex((d) => d.slice(1).filter(laSo).length > 1))).filter((d) => d.slice(1).some((o) => !laTrong(o)));
  const cot = Array.from({ length: soCot }, (_, c) => ds.map((d) => d[c]));
  const coTen = !cot[0].some(laSo);
  return { hang: coTen ? cot.slice(1) : cot, tieuDe: coTen ? cot[0] : null, soCot: ds.length, tho: cot };
}

const khongDau = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

const khoaHoac = (ct) => {
  try {
    return khoaChat(ct);
  } catch {
    return null; // không phải công thức
  }
};

/** muoiB rỗng là hệ 2 cấu tử. */
function doanTheoTieuDe(chu, muoiA, muoiB) {
  // "g/100 g H2O" là đơn vị của độ tan, không phải cột nước.
  const gon = chu.normalize('NFKC').replace(/\/?\s*(100\s*g|1000\s*mol)\s*(H2O|nước|water)/gi, '');
  const s = khongDau(gon);
  if (/pha|ran\b|solid|phase/.test(s)) return 'pha';
  for (const ct of gon.match(/\(?[A-Z][A-Za-z0-9()]*/g) || []) {
    const k = khoaHoac(ct);
    if (!k) continue;
    if (k === khoaHoac(muoiA)) return 'a';
    if (k === khoaHoac(muoiB)) return 'b';
    if (k === khoaChat('H2O')) return 'nuoc';
  }
  if (/nhiet|°|\boc\b|\bt\b|temp/.test(s)) return 'nhietDo';
  if (/nuoc|water/.test(s)) return 'nuoc';
  if (!muoiB && /do tan|nong do|solub/.test(s)) return 'a';
  return null;
}

/** Đơn vị ghi trong phần chữ của bảng, null nếu không thấy ghi. */
export function doanDonVi(chu) {
  const s = khongDau(String(chu ?? '').normalize('NFKC'));
  if (/1000\s*mol\s*(h2o|nuoc|water)/.test(s)) return 'mol1000';
  if (/100\s*g(am)?\s*(h2o|nuoc|water)/.test(s)) return 'g100';
  return /%|100\s*g(am)?\s*(dung dich|dd|solution)/.test(s) ? 'pt' : null;
}

/** Tổng các cột này có xấp xỉ 100 ở đa số dòng không. */
function congLai100(hang, cot) {
  const du = hang.filter((d) => cot.every((c) => laSo(d[c]) || laTrong(d[c])));
  const dung = du.filter((d) => Math.abs(cot.reduce((t, c) => t + Number(docSo(d[c]).giaTri || 0), 0) - 100) < 1);
  return du.length > 0 && dung.length * 2 > du.length;
}

/** Đoán vai trò từng cột: mảng các khóa của COT. muoiB rỗng là hệ 2 cấu tử, không có cột 'b'. */
export function doanCot({ hang, tieuDe, soCot }, muoiA, muoiB) {
  const vai = Array(soCot).fill(null);
  const nhan = (c, v) => {
    if (v && vai[c] === null && !vai.includes(v)) vai[c] = v;
  };
  if (tieuDe) tieuDe.forEach((t, c) => nhan(c, doanTheoTieuDe(t, muoiA, muoiB)));
  for (let c = 0; c < soCot; c++) {
    if (vai[c] !== null) continue;
    const co = hang.map((d) => d[c]).filter((o) => !laTrong(o));
    if (co.length && co.filter((o) => !laSo(o)).length * 2 >= co.length) vai[c] = vai.includes('pha') ? 'bo' : 'pha';
    else if (!co.length) vai[c] = 'bo';
  }
  const con = vai.flatMap((v, c) => (v === null ? [c] : []));
  if (!muoiB) {
    if (!vai.includes('nhietDo') && con.length > (vai.includes('a') ? 0 : 1)) vai[con.shift()] = 'nhietDo';
    if (!vai.includes('a') && con.length) vai[con.shift()] = 'a';
    for (const c of con) vai[c] = !vai.includes('nuoc') && congLai100(hang, [vai.indexOf('a'), c]) ? 'nuoc' : 'bo';
    return vai;
  }
  const thieu = ['nhietDo', 'a', 'b', 'nuoc'].filter((v) => !vai.includes(v));
  let gan = thieu;
  if (thieu.length === 4 && con.length === 3) gan = congLai100(hang, con) ? ['a', 'b', 'nuoc'] : ['nhietDo', 'a', 'b'];
  else if (con.length < thieu.length) gan = thieu.filter((v) => v === 'a' || v === 'b');
  con.forEach((c, i) => {
    vai[c] = gan[i] || 'bo';
  });
  return vai;
}

/**
 * Ghép bảng đã đọc với vai trò cột thành các dòng số liệu { nhietDo, a, b, pha }.
 * Nhiệt độ để trống thì lấy theo dòng trên (ô gộp trong bảng in). Pha rắn trống thì lấy theo dòng trên hoặc lấy phaChung
 * chỉ khi người dùng chọn như vậy.
 */
export function sangDong(bangTho, vai, { phaTheoDongTren = false, phaChung = '', donVi = 'pt' } = {}) {
  const c = Object.fromEntries(vai.map((v, i) => [v, i]));
  const lay = (d, v) => (c[v] === undefined ? '' : d[c[v]]);
  const chuan = (o) => docSo(o).giaTri ?? (laTrong(o) ? '' : o);
  let t = '';
  let pha = '';
  const canhBao = [];
  const dong = bangTho.hang.map((d, i) => {
    if (!laTrong(lay(d, 'nhietDo'))) t = chuan(lay(d, 'nhietDo'));
    const oPha = lay(d, 'pha');
    pha = oPha && !laTrong(oPha) ? oPha : phaTheoDongTren ? pha : '';
    const kq = { nhietDo: t, a: chuan(lay(d, 'a')), b: chuan(lay(d, 'b')), pha: pha || phaChung };
    for (const v of ['nhietDo', 'a', 'b', 'nuoc']) {
      const o = c[v] === undefined ? '' : lay(d, v);
      if (docSo(o).giaTri === undefined && /^\s*[-−–]?\d+(?:[.,]\d+)?\s+\S/.test(o)) {
        canhBao.push(`Dòng ${i + 1}: ô “${o.trim()}” có cả số và chữ, có lẽ gõ thiếu dấu ngăn cột ở giữa. Hãy sửa trong ô dán rồi đọc lại.`);
      }
    }
    const so = ['a', 'b', 'nuoc'].filter((v) => c[v] !== undefined).map((v) => docSo(lay(d, v)).giaTri);
    if (donVi === 'pt' && c.nuoc !== undefined && so.every((x) => x !== undefined)) {
      const tong = so.reduce((s, x) => s.cong(x), PhanSo.KHONG);
      if (tong.tru(100).triTuyetDoi().soVoi('0.1') > 0) canhBao.push(`Dòng ${i + 1}: ${so.length === 3 ? 'ba' : 'hai'} cột % cộng lại được ${vietSo(tong, 2)}, không phải 100`);
    }
    return kq;
  });
  return { dong, canhBao };
}

/** Gom các dòng theo nhiệt độ, giữ thứ tự xuất hiện: [{ nhietDo, dong, ran }]. ran: các dòng thành phần pha rắn (hệ 3 cấu tử). */
export function gomTheoNhietDo(dong, ran = []) {
  const nhom = new Map();
  const lay = (nhietDo) => {
    const khoa = nhietDo === '' ? '' : String(Number(nhietDo));
    if (!nhom.has(khoa)) nhom.set(khoa, { nhietDo, dong: [], ran: [] });
    return nhom.get(khoa);
  };
  for (const { nhietDo, ...d } of dong) lay(nhietDo).dong.push(d);
  for (const { nhietDo, ...r } of ran) lay(nhietDo).ran.push(r);
  return [...nhom.values()];
}

/** Lệch tối đa (theo %, từng muối) giữa số trong bảng dán và thành phần tính từ công thức để coi dòng đó là thành phần pha rắn. */
export const KHOP_DAN = 1;
const BO_CHU = /^\s*thành phần\s*(?:pha rắn\s*)?(?:của\s*)?[:–-]?\s*/i;

/**
 * Hệ 3 cấu tử: dòng nào của bảng dán là thành phần pha rắn chứ không phải điểm dung dịch.
 * Nhận khi dòng có chữ "thành phần", hoặc có một hydrat hay muối kép (ở cột pha rắn hoặc đứng riêng ở cột khác) mà số khớp
 * thành phần tính từ công thức trong vòng KHOP_DAN. Trả về Map chỉ số dòng → { pha, lyDo }, pha là '' nếu chưa rõ pha nào.
 * Chỉ là đoán: người dùng xem lại trong hộp dán bảng trước khi nhập.
 */
export function timDongRan({ hang }, vai, { he, bo, donVi = 'pt' }) {
  const kq = new Map();
  const c = Object.fromEntries(vai.map((v, i) => [v, i]));
  if (c.a === undefined || c.b === undefined) return kq;
  const { M } = phanTichHe(he, bo);
  const ten = { A: hienCongThuc(he.muoiA), B: hienCongThuc(he.muoiB) };
  hang.forEach((d, i) => {
    const [a, b] = [docSo(d[c.a]).giaTri, docSo(d[c.b]).giaTri];
    const tp = a !== undefined && b !== undefined ? thu(() => sangPhanTram(a, b, donVi, M)).kq : null;
    const coThanhPhan = d.some((o) => /thanh phan|composition/.test(khongDau(o)));
    // Ô có thể ghi tên pha: cột pha rắn và các ô chữ ở cột không dùng.
    const oChu = d.map((o, j) => ({ o, j })).filter(({ o, j }) => (j === c.pha || vai[j] === 'bo' || vai[j] === null) && o && !laSo(o) && !laTrong(o));
    const ung = [];
    for (const { o } of oChu) {
      const chu = o.replace(BO_CHU, '').trim();
      const { pha } = docPhaRan(chu, he.phaRan);
      if (pha.length !== 1 || pha[0].khoa === KHOA_NUOC) continue;
      const ct = thu(() => thanhPhanRan(pha[0].congThuc, he, bo)).kq;
      if (!ct) continue;
      const lech = tp ? Math.max(Math.abs(tp.A.so() - ct.A.so()), Math.abs(tp.B.so() - ct.B.so())) : Infinity;
      ung.push({ chu, congThuc: pha[0].congThuc, ct, khop: lech <= KHOP_DAN, kep: ct.W.soVoi(0) > 0 || (!ct.A.laKhong() && !ct.B.laKhong()) });
    }
    const khop = ung.find((u) => u.khop && u.kep);
    if (coThanhPhan) {
      const u = ung.find((x) => x.khop) || ung[0];
      kq.set(i, { pha: u?.chu || '', lyDo: 'dòng ghi “thành phần …”' });
    } else if (khop) {
      kq.set(i, { pha: khop.chu, lyDo: `số khớp thành phần ${hienCongThuc(khop.congThuc)} tính từ công thức (${vietSo(khop.ct.A, 2)} % ${ten.A}; ${vietSo(khop.ct.B, 2)} % ${ten.B})` });
    }
  });
  return kq;
}
