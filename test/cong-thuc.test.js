import { nhom, test, bang, gan, nemLoi, dung } from './bo-chay.js';
import {
  phanTich, hienCongThuc, khoaChat, khoiLuongMol, phanTramNguyenTo, phanTramTungPhan, khaiTrien,
} from '../js/tinh/cong-thuc.js';
import { layBo, IUPAC } from '../js/tinh/nguyen-tu-khoi.js';
import { tenChat, tenKhoang, congThucTheoTen, ionChung } from '../js/tinh/ten-chat.js';
import { sangPhanTram, doiKhoiLuong } from '../js/tinh/don-vi.js';

const LOP = layBo();
const CX = layBo({ bo: 'iupac', suaIupac: {} });
const M = (ct, bo = LOP) => khoiLuongMol(ct, bo).so();

nhom('công thức', () => {
  test('khối lượng mol theo bộ trên lớp', () => {
    const ca = [['NaCl', 58.5], ['KCl', 74.5], ['MgSO4·7H2O', 246], ['Na2SO4.10H2O', 322], ['KCl·MgCl2·6H2O', 277.5],
      ['K3Na(SO4)2', 332], ['CaSO4·0,5H2O', 145], ['CaSO4·1/2H2O', 145], ['CaSO4.0.5H2O', 145], ['2CaSO4·H2O', 290]];
    for (const [ct, mong] of ca) bang(M(ct), mong, ct);
  });
  test('khối lượng mol theo bộ IUPAC', () => {
    // 22,990 + 35,45 và 24,305 + 32,06 + 11×15,999 + 14×1,0080
    bang(khoiLuongMol('NaCl', CX).chuoi(3), '58,440');
    bang(khoiLuongMol('MgSO4·7H2O', CX).chuoi(3), '246,466');
  });
  test('các cách viết khác nhau của cùng một chất', () => {
    const mong = khoaChat('MgSO4·7H2O');
    for (const ct of ['MgSO₄·7H₂O', 'MgSO4.7H2O', 'MgSO4 • 7 H2O', 'MgSO4*7H2O', 'MgSO4 x 7H2O', '7H2O·MgSO4']) {
      bang(khoaChat(ct), mong, ct);
    }
    bang(khoaChat('KCl·MgCl2·6H2O'), khoaChat('MgCl2·KCl·6H2O'));
    bang(khoaChat('CaSO4·0,5H2O'), khoaChat('2CaSO4·H2O'));
    dung(khoaChat('MgSO4·6H2O') !== mong);
  });
  test('công thức sai thì báo lỗi dễ hiểu', () => {
    nemLoi(() => phanTich(''), /Chưa nhập/);
    nemLoi(() => phanTich('nacl'), /viết hoa/);
    nemLoi(() => phanTich('NaXx'), /Không có nguyên tố/);
    nemLoi(() => phanTich('Ca(OH'), /đóng ngoặc/);
    nemLoi(() => phanTich('CaOH)2'), /Thừa/);
    nemLoi(() => phanTich('MgSO4·'), /thiếu công thức/i);
  });
  test('thiếu nguyên tử khối thì nói thiếu nguyên tố nào, không tự điền', () => {
    let loi;
    try { M('KNO3'); } catch (e) { loi = e; }
    bang(loi.thieu, ['N']);
    bang(M('KNO3', layBo({ bo: 'lop', suaLop: { N: '14' } })), 101);
  });
  test('viết chỉ số dưới', () => {
    bang(hienCongThuc('MgSO4.7H2O'), 'MgSO₄·7H₂O');
    bang(hienCongThuc('(NH4)2SO4'), '(NH₄)₂SO₄');
    bang(hienCongThuc('CaSO4·0.5H2O'), 'CaSO₄·0,5H₂O');
  });
  test('phần trăm cộng lại đúng 100', () => {
    for (const bo of [LOP, CX]) {
      const nt = phanTramNguyenTo('MgSO4·7H2O', bo).reduce((t, x) => t.cong(x.pt), phanTramNguyenTo('H2O', bo)[0].pt.nhan(0));
      dung(nt.soVoi(100) === 0);
    }
    const [muoi, nuoc] = phanTramTungPhan('MgSO4·7H2O', LOP);
    gan(muoi.pt.so(), (120 / 246) * 100, 1e-12);
    gan(nuoc.pt.so(), (126 / 246) * 100, 1e-12);
  });
  test('tách chất rắn thành các cấu tử', () => {
    bang(khaiTrien('KCl·MgCl2·6H2O', ['KCl', 'MgCl2', 'H2O']).map(String), ['1', '1', '6']);
    bang(khaiTrien('K3Na(SO4)2', ['K2SO4', 'Na2SO4', 'H2O']).map(String), ['3/2', '1/2', '0']);
    bang(khaiTrien('Na2CO3·NaHCO3·2H2O', ['Na2CO3', 'NaHCO3', 'H2O']).map(String), ['1', '1', '2']);
    bang(khaiTrien('CaSO4·2H2O', ['NaCl', 'KCl', 'H2O']), null);
    bang(khaiTrien('K2SO4', ['NaCl', 'KCl', 'H2O']), null);
  });
  test('bảng IUPAC đọc được hết thành số', () => {
    for (const [kh, m] of Object.entries(IUPAC)) dung(Number(m) > 0, kh);
  });
});

nhom('tên chất và ion chung', () => {
  test('tên muối, hydrat, muối kép', () => {
    bang(tenChat('NaCl'), 'natri clorua');
    bang(tenChat('(NH4)2SO4'), 'amoni sunfat');
    bang(tenChat('MgSO4·7H2O'), 'magie sunfat ngậm 7 nước');
    bang(tenChat('KCl·MgCl2·6H2O'), 'muối kép kali clorua – magie clorua ngậm 6 nước');
    bang(tenChat('H2O'), 'nước');
  });
  test('tên khoáng hai chiều', () => {
    bang(tenKhoang('MgCl2.KCl.6H2O'), 'cacnalit');
    bang(congThucTheoTen('Cacnalit'), 'KCl·MgCl2·6H2O');
    bang(congThucTheoTen('Thạch cao'), 'CaSO4·2H2O');
    bang(congThucTheoTen('gì đó'), null);
  });
  test('ion chung', () => {
    bang(ionChung('NaCl', 'KCl'), 'Cl');
    bang(ionChung('Na2SO4', 'NaCl'), 'Na');
    bang(ionChung('NaHCO3', 'Na2CO3'), 'Na');
    bang(ionChung('NaCl', 'K2SO4'), null);
  });
});

nhom('đơn vị', () => {
  const Mo = { A: khoiLuongMol('NaCl', LOP), B: khoiLuongMol('KCl', LOP), W: khoiLuongMol('H2O', LOP) };
  test('đổi sang % khối lượng, tổng đúng 100', () => {
    const g = sangPhanTram('25', '25', 'g100', Mo); // 25 + 25 + 100 = 150
    bang([g.A, g.B, g.W].map(String), ['50/3', '50/3', '200/3']);
    const m = sangPhanTram('100', '0', 'mol1000', Mo); // 5850 g trên 18000 g nước
    gan(m.A.so(), (5850 / 23850) * 100, 1e-12);
    for (const x of [g, m]) dung(x.A.cong(x.B).cong(x.W).soVoi(100) === 0);
  });
  test('đổi g, kg, tấn', () => {
    bang(doiKhoiLuong('1,5', 'tan', 'kg').toString(), '1500');
    bang(doiKhoiLuong('250', 'g', 'kg').chuoi(3), '0,250');
  });
});
