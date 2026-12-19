// Đổi số liệu độ tan sang % khối lượng dung dịch, và đổi đơn vị khối lượng.
import { PhanSo } from './phan-so.js';

export const DON_VI = {
  pt: { ten: '% khối lượng trong dung dịch', ngan: '%' },
  g100: { ten: 'g muối khan / 100 g nước', ngan: 'g/100 g nước' },
  mol1000: { ten: 'mol muối / 1000 mol nước', ngan: 'mol/1000 mol nước' },
};

/** a, b theo đơn vị của bảng → { A, B, W } là % khối lượng (PhanSo, tổng đúng 100). M = { A, B, W } khối lượng mol. Hệ 2 cấu tử thì b = 0. */
export function sangPhanTram(a, b, donVi, M) {
  const x = PhanSo.tao(a);
  const y = PhanSo.tao(b);
  if (donVi === 'pt') return { A: x, B: y, W: PhanSo.TRAM.tru(x).tru(y) };
  const mol = donVi === 'mol1000';
  const mW = mol ? PhanSo.tao(M.W).nhan(1000) : PhanSo.TRAM;
  const mA = mol && !x.laKhong() ? x.nhan(M.A) : x;
  const mB = mol && !y.laKhong() ? y.nhan(M.B) : y;
  const tong = mA.cong(mB).cong(mW);
  const pt = (m) => m.nhan(100).chia(tong);
  return { A: pt(mA), B: pt(mB), W: pt(mW) };
}

export const KHOI_LUONG = {
  g: { ten: 'g', gam: 1 },
  kg: { ten: 'kg', gam: 1000 },
  tan: { ten: 'tấn', gam: 1000000 },
};

/** Đổi khối lượng giữa g, kg, tấn, giữ chính xác. */
export const doiKhoiLuong = (m, tu, sang) => PhanSo.tao(m).nhan(KHOI_LUONG[tu].gam).chia(KHOI_LUONG[sang].gam);
