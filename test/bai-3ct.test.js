// Test các dạng bài 3 cấu tử, chạy trên SỐ LIỆU GIẢ (test/du-lieu-gia.js), không phải số liệu thật.
import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { GIA_DON_GIAN, GIA_MUOI_KEP } from './du-lieu-gia.js';
import { chuanGianDo } from '../js/du-lieu/gian-do.js';
import { du3, giai3 as giai, co, het, luong, luongCua, namBuocKhop } from './tro-giup-bai.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { diTheo3, tp3 } from '../js/tinh/duong-3ct.js';

const P = PhanSo.tao;
const HAI = chuanGianDo({ bangId: ['gia-1-t10', 'gia-1-t90'] });
const NACL = khoaChat('NaCl');
const KCL = khoaChat('KCl');
const CAR = khoaChat('KCl·MgCl2·6H2O');

nhom('dò đường đi 3 cấu tử', () => {
  test('bay hơi M₀ (10; 5) ở 10 °C: cắt đường bão hòa NaCl rồi đường E–NaCl', () => {
    const { lop: [l] } = du3(GIA_DON_GIAN);
    const di = diTheo3(l.dn, l.ran, tp3(P(10), P(5)), tp3(P(200).chia(3), P(100).chia(3)));
    bang(di.khuc.map((k) => k.th.loai), ['L', 'L1', 'L2']);
    bang(di.doi.map((d) => [d.tp.A.chuoi(2), d.tp.B.chuoi(2)]), [['24,00', '12,00'], ['33,33', '16,67']]);
  });
  test('đi qua đúng điểm E: một chỗ đổi pha', () => {
    const { lop: [l] } = du3(GIA_DON_GIAN);
    const di = diTheo3(l.dn, l.ran, tp3(P(10), P(10)), tp3(P(50), P(50)));
    bang(di.khuc.map((k) => k.th.loai), ['L', 'L2']);
    bang(di.doi[0].tp.A.chuoi(2), '20,00');
  });
});

nhom('trạng thái điểm hệ 3 cấu tử', () => {
  test('điểm trong tam giác ba pha: đề, 5 bước, kiểm tra chéo', () => {
    const kq = giai(GIA_DON_GIAN, 'trang-thai', { m: 200, a: 25, b: 20 });
    namBuocKhop(kq);
    co(kq, 'Cho hệ M₀ (10 °C; 25 % NaCl, 20 % KCl), khối lượng 200 g.');
    bang(luong(kq.donBay[0]), ['E: 183,33', 'S₁: 13,33', 'S₂: 3,33']);
  });
  test('dung dịch chưa bão hòa: so với đường bão hòa trên tia từ đỉnh nước', () => {
    const kq = giai(GIA_DON_GIAN, 'trang-thai', { m: 100, a: 10, b: 5 });
    namBuocKhop(kq);
    co(kq, 'chưa bão hòa');
  });
});

nhom('bay hơi 3 cấu tử', () => {
  test('bay hơi tới vừa bão hòa: NaCl bắt đầu kết tinh sau 58,33 g nước', () => {
    const kq = giai(GIA_DON_GIAN, 'bay-hoi-bao-hoa', { m: 100, a: 10, b: 5 });
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 58,33 g.');
    bang(kq.hinh.diem.map((d) => d.ky), ['M₀', 'M₁']);
  });
  test('bay hơi tới khi muối thứ hai bắt đầu kết tinh: 70 g nước', () => {
    const kq = giai(GIA_DON_GIAN, 'bay-hoi-muoi-hai', { m: 100, a: 10, b: 5 });
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 70,00 g.');
    bang(kq.dienBien.hang.map((h) => h[0]), ['M₀', 'M₁', 'M₂']);
    bang(luong(kq.donBay[0]), ['E: 25,00', 'S: 5,00']);
  });
  test('bay hơi tới cạn: 85 g nước, còn 10 g NaCl và 5 g KCl', () => {
    const kq = giai(GIA_DON_GIAN, 'bay-hoi-can', { m: 100, a: 10, b: 5 });
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 85,00 g.');
    bang(kq.dienBien.hang.map((h) => h[0]), ['M₀', 'M₁', 'M₂', 'Q']);
  });
  test('bay hơi thu nhiều nhất NaCl sạch: 70 g nước, 5 g NaCl (50 %)', () => {
    const kq = giai(GIA_DON_GIAN, 'bay-hoi-sach', { m: 100, a: 10, b: 5 });
    namBuocKhop(kq);
    co(kq, 'Bay hơi nhiều nhất 70,00 g nước, thu được 5,00 g halit (NaCl) sạch.', '50,00 %');
  });
  test('bay hơi qua đúng E: hai muối cùng kết tinh, không thu riêng được', () => {
    const kq = giai(GIA_DON_GIAN, 'bay-hoi-bao-hoa', { m: 100, a: 10, b: 10 });
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 50,00 g.');
    co(giai(GIA_DON_GIAN, 'bay-hoi-sach', { m: 100, a: 10, b: 10 }), 'không thu được muối nào sạch');
    co(giai(GIA_DON_GIAN, 'bay-hoi-can', { m: 100, a: 10, b: 10 }), 'Nước bay hơi: 80,00 g.');
  });
  test('bay hơi tới % cho trước theo nước, theo NaCl', () => {
    const w = giai(GIA_DON_GIAN, 'bay-hoi-phan-tram', { m: 100, a: 10, b: 5, k: 'W', x: 60 });
    namBuocKhop(w);
    co(w, 'Nước bay hơi: 62,50 g.');
    const a = giai(GIA_DON_GIAN, 'bay-hoi-phan-tram', { m: 100, a: 10, b: 5, k: 'A', x: 30 });
    namBuocKhop(a);
    co(a, 'Nước bay hơi: 66,67 g.');
    dung(/phải/.test(giai(GIA_DON_GIAN, 'bay-hoi-phan-tram', { m: 100, a: 10, b: 5, k: 'W', x: 90 }).khongDuoc?.[0]), 'bay hơi mà % nước tăng');
  });
  test('đề vô lý thì báo', () => {
    co(giai(GIA_DON_GIAN, 'bay-hoi-can', { m: 100, a: 70, b: 40 }), 'tổng hai muối là 110 %, quá 100');
  });
});

nhom('thêm nước 3 cấu tử', () => {
  test('thêm nước tới tan hết: 83,33 g', () => {
    const kq = giai(GIA_DON_GIAN, 'them-nuoc-tan-het', { m: 100, a: 40, b: 30 });
    namBuocKhop(kq);
    co(kq, 'Nước thêm vào: 83,33 g.');
    bang(kq.dienBien.hang.map((h) => h[0]), ['M₀', 'M₁', 'M₂']);
  });
  test('thêm nước tới % cho trước: 20 % NaCl', () => {
    const kq = giai(GIA_DON_GIAN, 'them-nuoc-phan-tram', { m: 100, a: 40, b: 30, k: 'A', x: 20 });
    namBuocKhop(kq);
    co(kq, 'Nước thêm vào: 100,00 g.');
  });
  test('thêm nước giữ NaCl: KCl tan hết sau 60 g nước', () => {
    const kq = giai(GIA_DON_GIAN, 'them-nuoc-giu-mot', { m: 100, a: 40, b: 30, ran: NACL });
    namBuocKhop(kq);
    co(kq, 'Nước thêm vào: 60,00 g.', 'Phần rắn giữ lại là', '10,00 g', '25,00 %', 'Thêm quá 83,33 g nước thì');
    bang(luong(kq.donBay[0]), ['E: 150,00', 'S: 10,00']);
  });
  test('thêm nước không giữ được KCl thì giải thích', () => {
    const kq = giai(GIA_DON_GIAN, 'them-nuoc-giu-mot', { m: 100, a: 40, b: 30, ran: KCL });
    dung(!!kq.khongDuoc, het(kq));
    co(kq, 'Thêm nước thì xinvin (KCl) tan hết trước (ở M₁), còn lại halit (NaCl)');
  });
});

nhom('thêm muối, trộn 3 cấu tử', () => {
  test('thêm KCl vào dung dịch chưa bão hòa: NaCl bị đẩy ra trước', () => {
    const kq = giai(GIA_DON_GIAN, 'them-muoi-bao-hoa', { m: 100, a: 27, b: 5, ran: KCL });
    namBuocKhop(kq);
    co(kq, 'thêm vào: 2,50 g.', 'chất kết tinh là halit (NaCl) chứ không phải xinvin (KCl)');
  });
  test('thêm KCl vào dung dịch đã bão hòa NaCl: NaCl kết tinh ngay', () => {
    const kq = giai(GIA_DON_GIAN, 'them-muoi-bao-hoa', { m: 100, a: 25, b: 10, ran: KCL });
    co(kq, 'bão hòa');
  });
  test('muối kép không bền: carnalit gặp nước tách KCl', () => {
    const kq = giai(GIA_MUOI_KEP, 'diem-chuyen', { m: 100, ran: CAR });
    namBuocKhop(kq);
    co(kq, 'muối kép không bền, gặp nước thì bị phân hủy');
    gan(luongCua(kq.donBay[0], KCL), 21.58, 0.05);
  });
  test('trộn hai phần, rồi ba phần qua điểm trung gian K', () => {
    const hai = giai(GIA_DON_GIAN, 'tron', { m1: 100, a1: 10, b1: 10, m2: 100, a2: 40, b2: 30 });
    namBuocKhop(hai);
    co(hai, 'Sau khi trộn: 200,00 g, 25,00 % NaCl, 20,00 % KCl.');
    bang(luong(hai.donBay[0]), ['E: 183,33', 'S₁: 13,33', 'S₂: 3,33']);
    const ba = giai(GIA_DON_GIAN, 'tron', { m1: 100, a1: 10, b1: 10, m2: 100, a2: 40, b2: 30, m3: 50, a3: 0, b3: 0 });
    namBuocKhop(ba);
    co(ba, 'K chỉ là bước tính', 'Sau khi trộn: 250,00 g, 20,00 % NaCl, 16,00 % KCl.', 'chưa bão hòa');
    dung(!!giai(GIA_DON_GIAN, 'tron', { m1: 100, a1: 10, b1: 10, m2: 100, a2: 40, b2: 30, m3: 50 }).khongDuoc, 'phần 3 thiếu %');
  });
});

nhom('bài 3 cấu tử hai nhiệt độ', () => {
  test('đổi 10 → 90 °C: NaCl tan bớt, KCl tan hết', () => {
    const kq = giai(GIA_DON_GIAN, 'doi-nhiet-do', { m: 200, a: 25, b: 20, lop: 0 }, {}, HAI);
    namBuocKhop(kq);
    co(kq, 'Từ 10 °C sang 90 °C: halit (NaCl) tan bớt 8,57 g; xinvin (KCl) tan hết (3,33 g)');
    bang(kq.donBay.map((x) => x.lop), [0, 1]);
  });
  test('một nhiệt độ thì báo cần hai', () => {
    dung(!!giai(GIA_DON_GIAN, 'doi-nhiet-do', { m: 200, a: 25, b: 20 }).khongDuoc);
  });
  test('chu trình tách KCl khỏi nguyên liệu 60 % NaCl, 40 % KCl', () => {
    const kq = giai(GIA_DON_GIAN, 'chu-trinh', { m: 100, a: 60, b: 40, ran: KCL }, {}, HAI);
    namBuocKhop(kq);
    co(kq, 'thu 40,00 g xinvin (KCl), lọc bỏ 60,00 g halit (NaCl)', 'Nước cái E₁₀ quay vòng 400,00 g; dung dịch nóng E₉₀ 400,00 g',
      'phải thêm 40,00 g nước vào E₉₀ (tới P)', 'lúc hòa tan nóng phải bay hơi 40,00 g nước', 'chỉ 33,33 % lượng KCl',
      'Nếu halit (NaCl) cũng kết tinh thì sản phẩm bị lẫn', 'x = 18,18, y = 27,27', 'hỗn hợp muối khan, chưa có dung dịch');
  });
  test('chu trình chọn nhầm NaCl thì giải thích', () => {
    const kq = giai(GIA_DON_GIAN, 'chu-trinh', { m: 100, a: 60, b: 40, ran: NACL }, {}, HAI);
    dung(!!kq.khongDuoc);
    co(kq, 'không tách được halit (NaCl)');
  });
});
