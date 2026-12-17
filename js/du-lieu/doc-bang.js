// Đọc bảng dán từ Excel, Word, PDF hoặc CSV thành các cột, đoán cột nào là gì để người dùng kiểm lại.
import { docSo, vietSo } from '../tinh/lam-tron.js';
import { khoaChat } from '../tinh/cong-thuc.js';
import { PhanSo } from '../tinh/phan-so.js';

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
  if (tatCa.includes(';') && dsDong.every((d) => d.split(';').length > 2)) return dsDong.map((d) => d.split(';'));
  if (dsDong.every((d) => /^[^,]*(,[^,]*){2,}$/.test(d)) && !dsDong.some((d) => /\d,\d.*\s/.test(d)) && /\d\.\d|^\d+,\D/m.test(tatCa)) {
    return dsDong.map((d) => d.split(','));
  }
  if (dsDong.every((d) => d.trim().split(/\s{2,}/).length > 2)) return dsDong.map((d) => d.trim().split(/\s{2,}/));
  return dsDong.map(tachTheoDauCach);
}

/** { hang: [[ô, ...]], tieuDe: [ô, ...] | null, soCot } */
export function docBang(chu) {
  const dsDong = String(chu ?? '').replace(/\r/g, '').split('\n').filter((d) => d.trim());
  if (!dsDong.length) return { hang: [], tieuDe: null, soCot: 0 };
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
    soCot,
  };
}

const khongDau = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

function doanTheoTieuDe(chu, muoiA, muoiB) {
  const s = khongDau(chu.normalize('NFKC'));
  if (/pha|ran\b|solid|phase/.test(s)) return 'pha';
  for (const ct of chu.normalize('NFKC').match(/\(?[A-Z][A-Za-z0-9()]*/g) || []) {
    try {
      const k = khoaChat(ct);
      if (k === khoaChat(muoiA)) return 'a';
      if (k === khoaChat(muoiB)) return 'b';
      if (k === khoaChat('H2O')) return 'nuoc';
    } catch {
      // không phải công thức, xét cách khác
    }
  }
  if (/nhiet|°|\boc\b|\bt\b|temp/.test(s)) return 'nhietDo';
  if (/nuoc|water/.test(s)) return 'nuoc';
  return null;
}

/** Tổng ba cột có xấp xỉ 100 ở đa số dòng không. */
function congLai100(hang, [x, y, z]) {
  const du = hang.filter((d) => [x, y, z].every((c) => laSo(d[c]) || laTrong(d[c])));
  const dung = du.filter((d) => Math.abs([x, y, z].reduce((t, c) => t + Number(docSo(d[c]).giaTri || 0), 0) - 100) < 1);
  return du.length > 0 && dung.length * 2 > du.length;
}

/** Đoán vai trò từng cột: mảng các khóa của COT. */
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
 * Ghép bảng đã đọc với vai trò cột thành các dòng số liệu.
 * Nhiệt độ để trống thì lấy theo dòng trên (ô gộp trong bảng in). Pha rắn chỉ lấy theo dòng trên khi người dùng chọn.
 */
export function sangDong(bangTho, vai, { phaTheoDongTren = false, donVi = 'pt' } = {}) {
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
    const kq = { nhietDo: t, a: chuan(lay(d, 'a')), b: chuan(lay(d, 'b')), pha };
    const so = [kq.a, kq.b, lay(d, 'nuoc')].map((x) => docSo(x).giaTri);
    if (donVi === 'pt' && c.nuoc !== undefined && so.every((x) => x !== undefined)) {
      const tong = so.reduce((s, x) => s.cong(x), PhanSo.KHONG);
      if (tong.tru(100).triTuyetDoi().soVoi('0.1') > 0) canhBao.push(`Dòng ${i + 1}: ba cột % cộng lại được ${vietSo(tong, 2)}, không phải 100`);
    }
    return kq;
  });
  return { dong, canhBao };
}

/** Gom các dòng theo nhiệt độ, giữ thứ tự xuất hiện: [{ nhietDo, dong }]. */
export function gomTheoNhietDo(dong) {
  const nhom = new Map();
  for (const { nhietDo, ...d } of dong) {
    const khoa = nhietDo === '' ? '' : String(Number(nhietDo));
    if (!nhom.has(khoa)) nhom.set(khoa, { nhietDo, dong: [] });
    nhom.get(khoa).dong.push(d);
  }
  return [...nhom.values()];
}
