// Đọc công thức hóa học (kể cả hydrat, muối kép), tính khối lượng mol và thành phần.
import { PhanSo } from './phan-so.js';

const KY_HIEU = new Set(
  ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr ' +
    'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu ' +
    'Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg ' +
    'Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' '),
);

export class LoiCongThuc extends Error {}

function chuanHoa(s) {
  return String(s ?? '')
    .normalize('NFKC') // đổi chỉ số dưới ₂ thành 2, ½ thành 1⁄2
    .replace(/⁄/g, '/')
    .replace(/[\s​﻿]/g, '')
    .replace(/[•∙⋅・*×]/g, '·')
    .replace(/x(?=\d|H2O)/g, '·');
}

/** Đếm nguyên tử trong một phần không có dấu chấm, vd "Al2(SO4)3". */
function demNguyenTu(goc) {
  let i = 0;
  const chiSo = () => {
    const m = /^\d+/.exec(goc.slice(i));
    if (!m) return 1n;
    i += m[0].length;
    if (BigInt(m[0]) === 0n) throw new LoiCongThuc('Chỉ số không thể bằng 0');
    return BigInt(m[0]);
  };
  const nhomCon = (trongNgoac) => {
    const dem = new Map();
    const them = (kh, n) => dem.set(kh, (dem.get(kh) || 0n) + n);
    while (i < goc.length) {
      const c = goc[i];
      if (c === '(' || c === '[') {
        i++;
        const con = nhomCon(true);
        const n = chiSo();
        for (const [kh, k] of con) them(kh, k * n);
      } else if (c === ')' || c === ']') {
        if (!trongNgoac) throw new LoiCongThuc('Thừa dấu đóng ngoặc');
        if (!dem.size) throw new LoiCongThuc('Trong ngoặc chưa có gì');
        i++;
        return dem;
      } else {
        const m = /^[A-Z][a-z]?/.exec(goc.slice(i));
        if (!m) {
          throw new LoiCongThuc(
            /[a-z]/.test(c) ? `Ký hiệu nguyên tố phải viết hoa chữ đầu (chỗ "${c}"), vd NaCl` : `Không hiểu ký tự "${c}"`,
          );
        }
        if (!KY_HIEU.has(m[0])) throw new LoiCongThuc(`Không có nguyên tố "${m[0]}"`);
        i += m[0].length;
        them(m[0], chiSo());
      }
    }
    if (trongNgoac) throw new LoiCongThuc('Thiếu dấu đóng ngoặc');
    return dem;
  };
  return nhomCon(false);
}

function docHeSo(s) {
  if (!s) return PhanSo.MOT;
  const [t, m] = s.split('/');
  const he = m ? PhanSo.tao(t).chia(m) : PhanSo.tao(t);
  if (he.laKhong()) throw new LoiCongThuc('Hệ số không thể bằng 0');
  return he;
}

const daDoc = new Map();

/** { chuan: 'MgSO4·7H2O', phan: [{ heSo, goc, dem }], tong: Map(nguyên tố → PhanSo) } */
export function phanTich(congThuc) {
  const s = chuanHoa(congThuc);
  if (!s) throw new LoiCongThuc('Chưa nhập công thức');
  if (daDoc.has(s)) return daDoc.get(s);
  if (/[·.]$/.test(s)) throw new LoiCongThuc('Sau dấu chấm còn thiếu công thức');
  const phan = [];
  for (let i = 0; i < s.length; ) {
    const he = /^(\d+\/\d+|\d+[.,]\d+|\d+)?/.exec(s.slice(i))[0];
    i += he.length;
    let j = i;
    while (j < s.length && s[j] !== '·' && s[j] !== '.') j++;
    const goc = s.slice(i, j);
    if (!goc) throw new LoiCongThuc('Thiếu công thức cạnh dấu chấm');
    phan.push({ heSo: docHeSo(he), goc, dem: demNguyenTu(goc) });
    i = j + 1;
  }
  const tong = new Map();
  for (const p of phan) {
    for (const [kh, n] of p.dem) tong.set(kh, (tong.get(kh) || PhanSo.KHONG).cong(p.heSo.nhan(n)));
  }
  const vietHeSo = (x) => (x.soVoi(1) === 0 ? '' : mauChi2va5(x.mau) ? String(x.so()) : x.toString());
  const kq = { chuan: phan.map((p) => vietHeSo(p.heSo) + p.goc).join('·'), phan, tong };
  daDoc.set(s, kq);
  return kq;
}

// Mẫu chỉ gồm thừa số 2 và 5 thì viết được thành số thập phân gọn.
function mauChi2va5(m) {
  for (const p of [2n, 5n]) while (m % p === 0n) m /= p;
  return m === 1n;
}

const DUOI = '₀₁₂₃₄₅₆₇₈₉';

/** Viết công thức có chỉ số dưới để hiện ra màn hình: "MgSO4·7H2O" → "MgSO₄·7H₂O". */
export function hienCongThuc(congThuc) {
  let s;
  try {
    s = phanTich(congThuc).chuan;
  } catch {
    return String(congThuc ?? '');
  }
  return s
    .split('·')
    .map((p) => {
      const he = /^[\d./]*/.exec(p)[0];
      return he.replace('.', ',') + p.slice(he.length).replace(/\d/g, (d) => DUOI[d]);
    })
    .join('·');
}

/** Khóa nhận dạng chất, không phụ thuộc cách viết: KCl·MgCl2·6H2O và MgCl2·KCl·6H2O cho cùng khóa. */
export function khoaChat(congThuc) {
  const { tong } = phanTich(congThuc);
  const ucln = (a, b) => (b ? ucln(b, a % b) : a);
  const ds = [...tong].sort(([x], [y]) => (x < y ? -1 : 1));
  const mauChung = ds.reduce((m, [, n]) => (m * n.mau) / ucln(m, n.mau), 1n);
  const so = ds.map(([, n]) => (n.tu * mauChung) / n.mau);
  const chung = so.reduce(ucln);
  return ds.map(([kh], i) => kh + so[i] / chung).join('');
}

/** Khối lượng mol chính xác theo bộ nguyên tử khối. Thiếu nguyên tố thì lỗi có .thieu = ['N', ...]. */
export function khoiLuongMol(congThuc, bo) {
  const { tong } = phanTich(congThuc);
  const thieu = [...tong.keys()].filter((kh) => !bo.gia[kh]);
  if (thieu.length) {
    const e = new LoiCongThuc(`Bộ "${bo.ten}" chưa có nguyên tử khối của ${thieu.join(', ')}`);
    e.thieu = thieu;
    throw e;
  }
  let M = PhanSo.KHONG;
  for (const [kh, n] of tong) M = M.cong(n.nhan(bo.gia[kh]));
  return M;
}

/** % khối lượng từng nguyên tố: [{ kyHieu, soNguyenTu, khoiLuong, pt }]. */
export function phanTramNguyenTo(congThuc, bo) {
  const M = khoiLuongMol(congThuc, bo);
  return [...phanTich(congThuc).tong].map(([kyHieu, n]) => {
    const khoiLuong = n.nhan(bo.gia[kyHieu]);
    return { kyHieu, soNguyenTu: n, khoiLuong, pt: khoiLuong.nhan(100).chia(M) };
  });
}

/** % khối lượng từng phần trong công thức có dấu chấm (muối khan, nước...). */
export function phanTramTungPhan(congThuc, bo) {
  const M = khoiLuongMol(congThuc, bo);
  return phanTich(congThuc).phan.map((p) => {
    const khoiLuong = khoiLuongMol(p.goc, bo).nhan(p.heSo);
    return { goc: p.goc, heSo: p.heSo, khoiLuong, pt: khoiLuong.nhan(100).chia(M) };
  });
}

/**
 * Tách một chất rắn thành số mol của các cấu tử, vd K3Na(SO4)2 = 1,5 K2SO4 + 0,5 Na2SO4.
 * Trả về mảng PhanSo cùng thứ tự với dsCauTu, hoặc null nếu không tạo được từ các cấu tử đó.
 */
export function khaiTrien(congThuc, dsCauTu) {
  const dich = phanTich(congThuc).tong;
  const cot = dsCauTu.map((c) => phanTich(c).tong);
  const nguyenTo = new Set([...dich.keys(), ...cot.flatMap((c) => [...c.keys()])]);
  const n = cot.length;
  const lay = (m, kh) => m.get(kh) || PhanSo.KHONG;
  const bang = [...nguyenTo].map((kh) => [...cot.map((c) => lay(c, kh)), lay(dich, kh)]);
  // Khử Gauss: mỗi nguyên tố là một phương trình, mỗi cấu tử là một ẩn.
  for (let c = 0; c < n; c++) {
    const r = bang.findIndex((d, i) => i >= c && !d[c].laKhong());
    if (r < 0) return null;
    [bang[c], bang[r]] = [bang[r], bang[c]];
    const truc = bang[c][c];
    bang[c] = bang[c].map((x) => x.chia(truc));
    for (let i = 0; i < bang.length; i++) {
      if (i === c || bang[i][c].laKhong()) continue;
      const k = bang[i][c];
      bang[i] = bang[i].map((x, j) => x.tru(k.nhan(bang[c][j])));
    }
  }
  if (bang.slice(n).some((d) => !d[n].laKhong())) return null;
  const mol = bang.slice(0, n).map((d) => d[n]);
  return mol.some((x) => x.soVoi(0) < 0) ? null : mol;
}
