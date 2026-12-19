// Test các dạng bài 3 cấu tử, chạy trên SỐ LIỆU GIẢ (test/du-lieu-gia.js), không phải số liệu thật.
import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { GIA_DON_GIAN, GIA_MUOI_KEP } from './du-lieu-gia.js';
import { chuanGianDo, dungLop } from '../js/du-lieu/gian-do.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { DANG_3, boi3 } from '../js/tinh/dang-bai.js';
import { diTheo3, tp3 } from '../js/tinh/duong-3ct.js';

const P = PhanSo.tao;
const BO = layBo();
const HAI = chuanGianDo({ bangId: ['gia-1-t10', 'gia-1-t90'] });
const du = (he, g = chuanGianDo({})) => dungLop(he, g, BO);
/** Giải dạng id; số đề cho viết như người dùng gõ, ran và lop giữ nguyên. */
function giai(he, id, de, tuy = {}, g = undefined) {
  const so = Object.fromEntries(Object.entries(de).filter(([k]) => k !== 'lop').map(([k, v]) => [k, k === 'ran' ? v : P(v)]));
  return DANG_3.find((d) => d.id === id).giai(boi3(du(he, g), { ...tuy, lop: de.lop ?? 0 }), so);
}
const het = (kq) => [...(kq.ketQua || []), ...(kq.khongDuoc || []), ...(kq.buoc || []).flatMap((b) => [b.ten, ...b.giai, ...b.dong])].join('\n');
const co = (kq, ...doan) => doan.forEach((d) => dung(het(kq).includes(d), `thiếu "${d}" trong:\n${het(kq)}`));
const NACL = khoaChat('NaCl');
const KCL = khoaChat('KCl');
const CAR = khoaChat('KCl·MgCl2·6H2O');

nhom('dò đường đi 3 cấu tử', () => {
  test('bay hơi M₀ (10; 5) ở 10 °C: cắt đường bão hòa NaCl rồi đường E–NaCl', () => {
    const { lop: [l] } = du(GIA_DON_GIAN);
    const di = diTheo3(l.dn, l.ran, tp3(P(10), P(5)), tp3(P(200).chia(3), P(100).chia(3)));
    bang(di.khuc.map((k) => k.th.loai), ['L', 'L1', 'L2']);
    bang(di.doi.map((d) => [d.tp.A.chuoi(2), d.tp.B.chuoi(2)]), [['24,00', '12,00'], ['33,33', '16,67']]);
  });
  test('đi qua đúng điểm E: một chỗ đổi pha', () => {
    const { lop: [l] } = du(GIA_DON_GIAN);
    const di = diTheo3(l.dn, l.ran, tp3(P(10), P(10)), tp3(P(50), P(50)));
    bang(di.khuc.map((k) => k.th.loai), ['L', 'L2']);
    bang(di.doi[0].tp.A.chuoi(2), '20,00');
  });
});

nhom('bài 3 cấu tử ở một nhiệt độ', () => {
  test('mô tả điểm hệ trong vùng ba pha', () => {
    const kq = giai(GIA_DON_GIAN, 'mo-ta-3', { m: '200', a: '25', b: '20' });
    co(kq, 'Ở 10 °C điểm hệ nằm trong vùng kết tinh cả NaCl và KCl, đã kết tinh', 'Gồm dung dịch E 183,33 g + NaCl rắn 13,33 g + KCl rắn 3,33 g');
  });
  test('bay hơi: NaCl rồi KCl kết tinh, nước tối đa để chỉ thu NaCl, lúc cạn', () => {
    const kq = giai(GIA_DON_GIAN, 'bay-hoi-3', { m: '100', a: '10', b: '5' });
    co(kq, 'NaCl bắt đầu kết tinh khi đã bay hơi 58,33 g nước (M₁)', 'KCl bắt đầu kết tinh khi đã bay hơi 70,00 g nước (M₂)',
      'Muốn chỉ thu NaCl rắn thì bay hơi nhiều nhất 70,00 g nước, được 5,00 g (5,00 g NaCl, bằng 50,00 % lượng NaCl lúc đầu)',
      'Cạn (hết dung dịch) khi đã bay hơi 85,00 g nước (Q), còn 15,00 g chất rắn: 10,00 g NaCl rắn + 5,00 g KCl rắn');
    bang(kq.dienBien.hang.map((h) => h[0]), ['M₀', 'M₁', 'M₂', 'Q']);
    bang(kq.donBay.length, 2);
  });
  test('bay hơi qua đúng E: hai muối cùng kết tinh', () => {
    const kq = giai(GIA_DON_GIAN, 'bay-hoi-3', { m: '100', a: '10', b: '10' });
    co(kq, 'NaCl và KCl cùng bắt đầu kết tinh khi đã bay hơi 50,00 g nước (M₁), nên không thu riêng được muối nào', 'bay hơi 80,00 g nước (Q)');
  });
  test('thêm nước giữ NaCl: KCl tan hết sau 60 g nước', () => {
    const kq = giai(GIA_DON_GIAN, 'them-nuoc-3', { m: '100', a: '40', b: '30', ran: NACL });
    co(kq, 'Thêm 60,00 g nước thì KCl vừa tan hết (M₁), còn lại 10,00 g NaCl rắn và 150,00 g dung dịch',
      'Phần rắn giữ lại chứa 10,00 g NaCl, bằng 25,00 % lượng NaCl lúc đầu', 'Thêm quá 83,33 g nước thì NaCl cũng tan hết');
  });
  test('thêm nước không giữ được KCl thì giải thích', () => {
    const kq = giai(GIA_DON_GIAN, 'them-nuoc-3', { m: '100', a: '40', b: '30', ran: KCL });
    dung(!!kq.khongDuoc);
    co(kq, 'Thêm nước thì KCl tan hết trước (ở M₁), còn lại NaCl');
  });
  test('thêm KCl vào dung dịch chưa bão hòa: NaCl bị đẩy ra trước', () => {
    const kq = giai(GIA_DON_GIAN, 'them-muoi-3', { m: '100', a: '27', b: '5', ran: KCL });
    co(kq, 'Thêm 2,50 g KCl thì bắt đầu kết tinh NaCl (M₁)', 'Thêm 17,67 g KCl thì bắt đầu kết tinh KCl (M₂)', 'Chất kết tinh đầu tiên là NaCl chứ không phải KCl');
  });
  test('thêm KCl vào dung dịch đã bão hòa NaCl: NaCl kết tinh ngay', () => {
    const kq = giai(GIA_DON_GIAN, 'them-muoi-3', { m: '100', a: '25', b: '10', ran: KCL });
    co(kq, 'Vừa thêm KCl là NaCl kết tinh ngay');
  });
  test('muối kép không bền: carnalit gặp nước tách KCl', () => {
    const kq = giai(GIA_MUOI_KEP, 'muoi-kep-3', { m: '100', ran: CAR });
    co(kq, 'là muối kép không bền ở 10 °C', 'vừa phân hủy hết (M₁)', 'tan hết hoàn toàn (M₂)');
    const kcl = kq.donBay[0].kq.pha.find((p) => p.khoa === KCL).m.so();
    gan(kcl, 21.58, 0.05);
  });
  test('trộn hai phần, rồi ba phần qua điểm trung gian K', () => {
    const hai = giai(GIA_DON_GIAN, 'tron-3', { m1: '100', a1: '10', b1: '10', m2: '100', a2: '40', b2: '30' });
    co(hai, 'Trộn xong được 200,00 g: 25,00 % NaCl, 20,00 % KCl', 'dung dịch E 183,33 g + NaCl rắn 13,33 g + KCl rắn 3,33 g');
    const ba = giai(GIA_DON_GIAN, 'tron-3', { m1: '100', a1: '10', b1: '10', m2: '100', a2: '40', b2: '30', m3: '50', a3: '0', b3: '0' });
    co(ba, 'K chỉ là bước tính', 'Trộn xong được 250,00 g: 20,00 % NaCl, 16,00 % KCl', 'chưa bão hòa');
    const thieu = giai(GIA_DON_GIAN, 'tron-3', { m1: '100', a1: '10', b1: '10', m2: '100', a2: '40', b2: '30', m3: '50' });
    dung(!!thieu.khongDuoc);
  });
  test('đề vô lý thì báo', () => {
    co(giai(GIA_DON_GIAN, 'bay-hoi-3', { m: '100', a: '70', b: '40' }), 'tổng hai muối là 110 %, quá 100');
  });
});

nhom('bài 3 cấu tử hai nhiệt độ', () => {
  test('đổi 10 → 90 °C: NaCl tan bớt, KCl tan hết', () => {
    const kq = giai(GIA_DON_GIAN, 'doi-nhiet-do-3', { m: '200', a: '25', b: '20', lop: 0 }, {}, HAI);
    co(kq, 'Từ 10 °C sang 90 °C: NaCl tan bớt 8,57 g; KCl tan hết (3,33 g)');
    bang(kq.donBay.map((x) => x.lop), [0, 1]);
  });
  test('một nhiệt độ thì báo cần hai', () => {
    dung(!!giai(GIA_DON_GIAN, 'doi-nhiet-do-3', { m: '200', a: '25', b: '20' }).khongDuoc);
  });
  test('chu trình tách KCl khỏi nguyên liệu 60 % NaCl, 40 % KCl', () => {
    const kq = giai(GIA_DON_GIAN, 'chu-trinh-3', { m: '100', a: '60', b: '40', ran: KCL }, {}, HAI);
    co(kq, 'thu 40,00 g KCl, lọc bỏ 60,00 g NaCl', 'Nước cái E₁₀ quay vòng 400,00 g; dung dịch nóng E₉₀ 400,00 g',
      'phải thêm 40,00 g nước vào E₉₀ (tới P)', 'lúc hòa tan nóng phải bay hơi 40,00 g nước', 'chỉ 33,33 % lượng KCl',
      'Vì sao pha loãng trước rồi mới làm lạnh', 'điểm E₉₀ đã kết tinh', 'x = 18,18, y = 27,27');
    dung(!het(kq).includes('lệch'), 'cân bằng muối phải khớp');
  });
  test('chu trình chọn nhầm NaCl thì giải thích', () => {
    const kq = giai(GIA_DON_GIAN, 'chu-trinh-3', { m: '100', a: '60', b: '40', ran: NACL }, {}, HAI);
    dung(!!kq.khongDuoc);
    co(kq, 'không tách được NaCl');
  });
});
