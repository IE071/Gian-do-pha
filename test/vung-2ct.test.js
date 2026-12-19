import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { GIA2_BEN, GIA2_HYDRAT, GIA2_KHAN, GIA2_PHAI } from './du-lieu-gia.js';
import { kiemTraHe2 } from '../js/du-lieu/kiem-tra-2ct.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { dienTich } from '../js/tinh/hinh-hoc.js';
import { hienCongThuc, khoaChat } from '../js/tinh/cong-thuc.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { baoHoaKe, doBen, phaTai, vungCua, vungTai } from '../js/tinh/vung-2ct.js';

const P = PhanSo.tao;
const K = khoaChat;
const gdCua = (he) => {
  const kq = kiemTraHe2(he, layBo());
  if (!kq.gd) throw new Error(`không dựng được: ${kq.loi.join(' | ')} ${[...kq.theoBang.values()].flatMap((b) => b.loi).join(' | ')}`);
  return kq.gd;
};
const khan = gdCua(GIA2_KHAN);
const hydrat = gdCua(GIA2_HYDRAT);
const ben = gdCua(GIA2_BEN);
const phai = gdCua(GIA2_PHAI);
const dt = (gd) => gd.vung.reduce((t, v) => t + v.daGiac.reduce((s, dg) => s + dienTich(dg.map((p) => ({ x: p.a, y: p.T }))), 0), 0);
const cao = (gd) => gd.khoang.dinh - gd.khoang.day;
// "L(20,0) + KNO₃" cho từng trường hợp tại (a, t)
const chu = (gd, p) => (p.loai === 'L' ? `L(${p.tp.A.chuoi(2)})` : hienCongThuc(gd.ran.get(p.khoa).congThuc));
const tai = (gd, a, t, sai) => phaTai(gd, P(a), P(t), sai ? P(sai) : undefined).map((th) => [th.loai, th.pha.map((p) => chu(gd, p)).join(' + ')]);

nhom('2 cấu tử: chia vùng', () => {
  test('muối khan: bốn vùng phủ kín, một điểm eutecti', () => {
    bang(khan.vung.map((v) => v.khoa.split('+')[0]), ['L', 'L1', 'L1', 'RR']);
    gan(dt(khan), 100 * cao(khan), 1e-6);
    bang(khan.baPha.map((b) => [b.loai, b.T, b.e.a]), [['eutecti', -10, 10]]);
    bang([khan.dut, khan.vach], [[], []]);
    dung(khan.khoang.day < -10, 'phải vẽ thêm một đoạn dưới eutecti');
  });
  test('hydrat không bền: điểm eutecti và điểm chuyển pha, vùng phủ kín, có vạch hydrat dừng ở điểm chuyển pha', () => {
    gan(dt(hydrat), 100 * cao(hydrat), 1e-6);
    bang(hydrat.baPha.map((b) => [b.loai, b.T]), [['eutecti', -4], ['chuyen', 30]]);
    bang(hydrat.baPha[1].giua, K('Na2SO4·10H2O'));
    bang(hydrat.vach.map((v) => [v.pha, v.den]), [[K('Na2SO4·10H2O'), 30]]);
    bang(doBen(hydrat, K('Na2SO4·10H2O')).loai, 'khong-ben');
  });
  test('muối khan tan ít đi khi đun nóng vẫn nối đúng thứ tự', () => {
    const n = hydrat.nhanh.find((x) => x.pha === K('Na2SO4'));
    bang(n.diem.map((d) => d.T), [30, 60, 100]);
    gan(n.diem[1].a, 100 / 3);
  });
  test('hydrat bền: hai nhánh hai phía gặp nhau ở điểm nóng chảy, hai điểm eutecti', () => {
    bang(ben.baPha.map((b) => b.loai), ['eutecti', 'eutecti']);
    bang(ben.nhanh.map((n) => [hienCongThuc(ben.ran.get(n.pha).congThuc), n.ben]), [['H₂O', 'phai'], ['CaCl₂·6H₂O', 'trai'], ['CaCl₂·6H₂O', 'phai'], ['CaCl₂·2H₂O', 'trai']]);
    bang([doBen(ben, K('CaCl2·6H2O')).loai, doBen(ben, K('CaCl2·2H2O')).loai], ['ben', null]);
    bang(ben.dut, []);
    // Phía trái CaCl2·2H2O (75,51 %) được phủ kín, phía phải bảng không có số liệu nên để trống.
    gan(dt(ben), ben.ran.get(K('CaCl2·2H2O')).a * cao(ben), 1e-6);
  });
  test('chuyển pha phía đặc: chất ở giữa là chất đặc muối hơn', () => {
    bang(phai.baPha.map((b) => b.loai), ['eutecti', 'eutecti', 'chuyen']);
    const b = phai.baPha[2];
    bang([b.trai, b.giua], [false, K('CaCl2·5H2O')]);
    gan(dt(phai), phai.ran.get(K('CaCl2·2H2O')).a * cao(phai), 1e-6);
  });
  test('bảng nhập lộn xộn vẫn ra cùng kết quả', () => {
    const he = structuredClone(GIA2_HYDRAT);
    he.bang.reverse();
    he.bang[1].dong.reverse();
    bang(gdCua(he).nhanh.map((n) => n.diem.map((d) => d.T)), hydrat.nhanh.map((n) => n.diem.map((d) => d.T)));
  });
  test('không có đường nước đá: vẫn vẽ phần trên, dưới 0 °C để trống', () => {
    const he = structuredClone(GIA2_KHAN);
    he.bang[0].dong.splice(0, 2);
    he.bang[0].dong[0].pha = 'KNO3';
    const gd = gdCua(he);
    bang(tai(gd, 5, 20), [['L', 'L(5,00)']]);
    bang(tai(gd, 5, -5), []);
    bang(tai(gd, 50, -5)[0][0], 'L1');
  });
  test('thiếu điểm chuyển pha thì để trống đoạn đó, không tự nối', () => {
    const he = structuredClone(GIA2_HYDRAT);
    he.bang[0].dong.pop();
    const gd = gdCua(he);
    bang(gd.dut.map((d) => d.loai), ['chuyen']);
    bang(tai(gd, 30, 40), []);
    bang(tai(gd, 10, 80), [['L', 'L(10,00)']]);
  });
});

nhom('2 cấu tử: các pha tại một điểm', () => {
  test('dung dịch, có tinh thể, đường bão hòa, hai chất rắn', () => {
    bang(tai(khan, 20, 50), [['L', 'L(20,00)']]);
    bang(tai(khan, 50, 10), [['L1', 'L(20,00) + KNO₃']]);
    bang(tai(khan, 50, 30), [['L1', 'L(30,00) + KNO₃']]); // nội suy giữa 10 °C và 50 °C
    bang(tai(khan, 40, 50), [['bao-hoa', 'L(40,00)']]);
    bang(tai(khan, 3, -5), [['L1', 'H₂O + L(6,00)']]);
    bang(tai(khan, 50, -11), [['RR', 'H₂O + KNO₃']]);
    bang(tai(khan, 0, 50), [['L', 'L(0,00)']]);
    bang(tai(khan, 0, -5), [['R', 'H₂O']]);
    bang(tai(khan, 100, 50), [['R', 'KNO₃']]);
    bang(tai(khan, 0, 0), [['bao-hoa', 'L(0,00)']]);
  });
  test('ngoài khoảng nhiệt độ có số liệu thì không trả lời', () => {
    bang([tai(khan, 20, 101), tai(khan, 20, -40)], [[], []]);
  });
  test('đúng nhiệt độ eutecti: lúc vừa chạm và lúc đã chuyển xong', () => {
    bang(tai(khan, 50, -10), [['L1', 'L(10,00) + KNO₃'], ['RR', 'H₂O + KNO₃']]);
    bang(tai(khan, 5, -10), [['L1', 'H₂O + L(10,00)'], ['RR', 'H₂O + KNO₃']]);
    bang(tai(khan, 10, -10), [['bao-hoa', 'L(10,00)'], ['RR', 'H₂O + KNO₃']]);
    bang(phaTai(khan, P(50), P(-10)).map((x) => x.luc), ['truoc', 'sau']);
  });
  test('đúng nhiệt độ chuyển pha: ba kiểu kết thúc tùy điểm nằm bên nào vạch hydrat (44,10 %)', () => {
    bang(tai(hydrat, 40, 30), [['L1', 'L(35,00) + Na₂SO₄'], ['L1', 'L(35,00) + Na₂SO₄·10H₂O']]);
    bang(tai(hydrat, 60, 30), [['L1', 'L(35,00) + Na₂SO₄'], ['RR', 'Na₂SO₄·10H₂O + Na₂SO₄']]);
    bang(tai(hydrat, '44.1', 30, '0.005'), [['L1', 'L(35,00) + Na₂SO₄'], ['R', 'Na₂SO₄·10H₂O']]);
    bang(tai(hydrat, 35, 30), [['bao-hoa', 'L(35,00)']]);
    bang(tai(hydrat, 20, 30), [['L', 'L(20,00)']]);
  });
  test('chuyển pha phía đặc', () => {
    bang(tai(phai, 58, 20), [['L1', 'CaCl₂·6H₂O + L(60,00)'], ['L1', 'CaCl₂·5H₂O + L(60,00)']]);
    bang(tai(phai, 52, 20), [['L1', 'CaCl₂·6H₂O + L(60,00)'], ['RR', 'CaCl₂·6H₂O + CaCl₂·5H₂O']]);
    bang(tai(phai, 52, 15), [['RR', 'CaCl₂·6H₂O + CaCl₂·5H₂O']]);
    bang(tai(phai, 60, 15)[0][1], 'CaCl₂·5H₂O + L(62,50)');
  });
  test('vạch hydrat và hydrat bền', () => {
    bang(tai(hydrat, '44.1', 10, '0.005'), [['R', 'Na₂SO₄·10H₂O']]);
    bang(tai(ben, 45, 10)[0][1], 'L(43,56) + CaCl₂·6H₂O');
    bang(tai(ben, 55, 22)[0][1], 'CaCl₂·6H₂O + L(56,54)');
    bang(tai(ben, '50.68', 30, '0.005'), [['bao-hoa', 'L(50,68)']]);
    bang(tai(ben, 90, 50), []);
  });
  test('điểm gõ bằng số đã làm tròn vẫn được nhận là nằm trên đường bão hòa', () => {
    bang(tai(hydrat, '33.33', 60, '0.005')[0][0], 'bao-hoa');
    bang(tai(hydrat, '33.33', 60)[0][0], 'L');
  });
  test('vùng tô màu khớp với các pha tính được, ở mọi chỗ', () => {
    for (const gd of [khan, hydrat, ben, phai]) {
      for (let t = Math.ceil(gd.khoang.day) + 0.5; t < gd.khoang.dinh; t += 3.7) {
        for (let a = 0.35; a < 100; a += 2.3) {
          const th = phaTai(gd, P(a.toFixed(2)), P(t.toFixed(2)))[0];
          if (th?.loai === 'bao-hoa') continue;
          bang(vungCua(gd, th)?.khoa ?? null, vungTai(gd, Number(a.toFixed(2)), Number(t.toFixed(2)))?.khoa ?? null, `(${a}; ${t})`);
        }
      }
    }
  });
  test('thêm muối vào thì chất nào kết tinh trước', () => {
    const b = (gd, a, t) => { const k = baoHoaKe(gd, P(a), P(t)); return k && [hienCongThuc(gd.ran.get(k.khoa).congThuc), k.tan.a.chuoi(2)]; };
    bang([b(hydrat, 5, 20), b(hydrat, 5, 60), b(hydrat, 50, 60)], [['Na₂SO₄·10H₂O', '20,00'], ['Na₂SO₄', '33,33'], null]);
  });
});
