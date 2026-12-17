// Đổi thành phần (% khối lượng) sang tọa độ phẳng và ngược lại cho ba loại tam giác.
// Cạnh đáy luôn dài 100, x hướng sang phải, y hướng lên trên.
// Ba vị trí đỉnh: trai (dưới trái), phai (dưới phải), tren (trên). Ba chất: A, B, W (nước).

export const TEN_KIEU = { deu: 'Đều', can: 'Cân', vuong: 'Vuông cân' };
export const TEN_VI_TRI = { trai: 'Dưới trái', phai: 'Dưới phải', tren: 'Đỉnh trên' };

const NUOC_TRAI = { trai: 'W', phai: 'A', tren: 'B' };
const MUOI_TRAI = { trai: 'A', phai: 'B', tren: 'W' };

/** Cách đặt chất mặc định. Vuông cân: góc vuông luôn là một muối. */
export const dinhMacDinh = (kieu, gocVuong = 'trai') =>
  kieu === 'vuong' && gocVuong === 'trai' ? MUOI_TRAI : NUOC_TRAI;

/** kieu: deu | can | vuong; tiLe: cao/đáy của tam giác cân; gocVuong: trai | phai. */
export function taoTamGiac({ kieu = 'deu', tiLe = 1, gocVuong = 'trai', dinh } = {}) {
  const cao = kieu === 'deu' ? 50 * Math.sqrt(3) : kieu === 'can' ? 100 * tiLe : 100;
  const xDinh = kieu !== 'vuong' ? 50 : gocVuong === 'phai' ? 100 : 0;
  return { kieu, tiLe, gocVuong, cao, xDinh, dinh: { ...(dinh || dinhMacDinh(kieu, gocVuong)) } };
}

/** { A, B, W } (số thực, tổng 100) → { x, y }. */
export function sangXY(tg, tp) {
  const phai = tp[tg.dinh.phai];
  const tren = tp[tg.dinh.tren];
  return { x: phai + (tren * tg.xDinh) / 100, y: (tren * tg.cao) / 100 };
}

/** { x, y } → { A, B, W }. Ngoài tam giác thì có thành phần âm. */
export function sangThanhPhan(tg, { x, y }) {
  const tren = (y * 100) / tg.cao;
  const phai = x - (tren * tg.xDinh) / 100;
  return { [tg.dinh.trai]: 100 - phai - tren, [tg.dinh.phai]: phai, [tg.dinh.tren]: tren };
}

export const toaDoDinh = (tg) => ({
  trai: { x: 0, y: 0 },
  phai: { x: 100, y: 0 },
  tren: { x: tg.xDinh, y: tg.cao },
});

export const namTrong = (tp, saiSo = 1e-9) => tp.A >= -saiSo && tp.B >= -saiSo && tp.W >= -saiSo;

/** Đưa điểm ngoài tam giác về điểm gần đúng trên cạnh (kẹp thành phần âm về 0). */
export function kepVaoTamGiac(tp) {
  const k = { A: Math.max(0, tp.A), B: Math.max(0, tp.B), W: Math.max(0, tp.W) };
  const tong = k.A + k.B + k.W;
  return { A: (k.A * 100) / tong, B: (k.B * 100) / tong, W: (k.W * 100) / tong };
}

/**
 * Các họ đường lưới nên vẽ. Mỗi họ là các đường có % của một đỉnh không đổi;
 * ghi: cạnh nơi ghi số (duoi | phai | trai).
 * Vuông cân chỉ kẻ ngang và dọc như giấy kẻ ô, chất ở đỉnh còn lại tính bằng hiệu.
 */
export function hoLuoi(tg) {
  if (tg.kieu !== 'vuong') {
    return [
      { viTri: 'phai', ghi: 'duoi' },
      { viTri: 'tren', ghi: 'phai' },
      { viTri: 'trai', ghi: 'trai' },
    ];
  }
  return tg.gocVuong === 'trai'
    ? [{ viTri: 'phai', ghi: 'duoi' }, { viTri: 'tren', ghi: 'trai' }]
    : [{ viTri: 'trai', ghi: 'duoi' }, { viTri: 'tren', ghi: 'phai' }];
}

/** Hai đầu của đường "% ở đỉnh viTri = c", đầu thứ nhất là đầu ghi số. */
export function duongLuoi(tg, { viTri, ghi }, c) {
  const khac = { trai: ['phai', 'tren'], phai: ['trai', 'tren'], tren: ['trai', 'phai'] }[viTri];
  const diem = (canh) => {
    const tp = { [tg.dinh[viTri]]: c, [tg.dinh[khac[0]]]: 0, [tg.dinh[khac[1]]]: 0 };
    tp[tg.dinh[canh]] = 100 - c;
    return sangXY(tg, tp);
  };
  // Cạnh đáy nối trái–phải, cạnh phải nối phải–trên, cạnh trái nối trái–trên.
  const thuocCanh = { duoi: ['trai', 'phai'], phai: ['phai', 'tren'], trai: ['trai', 'tren'] }[ghi];
  const dauGhi = khac.find((k) => thuocCanh.includes(k));
  return [diem(dauGhi), diem(khac.find((k) => k !== dauGhi))];
}
