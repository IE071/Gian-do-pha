// Test các dạng bài phần 2 (bay hơi tới điểm cho trước, thu nhiều nhất, muối hóa, muối ngậm nước, từ hệ đầu tới hệ cuối, kết tinh lại 3 cấu tử).
// Phần lớn chạy trên SỐ LIỆU GIẢ (test/du-lieu-gia.js). Test nào dùng số liệu người dùng đưa (test/du-lieu-that.js) thì tên test ghi "số liệu người dùng";
// các đề trong đó (điểm hệ, lượng, bã ướt) là đề tự đặt để thử, không phải số liệu độ tan. Đề mẫu của người dùng ở de-mau.test.js.
import { nhom, test, bang, dung } from './bo-chay.js';
import { GIA_DON_GIAN, GIA_MUOI_KEP, GIA2_BEN, GIA2_HYDRAT } from './du-lieu-gia.js';
import { THAT2_KNO3, THAT2_NACL, THAT3_NACL_NA2SO4 } from './du-lieu-that.js';
import { giai2, giai3, co, het, khongCo, luong, namBuocKhop } from './tro-giup-bai.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { chuanGianDo } from '../js/du-lieu/gian-do.js';

const KCL = khoaChat('KCl');
const CAR = khoaChat('KCl·MgCl2·6H2O');
const MIRA = khoaChat('Na2SO4·10H2O');
const THEN = khoaChat('Na2SO4');
const NACL = khoaChat('NaCl');
const KG = { dv: 'kg' };
/** GIẢ: hai nhiệt độ 10 °C (lớp 0) và 90 °C (lớp 1). */
const HAI_GIA = chuanGianDo({ bangId: ['gia-1-t10', 'gia-1-t90'] });
/** Số liệu người dùng: 0 °C; và 25 °C (lớp 0) chồng 0 °C (lớp 1). */
const T0 = chuanGianDo({ bangId: ['that-3-t0'] });
const T25_0 = chuanGianDo({ bangId: ['that-3-t25', 'that-3-t0'] });
const kyHinh = (kq) => kq.hinh.diem.map((d) => d.ky);

nhom('dạng 5: bay hơi tới điểm cho trước', () => {
  test('điểm trong tam giác ba pha, muối kép tan không tương hợp: ghi rõ KCl tan lại ở điểm bất biến', () => {
    const kq = giai3(GIA_MUOI_KEP, 'bay-hoi-diem', { m: 100, a: 5, b: 10, tenP: 'A4', aP: '13,5', bP: 27 });
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 62,96 g.', 'A₄ nằm đúng trên đường.', 'A₄ nằm trong tam giác E₁ – xinvin (KCl) – cacnalit',
      'xinvin (KCl) tan lại, từ 3,46 g ở M₂ còn 1,48 g ở A₄', 'E₁ là điểm bất biến không tương hợp', 'Điều kiện dừng (cả hệ ở A₄ có 59,50 % H₂O)');
    bang(luong(kq.donBay[0]), ['E₁: 26,38', 'S₁: 1,48', 'S₂: 9,18']);
    bang(kq.hinh.diem.map((d) => d.ky), ['M₀', 'M₁', 'M₂', 'A₄']);
  });
  test('điểm gần cạnh KCl–muối kép: lấy đúng chỗ dung dịch vừa cạn', () => {
    const kq = giai3(GIA_MUOI_KEP, 'bay-hoi-diem', { m: 100, a: 10, b: 5, tenP: 'A4', aP: '48,3', bP: '24,2' });
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 79,32 g.', 'không quá 0,5 %, nên coi A₄ chính là chỗ đó', 'Tại đây hết dung dịch, chỉ còn chất rắn.', 'Giải hệ hai ẩn được A₄:');
    bang(luong(kq.donBay[0]), ['S₁: 6,08', 'S₂: 14,61']);
    dung(kq.donBay[0].kq.pha.every((p) => p.loai === 'R'), 'chỉ còn chất rắn');
  });
  test('điểm lệch đường bay hơi quá 0,5 %: báo mâu thuẫn, tính với điểm cùng % nước', () => {
    const kq = giai3(GIA_MUOI_KEP, 'bay-hoi-diem', { m: 100, a: 5, b: 10, tenP: 'A4', aP: 15, bP: 26 });
    namBuocKhop(kq);
    dung(kq.ketQua[0].startsWith('Lưu ý: A₄ đề cho lệch khỏi đường bay hơi 1,33 %'), kq.ketQua[0]);
    co(kq, 'Ở A₄′:', 'Nước bay hơi: 63,41 g.');
    bang(kq.hinh.diem.map((d) => [d.ky, d.vai]).slice(-1), [['A₄', 'phu']]);
  });
  test('điểm có nhiều nước hơn hệ đầu: không bay hơi tới được', () => {
    const kq = giai3(GIA_MUOI_KEP, 'bay-hoi-diem', { m: 100, a: 5, b: 10, aP: 2, bP: 4 });
    dung(kq.khongDuoc?.[0].includes('nhiều hơn M₀') && kq.khongDuoc[0].includes('phải thêm nước'), het(kq));
  });
  test('hệ 2 cấu tử: bay hơi KNO₃ 20 % ở 90 °C tới 80 %', () => {
    const kq = giai2(THAT2_KNO3, 'bay-hoi-diem', { m: 100, a: 20, t: 90, tenP: 'B', aP: 80 }, { dv: 'kg' });
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 75,00 kg.', 'Ở B: dung dịch 15,24 kg (67,20 % KNO₃) + tinh thể diêm tiêu kali (KNO₃) 9,76 kg.');
    dung(giai2(THAT2_KNO3, 'bay-hoi-diem', { m: 100, a: 20, t: 90, aP: 10 }).khongDuoc[0].includes('ít hơn M₀'), 'đi ngược chiều');
  });
  test('dạng 2 có điểm đề cho: khớp thì ghi khớp, lệch đường thì báo', () => {
    const khop = giai3(GIA_MUOI_KEP, 'bay-hoi-bao-hoa', { m: 100, a: 5, b: 10, tenDe: 'A2', aDe: '9,1', bDe: '18,3' });
    namBuocKhop(khop);
    co(khop, 'A₂ đề cho (9,1 % KCl, 18,3 % MgCl₂) khớp với chỗ app tìm được', 'Nước bay hơi: 45,31 g.');
    khongCo(khop, 'Lưu ý');
    const lech = giai3(GIA_MUOI_KEP, 'bay-hoi-bao-hoa', { m: 100, a: 5, b: 10, tenDe: 'A2', aDe: 12, bDe: 16 });
    dung(lech.ketQua[0].includes('lệch khỏi đường bay hơi'), lech.ketQua[0]);
    bang(lech.hinh.diem.map((d) => d.ky), ['M₀', 'A₂', 'A₂ đề cho']);
    bang(giai3(GIA_MUOI_KEP, 'bay-hoi-bao-hoa', { m: 100, a: 5, b: 10, aDe: 9 }).khongDuoc, ['Chỗ dừng đề cho phải nhập đủ hai %, hoặc để trống cả hai.']);
  });
});

nhom('dạng 12: thêm muối để thu nhiều nhất', () => {
  test('hệ 2 cấu tử: thêm Na₂SO₄ khan tới khi hết nước tự do, thu nhiều mirabilit nhất', () => {
    const kq = giai2(GIA2_HYDRAT, 'them-muoi-nhieu-nhat', { m: 100, a: 10, t: 20, ran: THEN, ranThu: MIRA }, { dv: 'kg' });
    namBuocKhop(kq);
    co(kq, 'Thu được nhiều nhất 161,00 kg mirabilit (Na₂SO₄·10H₂O).', 'Thenardit (Na₂SO₄) thêm vào: 61,00 kg.',
      'Cách nhanh: thenardit (Na₂SO₄) không chứa H₂O', 'Thêm quá M₂ thì mirabilit (Na₂SO₄·10H₂O) không tăng nữa: đã hết dung dịch');
  });
  test('thêm chính chất cần thu: không có lúc nhiều nhất, chỉ sang dạng 11', () => {
    const kq = giai3(GIA_MUOI_KEP, 'them-muoi-nhieu-nhat', { m: 100, a: 5, b: 10, ran: KCL, ranThu: KCL });
    dung(kq.khongDuoc?.some((x) => x.includes('dạng 11')), het(kq));
  });
});

nhom('dạng 13: muối hóa', () => {
  test('thêm chính muối kết tinh ra: không phải muối hóa', () => {
    const kq = giai3(GIA_MUOI_KEP, 'muoi-hoa', { m: 100, a: 5, b: 10, ran: KCL });
    dung(kq.khongDuoc?.[0].includes('không muối hóa được'), het(kq));
  });
  test('thêm MgCl₂ khan vào dung dịch KCl: KCl kết tinh ra', () => {
    const kq = giai3(GIA_MUOI_KEP, 'muoi-hoa', { m: 100, a: 20, b: 2, ran: 'khan-B' });
    namBuocKhop(kq);
    co(kq, 'Muối hóa thu được', 'xinvin (KCl)');
    dung(kq.ketQua[0].startsWith('Muối hóa thu được'), kq.ketQua[0]);
  });
});

nhom('dạng 19: đun muối ngậm nước tới điểm chuyển (2 cấu tử)', () => {
  test('mirabilit giả: tới 30 °C phân hủy thành 14,00 kg thenardit và 86,00 kg dung dịch P', () => {
    const cau = 'Khi đã phân hủy hết: thu được 14,00 kg thenardit (Na₂SO₄) và 86,00 kg dung dịch P (35,00 % Na₂SO₄).';
    const kq = giai2(GIA2_HYDRAT, 'diem-chuyen', { ran: MIRA, m: 100 }, KG);
    namBuocKhop(kq);
    co(kq, 'Điểm chuyển P ở 30 °C', cau, 'Đun nóng vừa chạm 30 °C');
    const tu20 = giai2(GIA2_HYDRAT, 'diem-chuyen', { ran: MIRA, m: 100, t: 20 }, KG);
    namBuocKhop(tu20);
    co(tu20, 'từ 20 °C', cau);
  });
  test('muối ngậm nước bền (nóng chảy tương hợp), nhiệt độ đầu quá cao: không làm', () => {
    const ben = giai2(GIA2_BEN, 'diem-chuyen', { ran: khoaChat('CaCl2·6H2O'), m: 100 });
    dung(ben.khongDuoc?.[0].includes('nóng chảy tương hợp'), het(ben));
    const nong = giai2(GIA2_HYDRAT, 'diem-chuyen', { ran: MIRA, m: 100, t: 35 });
    dung(nong.khongDuoc?.[0].includes('không thấp hơn nhiệt độ điểm chuyển'), het(nong));
    dung(giai2(GIA2_HYDRAT, 'diem-chuyen', { ran: THEN, m: 100 }).khongDuoc?.length === 1, 'muối khan không phải muối ngậm nước');
  });
});

nhom('dạng 21: quy đổi muối ngậm nước và muối khan', () => {
  test('hệ 2 cấu tử: cần 226,76 kg mirabilit để có 100 kg Na₂SO₄ khan', () => {
    const kq = giai2(GIA2_HYDRAT, 'quy-doi', { ran: MIRA, biet: 'A', m: 100 }, KG);
    namBuocKhop(kq);
    co(kq, '226,76 kg mirabilit (Na₂SO₄·10H₂O) gồm 100,00 kg Na₂SO₄ khan + 126,76 kg nước kết tinh.');
    khongCo(kq, 'Muối khan K =');
  });
  test('hệ 3 cấu tử: tách cacnalit ra hai muối khan và nước kết tinh', () => {
    const kq = giai3(GIA_MUOI_KEP, 'quy-doi', { ran: CAR, biet: 'ran', m: 100 });
    namBuocKhop(kq);
    co(kq, '100,00 g cacnalit (KCl·MgCl₂·6H₂O) gồm 26,85 g KCl khan + 34,23 g MgCl₂ khan + 38,92 g nước kết tinh.', 'Muối khan K = 26,85 + 34,23 = 61,08 g');
  });
  test('chọn muối khan: không có gì để quy đổi', () => {
    dung(giai2(GIA2_HYDRAT, 'quy-doi', { ran: THEN, m: 100 }).khongDuoc?.[0].includes('là muối khan'), 'muối khan');
  });
});

nhom('dạng 22: tìm công thức muối ngậm nước', () => {
  test('từ % nước: 55,9 % H₂O → Na₂SO₄·10H₂O, có trong bảng', () => {
    const kq = giai2(GIA2_HYDRAT, 'cong-thuc', { xW: '55,9' });
    namBuocKhop(kq);
    co(kq, 'Công thức của tinh thể: Na₂SO₄·10H₂O (n = 10,00 ≈ 10).', 'Chất này có trong bảng số liệu: mirabilit (Na₂SO₄·10H₂O).');
    dung(giai2(GIA2_HYDRAT, 'cong-thuc', { xW: 40 }).khongDuoc?.[0].includes('không gần số nguyên'), 'n = 5,26 không gần số nguyên');
    dung(giai2(GIA2_HYDRAT, 'cong-thuc', { xW: 100 }).khongDuoc?.[0].includes('nhỏ hơn 100'), '% nước sai');
  });
  test('bã ướt, một cặp (số liệu người dùng 0 °C; L và R là đề tự đặt): tinh thể là mirabilit', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'cong-thuc', { cach: 'ba-uot', aL: 10, bL: '1,6', aR: 4, bR: '27,1', muoi: 'B' }, {}, T0);
    namBuocKhop(kq);
    co(kq, 'Tinh thể S có 0,00 % NaCl, 44,10 % Na₂SO₄, 55,90 % H₂O: công thức Na₂SO₄·10H₂O.', 'Trong 100 g bã ướt R có 60,00 g tinh thể và 40,00 g dung dịch L dính theo.');
  });
  test('bã ướt, hai cặp (giả): hai đường cắt nhau ở cacnalit', () => {
    const de = { cach: 'ba-uot', aL: 4, bL: 26, aR: '15,42', bR: '30,12', aL2: 1, bL2: 34, aR2: '13,92', bR2: '34,12' };
    const kq = giai3(GIA_MUOI_KEP, 'cong-thuc', de);
    namBuocKhop(kq);
    co(kq, 'Tinh thể S có 26,84 % KCl, 34,24 % MgCl₂, 38,92 % H₂O: công thức KCl·MgCl₂·6H₂O.', 'Trong 100 g bã ướt R₁ có 50,00 g tinh thể và 50,00 g dung dịch L₁ dính theo.');
    bang(kyHinh(kq), ['L₁', 'R₁', 'S', 'L₂', 'R₂']);
    const { bR2, ...thieu } = de;
    dung(bR2 && giai3(GIA_MUOI_KEP, 'cong-thuc', thieu).khongDuoc?.length > 0, 'cặp thứ hai thiếu số');
    dung(giai3(GIA_MUOI_KEP, 'cong-thuc', { cach: 'ba-uot', aL: 4, bL: 26, aR: 2, bR: 20, muoi: 'A' }).khongDuoc?.length > 0, 'R không nằm giữa L và tinh thể');
  });
});

nhom('dạng 20: từ hệ đầu tới hệ cuối', () => {
  test('số liệu người dùng 0 °C, hệ 1 (5; 10) tới điểm cùng tỉ lệ muối: chỉ cần bay hơi', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'dau-cuoi', { m: 100, a: 5, b: 10, tenP: '4', aP: '7,5', bP: 15 }, KG, T0);
    namBuocKhop(kq);
    co(kq, 'Phải bay hơi 33,33 kg nước (cô đặc), khi đó cả hệ M₄ nặng 66,67 kg.',
      'Ở M₄: dung dịch 45,56 kg (10,97 % NaCl, 1,52 % Na₂SO₄) + tinh thể mirabilit (Na₂SO₄·10H₂O) 21,10 kg.');
    const loang = giai3(THAT3_NACL_NA2SO4, 'dau-cuoi', { m: 100, a: 5, b: 10, aP: '2,5', bP: 5 }, KG, T0);
    namBuocKhop(loang);
    co(loang, 'Phải thêm 100,00 kg nước (pha loãng), khi đó cả hệ M′ nặng 200,00 kg.');
  });
  test('số liệu người dùng 0 °C: khác tỉ lệ muối thì thêm Na₂SO₄ khan rồi bay hơi, qua điểm trung gian M₁', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'dau-cuoi', { m: 100, a: 5, b: 10, tenP: '4', aP: 10, bP: 30 }, KG, T0);
    namBuocKhop(kq);
    co(kq, 'Phải thêm 5,00 kg Na₂SO₄ khan và bay hơi 55,00 kg nước, khi đó cả hệ M₄ nặng 50,00 kg.',
      'Cách khác: thêm 9,17 kg NaCl khan và 32,50 kg Na₂SO₄ khan, không đổi lượng nước', 'Cách tìm điểm trung gian M₁');
    bang(kyHinh(kq), ['M₀', 'M₁', 'M₄']);
    bang(luong(kq.donBay[0]), ['E: 15,34', 'S₁: 1,07', 'S₂: 33,60']);
  });
  test('số liệu người dùng 0 °C: điểm cuối trên đường tới điểm mirabilit thì thêm mirabilit', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'dau-cuoi', { m: 100, a: 5, b: 10, aP: 4, bP: '16,82' }, KG, T0);
    namBuocKhop(kq);
    co(kq, 'Phải thêm 25,00 kg mirabilit (Na₂SO₄·10H₂O), khi đó cả hệ M′ nặng 125,00 kg.');
    khongCo(kq, 'Lưu ý');
  });
  test('bỏ một muối ra, hai hệ trùng nhau: không làm', () => {
    const bo = giai3(GIA_MUOI_KEP, 'dau-cuoi', { m: 100, a: 5, b: 10, aP: 0, bP: 20 });
    dung(bo.khongDuoc?.[0].includes('không bỏ được muối đó'), het(bo));
    dung(giai3(GIA_MUOI_KEP, 'dau-cuoi', { m: 100, a: 5, b: 10, aP: 5, bP: 10 }).khongDuoc?.[0].includes('trùng với M₀'), 'trùng');
  });
  test('hệ 2 cấu tử (số liệu người dùng KNO₃): bay hơi ở 90 °C rồi làm lạnh tới 15 °C', () => {
    const kq = giai2(THAT2_KNO3, 'dau-cuoi', { m: 100, a: 20, t: 90, aP: 50, tP: 15 }, KG);
    namBuocKhop(kq);
    co(kq, 'Phải bay hơi 60,00 kg nước ở 90 °C, rồi làm lạnh tới 15 °C; khi đó cả hệ M′ nặng 40,00 kg.',
      'Ở M′ hệ gồm dung dịch 25,24 kg (20,75 % KNO₃) + tinh thể diêm tiêu kali (KNO₃) 14,76 kg.', 'Cách khác: thêm 60,00 kg diêm tiêu kali (KNO₃)');
    bang(kyHinh(kq), ['M₀', 'M₁', 'M′']);
    const nuoc = giai2(THAT2_KNO3, 'dau-cuoi', { m: 100, a: 50, t: 90, aP: 30 }, KG);
    namBuocKhop(nuoc);
    co(nuoc, 'Phải thêm 66,67 kg nước ở 90 °C; khi đó cả hệ M′ nặng 166,67 kg.');
    const lanh = giai2(THAT2_KNO3, 'dau-cuoi', { m: 100, a: 50, t: 80, aP: 50, tP: 15 }, KG);
    namBuocKhop(lanh);
    co(lanh, 'chỉ cần làm lạnh từ 80 °C tới 15 °C');
  });
  test('hệ 2 cấu tử giả có hydrat: đặc hơn thì có thể thêm thenardit hoặc mirabilit thay cho bay hơi', () => {
    const kq = giai2(GIA2_HYDRAT, 'dau-cuoi', { m: 100, a: 10, t: 20, aP: 30 }, KG);
    namBuocKhop(kq);
    co(kq, 'Phải bay hơi 66,67 kg nước ở 20 °C', 'Cách khác: thêm 28,57 kg thenardit (Na₂SO₄)', 'Cách khác: thêm 141,85 kg mirabilit (Na₂SO₄·10H₂O)');
  });
  test('số liệu người dùng NaCl–H₂O ở 40 °C: không gợi ý thêm hiđrohalit vì nó đã phân hủy trên 0,15 °C', () => {
    const kq = giai2(THAT2_NACL, 'dau-cuoi', { m: 100, a: 10, t: 40, aP: '26,7' });
    namBuocKhop(kq);
    co(kq, 'Phải bay hơi 62,55 g nước ở 40 °C', 'Cách khác: thêm 22,78 g halit (NaCl)');
    khongCo(kq, 'hiđrohalit');
  });
});

nhom('dạng 23: kết tinh lại, hệ 3 cấu tử', () => {
  test('giả: hòa tan ở 90 °C vừa đủ, làm lạnh tới 10 °C thu xinvin sạch', () => {
    const kq = giai3(GIA_DON_GIAN, 'ket-tinh-lai', { lop: 1, m: 100, a: 10, b: 80, ran: KCL }, {}, HAI_GIA);
    namBuocKhop(kq);
    co(kq, 'Hòa tan 100 g muối thô vào 80,00 g nước ở 90 °C (M₁: 5,56 % NaCl, 44,44 % KCl).', 'Ở 10 °C: thu được 44,29 g tinh thể', 'tinh thể sạch. Hiệu suất 55,36 %.');
    bang(kyHinh(kq), ['F', 'M₁']);
  });
  test('giả: nhiều NaCl thì tinh thể lẫn halit, chỉ ra lượng nước để tinh thể sạch', () => {
    const kq = giai3(GIA_DON_GIAN, 'ket-tinh-lai', { lop: 1, m: 100, a: 35, b: 55, ran: KCL }, {}, HAI_GIA);
    namBuocKhop(kq);
    co(kq, 'thu được 25,00 g tinh thể', 'nhưng lẫn 5,00 g tinh thể halit (NaCl). Hiệu suất 45,45 %.', 'Muốn tinh thể sạch thì lúc hòa tan dùng ít nhất 95,00 g nước');
  });
  test('giả: nước ít quá, không có tinh thể, kết tinh ra muối khác, chỉ có một nhiệt độ', () => {
    const it = giai3(GIA_DON_GIAN, 'ket-tinh-lai', { lop: 1, m: 100, a: 10, b: 80, ran: KCL, nuoc: 50 }, {}, HAI_GIA);
    bang(it.khongDuoc?.slice(1), ['Cần ít nhất 80,00 g nước.']);
    const khong = giai3(GIA_DON_GIAN, 'ket-tinh-lai', { lop: 0, m: 100, a: 10, b: 80, ran: KCL }, {}, HAI_GIA);
    dung(khong.khongDuoc?.[0].includes('không có tinh thể nào kết tinh'), het(khong));
    const khac = giai3(GIA_DON_GIAN, 'ket-tinh-lai', { lop: 1, m: 100, a: 10, b: 80, ran: NACL }, {}, HAI_GIA);
    dung(khac.khongDuoc?.[0].includes('chứ không có halit (NaCl)'), het(khac));
    dung(giai3(GIA_DON_GIAN, 'ket-tinh-lai', { m: 100, a: 10, b: 80, ran: KCL }).khongDuoc?.[0].startsWith('Dạng này cần hai nhiệt độ'), 'cần hai nhiệt độ');
  });
  test('số liệu người dùng: hòa tan ở 25 °C (qua nhiều vùng), kết tinh mirabilit ở 0 °C', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'ket-tinh-lai', { m: 100, a: 10, b: 80, ran: MIRA }, KG, T25_0);
    namBuocKhop(kq);
    co(kq, 'Hòa tan 100 kg muối thô vào 303,67 kg nước ở 25 °C', 'thu được 164,64 kg tinh thể mirabilit (Na₂SO₄·10H₂O), tinh thể sạch. Hiệu suất 90,76 %.',
      'trước khi tan hết điểm hệ lần lượt chạm');
  });
});
