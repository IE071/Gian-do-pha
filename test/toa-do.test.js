import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { taoTamGiac, sangXY, sangThanhPhan, toaDoDinh, hoLuoi, duongLuoi, kepVaoTamGiac } from '../js/tinh/toa-do.js';
import { catDoan, catDaGiac, dienTich, trongDaGiac, choRongNhat, chieuLenDoan } from '../js/tinh/hinh-hoc.js';

const MOI_KIEU = [
  taoTamGiac(),
  taoTamGiac({ kieu: 'can' }),
  taoTamGiac({ kieu: 'can', tiLe: 0.5 }),
  taoTamGiac({ kieu: 'vuong' }),
  taoTamGiac({ kieu: 'vuong', gocVuong: 'phai' }),
  taoTamGiac({ kieu: 'deu', dinh: { trai: 'B', phai: 'W', tren: 'A' } }),
];
const P = { A: 20, B: 30, W: 50 };

nhom('tọa độ', () => {
  test('tam giác đều, nước dưới trái: x = %A + %B/2, y = %B·√3/2', () => {
    const p = sangXY(taoTamGiac(), P);
    gan(p.x, 35);
    gan(p.y, 15 * Math.sqrt(3));
  });
  test('tam giác cân cao bằng đáy: y = %B', () => {
    const p = sangXY(taoTamGiac({ kieu: 'can' }), P);
    gan(p.x, 35);
    gan(p.y, 30);
  });
  test('vuông cân, góc vuông dưới trái là muối A: x = %B, y = %H2O', () => {
    bang(sangXY(taoTamGiac({ kieu: 'vuong' }), P), { x: 30, y: 50 });
  });
  test('vuông cân, góc vuông dưới phải là muối A, nước dưới trái: x = 100 − %H2O, y = %B', () => {
    bang(sangXY(taoTamGiac({ kieu: 'vuong', gocVuong: 'phai' }), P), { x: 50, y: 30 });
  });
  test('chất nguyên chất nằm đúng đỉnh', () => {
    for (const tg of MOI_KIEU) {
      const d = toaDoDinh(tg);
      for (const vt of ['trai', 'phai', 'tren']) {
        const tp = { A: 0, B: 0, W: 0, [tg.dinh[vt]]: 100 };
        const p = sangXY(tg, tp);
        gan(p.x, d[vt].x, 1e-9, vt);
        gan(p.y, d[vt].y, 1e-9, vt);
      }
    }
  });
  test('đổi xuôi rồi đổi ngược ra số cũ ở mọi loại tam giác', () => {
    for (const tg of MOI_KIEU) {
      const q = sangThanhPhan(tg, sangXY(tg, P));
      for (const k of ['A', 'B', 'W']) gan(q[k], P[k], 1e-9, `${tg.kieu} ${k}`);
    }
  });
  test('tỉ số đòn bẩy không đổi theo loại tam giác', () => {
    // M chia đoạn P–Q theo tỉ lệ 1 : 3
    const Q = { A: 60, B: 10, W: 30 };
    const Mm = { A: 30, B: 25, W: 45 };
    for (const tg of MOI_KIEU) {
      const [p, q, m] = [P, Q, Mm].map((x) => sangXY(tg, x));
      gan(Math.hypot(m.x - p.x, m.y - p.y) / Math.hypot(q.x - m.x, q.y - m.y), 1 / 3, 1e-9, tg.kieu);
    }
  });
  test('đường lưới có thành phần không đổi và đầu ghi số nằm đúng cạnh', () => {
    for (const tg of MOI_KIEU) {
      for (const ho of hoLuoi(tg)) {
        const [g, k] = duongLuoi(tg, ho, 30).map((p) => sangThanhPhan(tg, p));
        gan(g[tg.dinh[ho.viTri]], 30, 1e-9);
        gan(k[tg.dinh[ho.viTri]], 30, 1e-9);
        const ngoaiCanh = { duoi: 'tren', phai: 'trai', trai: 'phai' }[ho.ghi];
        gan(g[tg.dinh[ngoaiCanh]], 0, 1e-9, `${tg.kieu} ${ho.ghi}`);
      }
    }
  });
  test('kẹp điểm ngoài về trong tam giác', () => {
    const k = kepVaoTamGiac({ A: -5, B: 55, W: 50 });
    bang(k.A, 0);
    gan(k.A + k.B + k.W, 100);
  });
});

nhom('hình học', () => {
  const vuong = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
  test('cắt đoạn và đa giác theo khung', () => {
    const k = { x0: 2, y0: 2, x1: 8, y1: 8 };
    const [p, q] = catDoan({ x: 0, y: 5 }, { x: 10, y: 5 }, k);
    bang([p.x, q.x], [2, 8]);
    bang(catDoan({ x: 0, y: 0 }, { x: 1, y: 1 }, k), null);
    gan(dienTich(catDaGiac(vuong, k)), 36);
    bang(catDaGiac(vuong, { x0: 20, y0: 20, x1: 30, y1: 30 }), []);
  });
  test('trong, ngoài, chỗ rộng nhất, chiếu lên đoạn', () => {
    dung(trongDaGiac({ x: 5, y: 5 }, vuong));
    dung(!trongDaGiac({ x: 11, y: 5 }, vuong));
    const c = choRongNhat(vuong);
    gan(c.x, 5, 0.1);
    gan(c.d, 5, 0.1);
    const h = chieuLenDoan({ x: 3, y: 4 }, vuong[0], vuong[1]);
    bang([h.x, h.y, h.t, h.d], [3, 0, 0.3, 4]);
  });
});
