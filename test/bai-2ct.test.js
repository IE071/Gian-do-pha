// Test các dạng bài 2 cấu tử, chạy trên SỐ LIỆU GIẢ (test/du-lieu-gia.js), không phải số liệu thật.
import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { GIA2_HYDRAT, GIA2_KHAN } from './du-lieu-gia.js';
import { dungLop2 } from '../js/du-lieu/gian-do.js';
import { BO, giai2 as giai, co, het, luong, namBuocKhop } from './tro-giup-bai.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { chatRan2 } from '../js/tinh/dang-bai.js';
import { diTheo } from '../js/tinh/duong-2ct.js';

const P = PhanSo.tao;
const KNO3 = khoaChat('KNO3');
const HYD = khoaChat('Na2SO4·10H2O');

nhom('dò đường đi 2 cấu tử', () => {
  test('đường ngang ở 30 °C: chạm đường bão hòa KNO₃ ở 30 %', () => {
    const { lop } = dungLop2(GIA2_KHAN, BO);
    const di = diTheo(lop.gd, { truc: 'a', co: P(30), tu: P(10), den: P(60) });
    bang(di.doi.map((d) => d.u.toString()), ['30']);
    bang(di.khuc.map((k) => k.ds[0].loai), ['L', 'L1']);
  });
  test('đường dọc ở 50 %: kết tinh ở 200/3 °C, eutecti ở −10 °C có hai trường hợp', () => {
    const { lop } = dungLop2(GIA2_KHAN, BO);
    const di = diTheo(lop.gd, { truc: 't', co: P(50), tu: P(100), den: P(-15) });
    bang(di.doi.map((d) => d.u.toString()), ['200/3', '-10']);
    bang(di.doi.map((d) => d.ds.length), [1, 2]);
    bang(di.khuc.map((k) => k.ds[0].loai), ['L', 'L1', 'RR']);
  });
});

nhom('trạng thái điểm hệ 2 cấu tử', () => {
  test('điểm trong vùng kết tinh: đề bằng lời, 5 bước, kiểm tra chéo', () => {
    const kq = giai(GIA2_KHAN, 'trang-thai', { m: 100, a: 50, t: 10 });
    namBuocKhop(kq);
    co(kq, 'Cho hệ M₀ (10 °C; 50 % KNO₃), khối lượng 100 g.', 'dung dịch bão hòa diêm tiêu kali (KNO₃) chứa 20,00 % KNO₃',
      'Đã kết tinh: dung dịch 62,50 g (20,00 % KNO₃) + tinh thể diêm tiêu kali (KNO₃) 37,50 g.');
  });
  test('đúng nhiệt độ eutecti: hai trường hợp', () => {
    const kq = giai(GIA2_KHAN, 'trang-thai', { m: 100, a: 50, t: -10 });
    namBuocKhop(kq);
    bang(kq.donBay.map((x) => x.ten), ['Làm lạnh vừa chạm −10 °C', 'Đã chuyển pha xong ở −10 °C']);
  });
  test('dung dịch chưa bão hòa: so với % bão hòa và % bắt đầu đông đá', () => {
    const kq = giai(GIA2_KHAN, 'trang-thai', { m: 100, a: 8, t: -5 });
    co(kq, 'M₀ có 8 % > 6,00 % nên chưa có nước đá', 'vùng dung dịch chưa bão hòa (L)');
  });
});

nhom('bay hơi, thêm nước 2 cấu tử', () => {
  test('bay hơi tới vừa bão hòa: đọc thẳng dòng số liệu', () => {
    const kq = giai(GIA2_KHAN, 'bay-hoi-bao-hoa', { m: 100, a: 10, t: 50 });
    namBuocKhop(kq);
    co(kq, 'Tính lượng nước cần bay hơi đẳng nhiệt ở 50 °C để dung dịch vừa bão hòa', 'Nước bay hơi: 75,00 g.', 'Ở M₁: dung dịch 25,00 g (40,00 % KNO₃).',
      'lấy thẳng từ dòng 5', 'm_{M₁} = m_{M₀} × {NM₀|NM₁} = 100 × {10 − 0|40 − 0} = 25,00 g');
    bang(kq.hinh.diem.map((d) => d.ky), ['M₀', 'M₁']);
  });
  test('bay hơi tới vừa bão hòa: nội suy, ghi rõ', () => {
    const kq = giai(GIA2_KHAN, 'bay-hoi-bao-hoa', { m: 100, a: 10, t: 30 });
    co(kq, 'Nước bay hơi: 66,67 g.', 'nội suy thẳng', '%KNO₃ của M₁ = 20,00 + (40,00 − 20,00) × {30 − 10|50 − 10} = 30,00');
  });
  test('đã có tinh thể thì không bay hơi tới vừa bão hòa được', () => {
    const kq = giai(GIA2_KHAN, 'bay-hoi-bao-hoa', { m: 100, a: 50, t: 10 });
    dung(kq.khongDuoc && /quá bão hòa/.test(kq.khongDuoc[0]), het(kq));
    dung(!!kq.de, 'vẫn phải có đề bài');
  });
  test('bay hơi tới 50 %: qua điểm bắt đầu kết tinh, kiểm tra chéo có điều kiện dừng', () => {
    const kq = giai(GIA2_KHAN, 'bay-hoi-phan-tram', { m: 100, a: 10, t: 30, x: 50 });
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 80,00 g.', 'Đi tới M₁ (30,00 % KNO₃) thì điểm hệ chạm đường bão hòa diêm tiêu kali (KNO₃): bắt đầu kết tinh diêm tiêu kali (KNO₃).',
      'Dừng ở M₂ (50,00 % KNO₃) vì tại đây cả hệ có đúng 50 % KNO₃.', 'Điều kiện dừng');
    bang(luong(kq.donBay[0]), ['L: 14,29', 'S: 5,71']);
    bang(kq.dienBien.hang.map((r) => r[0]), ['M₀', 'M₁', 'M₂']);
  });
  test('% cần đạt sai chiều thì giải thích, không ép ra số', () => {
    dung(/phải lớn hơn 10 %/.test(giai(GIA2_KHAN, 'bay-hoi-phan-tram', { m: 100, a: 10, t: 30, x: 5 }).khongDuoc[0]), 'bay hơi');
    dung(/phải nhỏ hơn 10 %/.test(giai(GIA2_KHAN, 'them-nuoc-phan-tram', { m: 100, a: 10, t: 30, x: 20 }).khongDuoc[0]), 'thêm nước');
  });
  test('thêm nước tới 10 %: tinh thể tan hết giữa đường', () => {
    const kq = giai(GIA2_KHAN, 'them-nuoc-phan-tram', { m: 100, a: 50, t: 10, x: 10 });
    namBuocKhop(kq);
    co(kq, 'Nước thêm vào: 400,00 g.', 'Đi tới M₁ (20,00 % KNO₃) thì điểm hệ chạm đường bão hòa diêm tiêu kali (KNO₃): diêm tiêu kali (KNO₃) tan hết.',
      'Ở M₂ cả hệ 500,00 g là dung dịch 500,00 g (10,00 % KNO₃).');
  });
  test('thêm nước tới tan hết, báo luôn lúc nước đá bắt đầu tách ra', () => {
    const kq = giai(GIA2_KHAN, 'them-nuoc-tan-het', { m: 100, a: 50, t: -5 });
    namBuocKhop(kq);
    co(kq, 'Nước thêm vào: 300,00 g.', 'Ở M₁: dung dịch 400,00 g (12,50 % KNO₃).', 'Thêm quá 733,33 g nước thì nước đá bắt đầu tách ra (ở 6,00 % KNO₃).');
  });
  test('tinh thể là nước đá, hoặc đã đông đặc hết: không tan bằng nước', () => {
    dung(/nước đá/.test(giai(GIA2_KHAN, 'them-nuoc-tan-het', { m: 100, a: 3, t: -5 }).khongDuoc[0]), 'nước đá');
    const kq = giai(GIA2_KHAN, 'them-nuoc-tan-het', { m: 100, a: 50, t: -15 });
    dung(kq.khongDuoc?.some((x) => x.includes('đun nóng lên trên −10 °C')), het(kq));
  });
  test('đúng nhiệt độ eutecti thì không giữ nhiệt độ mà tính được', () => {
    dung(/ba pha cùng có mặt/.test(giai(GIA2_KHAN, 'bay-hoi-phan-tram', { m: 100, a: 5, t: -10, x: 20 }).khongDuoc[0]), 'eutecti');
  });
  test('bay hơi qua vạch hydrat: hết dung dịch, bắt đầu có muối khan', () => {
    const kq = giai(GIA2_HYDRAT, 'bay-hoi-phan-tram', { m: 100, a: 10, t: 20, x: 60 });
    namBuocKhop(kq);
    bang(kq.dienBien.hang.map((r) => r[5]), ['Ban đầu', 'Bắt đầu kết tinh mirabilit (Na₂SO₄·10H₂O)', 'Hết dung dịch, bắt đầu có thenardit (Na₂SO₄)', 'Điểm dừng']);
    const x = 14200 / 322;
    gan(kq.donBay[0].kq.pha[0].m.so(), (100 * 10 / 60) * (100 - 60) / (100 - x), 1e-9);
  });
  test('bay hơi tới cạn: muối khan, rồi muối ngậm nước', () => {
    const kq = giai(GIA2_KHAN, 'bay-hoi-can', { m: 100, a: 10, t: 30 });
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 90,00 g.', 'Ở Q: tinh thể diêm tiêu kali (KNO₃) 10,00 g.');
    const hyd = giai(GIA2_HYDRAT, 'bay-hoi-can', { m: 100, a: 10, t: 20 });
    namBuocKhop(hyd);
    const x = 14200 / 322;
    gan(hyd.donBay[0].kq.pha[0].m.so(), 1000 / x, 1e-9);
    co(hyd, 'hết dung dịch');
  });
});

nhom('thêm muối, trộn 2 cấu tử', () => {
  test('thêm KNO₃ tới vừa bão hòa', () => {
    const kq = giai(GIA2_KHAN, 'them-muoi-bao-hoa', { m: 100, a: 10, t: 30, ran: KNO3 });
    namBuocKhop(kq);
    co(kq, 'Diêm tiêu kali (KNO₃) thêm vào: 28,57 g.', 'Ở M₁: dung dịch 128,57 g (30,00 % KNO₃).', 'm_{X} = m_{M₀} × {M₀M₁|M₁X} = 100 × {30 − 10|100 − 30} = 28,57 g');
  });
  test('thêm muối khan mà hydrat kết tinh trước thì nói rõ', () => {
    const kq = giai(GIA2_HYDRAT, 'them-muoi-bao-hoa', { m: 100, a: 10, t: 20, ran: khoaChat('Na2SO4') });
    namBuocKhop(kq);
    co(kq, 'Thenardit (Na₂SO₄) thêm vào: 12,50 g.', 'chất kết tinh là mirabilit (Na₂SO₄·10H₂O) chứ không phải thenardit (Na₂SO₄)');
  });
  test('thêm hydrat ở 50 °C: muối khan kết tinh', () => {
    const kq = giai(GIA2_HYDRAT, 'them-muoi-bao-hoa', { m: 100, a: 30, t: 50, ran: HYD });
    namBuocKhop(kq);
    co(kq, 'chất kết tinh là thenardit (Na₂SO₄) chứ không phải mirabilit (Na₂SO₄·10H₂O)');
    const xL = 35 + (100 / 3 - 35) * (20 / 30);
    co(kq, `thêm vào: ${PhanSo.tao(String((100 * (xL - 30)) / (14200 / 322 - xL))).chuoi(2)} g`);
  });
  test('hệ đã có tinh thể thì không thêm muối tới vừa bão hòa', () => {
    const kq = giai(GIA2_HYDRAT, 'them-muoi-bao-hoa', { m: 100, a: 30, t: 20, ran: HYD });
    dung(kq.khongDuoc?.some((x) => /quá bão hòa/.test(x)), het(kq));
  });
  test('trộn hai dung dịch ở 10 °C', () => {
    const kq = giai(GIA2_KHAN, 'tron', { m1: 100, a1: 10, m2: 100, a2: 50, t: 10 });
    namBuocKhop(kq);
    co(kq, 'Sau khi trộn: 200,00 g, 30,00 % KNO₃.', '{D₁M|MD₂} = {20,00|20,00} = 1,00, đúng bằng {m_{D₂}|m_{D₁}} = {100|100} = 1,00');
    bang(luong(kq.donBay[0]), ['L: 175,00', 'S: 25,00']);
  });
  test('trộn ba phần qua điểm trung gian K', () => {
    const kq = giai(GIA2_KHAN, 'tron', { m1: 100, a1: 10, m2: 100, a2: 50, m3: 50, a3: 0, t: 10 });
    namBuocKhop(kq);
    co(kq, 'K chỉ là bước tính', 'Sau khi trộn: 250,00 g, 24,00 % KNO₃.');
    bang(luong(kq.donBay[0]), ['L: 237,50', 'S: 12,50']);
    dung(!!giai(GIA2_KHAN, 'tron', { m1: 100, a1: 10, m2: 100, a2: 50, m3: 50, t: 10 }).khongDuoc, 'phần 3 thiếu %');
  });
  test('chất rắn chọn được: các pha rắn trong bảng, muối khan đứng đầu', () => {
    const { lop } = dungLop2(GIA2_KHAN, BO);
    bang(chatRan2(lop).map((d) => d.ten), ['KNO₃']);
    const { lop: l2 } = dungLop2(GIA2_HYDRAT, BO);
    bang(chatRan2(l2).map((d) => d.ten), ['Na₂SO₄', 'Na₂SO₄·10H₂O']);
  });
});

nhom('đổi nhiệt độ 2 cấu tử', () => {
  test('làm lạnh từ 100 °C xuống 10 °C', () => {
    const kq = giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: 100, t2: 10 });
    namBuocKhop(kq);
    co(kq, 'M₁, 66,67 °C: bắt đầu kết tinh diêm tiêu kali (KNO₃).', 'So với lúc đầu: kết tinh thêm 37,50 g diêm tiêu kali (KNO₃).',
      't của M₁ = 50 + (100 − 50) × {50,00 − 40,00|70,00 − 40,00} = 66,67 °C');
    bang(luong(kq.donBay[0]), ['L: 62,50', 'S: 37,50']);
  });
  test('làm lạnh qua eutecti: hai trường hợp, ghi lượng từng trường hợp', () => {
    const kq = giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: 100, t2: -15 });
    namBuocKhop(kq);
    const e = kq.dienBien.hang.findIndex((r) => r[0] === 'M₂');
    bang(kq.dienBien.hang[e].slice(2, 4), ['Làm lạnh vừa chạm −10 °C: đã kết tinh', 'dung dịch E 55,56 g + KNO₃ rắn 44,44 g']);
    bang(kq.dienBien.hang[e + 1].slice(2, 5), ['Đã chuyển pha xong ở −10 °C: không còn dung dịch', 'nước đá 50,00 g + KNO₃ rắn 50,00 g',
      'Dung dịch E đông đặc thành nước đá và diêm tiêu kali (KNO₃), nhiệt độ đứng yên cho tới khi hết dung dịch E']);
  });
  test('đun nóng qua eutecti: đi ngược lại', () => {
    const kq = giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: -15, t2: 10 });
    namBuocKhop(kq);
    co(kq, 'nước đá và diêm tiêu kali (KNO₃) cùng nóng chảy thành dung dịch E, nhiệt độ đứng yên cho tới khi hết nước đá');
    const e = kq.dienBien.hang.findIndex((r) => r[0] === 'M₁');
    dung(kq.dienBien.hang[e][2].startsWith('Đun nóng vừa chạm −10 °C'), kq.dienBien.hang[e][2]);
  });
  test('kết thúc đúng nhiệt độ eutecti: hai mục đòn bẩy, kiểm tra chéo hai khối', () => {
    const kq = giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: 100, t2: -10 });
    namBuocKhop(kq);
    bang(kq.donBay.map((x) => x.ten), ['Làm lạnh vừa chạm −10 °C', 'Đã chuyển pha xong ở −10 °C']);
    bang(kq.kiemCheo.buoc.length, 2);
  });
  test('hydrat không bền: muối khan chuyển thành hydrat ở P', () => {
    const kq = giai(GIA2_HYDRAT, 'doi-nhiet-do', { m: 100, a: 40, t: 60, t2: 20 });
    namBuocKhop(kq);
    co(kq, 'dung dịch P phản ứng với thenardit (Na₂SO₄) tạo thành mirabilit (Na₂SO₄·10H₂O), nhiệt độ đứng yên cho tới khi hết thenardit (Na₂SO₄)',
      'thenardit (Na₂SO₄) tan hết (10,00 g)');
    gan(kq.donBay[0].kq.pha[1].m.so(), 2000 / (14200 / 322 - 20), 1e-9);
  });
  test('ra khỏi khoảng có số liệu thì không đoán', () => {
    dung(/ngoài khoảng có số liệu/.test(giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: 100, t2: 120 }).khongDuoc[0]), 'quá 100 °C');
  });
  test('làm lạnh tới khi chất rắn thứ hai bắt đầu kết tinh: dừng ở eutecti', () => {
    const kq = giai(GIA2_KHAN, 'lam-lanh-eutecti', { m: 100, a: 50, t: 100 });
    namBuocKhop(kq);
    co(kq, 'Chất rắn thứ hai bắt đầu kết tinh ở −10 °C (điểm eutecti E).');
    bang(kq.donBay.map((x) => luong(x)), [['E: 55,56', 'S: 44,44'], ['S₁: 50,00', 'S₂: 50,00']]);
  });
  test('làm lạnh hydrat không bền: chất rắn thứ hai xuất hiện ở điểm chuyển', () => {
    const kq = giai(GIA2_HYDRAT, 'lam-lanh-eutecti', { m: 100, a: 40, t: 60 });
    namBuocKhop(kq);
    co(kq, 'Chất rắn thứ hai bắt đầu kết tinh ở 30 °C (điểm chuyển pha P).');
  });
});

nhom('tìm nhiệt độ 2 cấu tử', () => {
  test('nhiệt độ bắt đầu kết tinh khi làm lạnh', () => {
    co(giai(GIA2_KHAN, 'nhiet-do-ket-tinh', { a: 50, t: 100 }), 'Làm lạnh: bắt đầu kết tinh diêm tiêu kali (KNO₃) ở 66,67 °C (M₁).');
    co(giai(GIA2_KHAN, 'nhiet-do-ket-tinh', { a: 3, t: 20 }), 'Làm lạnh: nước đá bắt đầu tách ra ở −2,50 °C (M₁).');
  });
  test('muối tan ít đi khi nóng lên: đun nóng cũng kết tinh', () => {
    const kq = giai(GIA2_HYDRAT, 'nhiet-do-ket-tinh', { a: 34, t: 40 });
    co(kq, 'Làm lạnh: bắt đầu kết tinh mirabilit (Na₂SO₄·10H₂O) ở 29,33 °C (M₁).', 'Đun nóng: bắt đầu kết tinh thenardit (Na₂SO₄) ở 48,00 °C (M₂). Chất này tan ít đi');
  });
  test('đã có tinh thể: nhiệt độ tan hết chính là nhiệt độ bắt đầu kết tinh', () => {
    co(giai(GIA2_KHAN, 'nhiet-do-ket-tinh', { a: 50, t: 10 }), 'Đun nóng tới 66,67 °C (M₁) thì diêm tiêu kali (KNO₃) tan hết', 'bắt đầu kết tinh ở 66,67 °C khi làm lạnh');
  });
  test('nhiệt độ để thu 25 g tinh thể', () => {
    const kq = giai(GIA2_KHAN, 'nhiet-do-thu-luong', { m: 100, a: 50, t: 100, mS: 25 });
    namBuocKhop(kq);
    co(kq, 'Làm lạnh tới 36,67 °C (M₁) thì thu được 25 g tinh thể diêm tiêu kali (KNO₃).',
      'C_{L} = {m × C − m_{S} × C_{S}|m_{L}} = {100 × 50 − 25 × 100,00|75,00} = 33,33 %');
    gan(kq.donBay[0].kq.pha[1].m.so(), 25, 1e-9);
  });
  test('đòi nhiều quá thì báo lượng tối đa', () => {
    const kq = giai(GIA2_KHAN, 'nhiet-do-thu-luong', { m: 100, a: 50, t: 100, mS: 60 });
    dung(kq.khongDuoc?.some((x) => x.includes('nhiều nhất 44,44 g diêm tiêu kali (KNO₃) rắn (làm lạnh vừa chạm −10 °C)')), het(kq));
  });
});

nhom('kết tinh lại 2 cấu tử', () => {
  test('hòa tan vừa bão hòa ở 50 °C, làm lạnh tới 10 °C', () => {
    const kq = giai(GIA2_KHAN, 'ket-tinh-lai', { ran: KNO3, m: 100, t: 50, t2: 10 });
    namBuocKhop(kq);
    co(kq, 'Hòa tan 100 g KNO₃ vào 150,00 g nước ở 50 °C', 'thu được 62,50 g tinh thể diêm tiêu kali (KNO₃), hiệu suất 62,50 %', 'Nước cái còn 187,50 g, chứa 37,50 g KNO₃');
  });
  test('ít nước quá thì báo cần ít nhất bao nhiêu', () => {
    const kq = giai(GIA2_KHAN, 'ket-tinh-lai', { ran: KNO3, m: 100, nuoc: 100, t: 50, t2: 10 });
    dung(kq.khongDuoc?.some((x) => x.includes('Cần ít nhất 150,00 g nước')), het(kq));
  });
  test('hydrat: hiệu suất tính theo muối khan', () => {
    const kq = giai(GIA2_HYDRAT, 'ket-tinh-lai', { ran: HYD, m: 100, t: 25, t2: 10 });
    namBuocKhop(kq);
    const x = 14200 / 322;
    const mDd = (100 * x) / 27.5;
    const mS = (mDd * 17.5) / (x - 10);
    gan(kq.donBay[0].kq.pha[1].m.so(), mS, 1e-9);
    co(kq, `hiệu suất ${PhanSo.tao(String(mS)).chuoi(2)} %`);
  });
  test('làm lạnh mà vẫn chưa bão hòa thì nói hiệu suất 0', () => {
    const kq = giai(GIA2_KHAN, 'ket-tinh-lai', { ran: KNO3, m: 10, nuoc: 100, t: 50, t2: 10 });
    dung(kq.khongDuoc?.some((x) => x.includes('chưa bão hòa') && x.includes('0 %')), het(kq));
  });
  test('làm tròn từng bước vẫn ra số, chỉ lệch ở chữ số cuối', () => {
    const kq = giai(GIA2_KHAN, 'nhiet-do-thu-luong', { m: 100, a: 50, t: 100, mS: 25 }, { cach: 'buoc', n: 2 });
    co(kq, 'Làm lạnh tới 36,66 °C');
    dung(!!kq.kiemCheo, 'vẫn có kiểm tra chéo');
  });
});
