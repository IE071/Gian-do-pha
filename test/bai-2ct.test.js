// Test các dạng bài 2 cấu tử, chạy trên SỐ LIỆU GIẢ (test/du-lieu-gia.js), không phải số liệu thật.
import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { GIA2_HYDRAT, GIA2_KHAN } from './du-lieu-gia.js';
import { dungLop2 } from '../js/du-lieu/gian-do.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { DANG_2, boi2, chatRan2 } from '../js/tinh/dang-bai.js';
import { diTheo } from '../js/tinh/duong-2ct.js';

const P = PhanSo.tao;
const BO = layBo();
const DU = new Map();
/** Giải dạng id trên hệ giả he; số đề cho viết như người dùng gõ. */
function giai(he, id, de, tuy = {}) {
  if (!DU.has(he.id)) DU.set(he.id, dungLop2(he, BO));
  const { lop, chat } = DU.get(he.id);
  const so = Object.fromEntries(Object.entries(de).map(([k, v]) => [k, k === 'ran' ? v : P(v)]));
  return DANG_2.find((d) => d.id === id).giai(boi2(lop, chat, tuy), so);
}
const het = (kq) => [...(kq.ketQua || []), ...(kq.khongDuoc || []), ...(kq.buoc || []).flatMap((b) => [b.ten, ...b.giai, ...b.dong])].join('\n');
const co = (kq, ...doan) => doan.forEach((d) => dung(het(kq).includes(d), `thiếu "${d}" trong:\n${het(kq)}`));
const luong = (x) => x.kq.pha.map((p) => `${p.ky}: ${p.m.chuoi(2)}`);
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

nhom('bay hơi, pha loãng', () => {
  test('bay hơi tới vừa bão hòa: đọc thẳng dòng số liệu', () => {
    const kq = giai(GIA2_KHAN, 'bay-hoi-bao-hoa', { m: 100, a: 10, t: 50 });
    co(kq, 'Bay hơi 75,00 g nước thì dung dịch vừa bão hòa KNO₃ (M₁)', 'còn 25,00 g dung dịch có 40,00 % KNO₃', 'lấy thẳng từ dòng 5');
    bang(kq.hinh.diem.map((d) => d.ky), ['M₀', 'M₁']);
  });
  test('bay hơi tới vừa bão hòa: nội suy, ghi rõ', () => {
    const kq = giai(GIA2_KHAN, 'bay-hoi-bao-hoa', { m: 100, a: 10, t: 30 });
    co(kq, 'Bay hơi 66,67 g nước', '33,33 g dung dịch có 30,00 %', 'nội suy thẳng', '%KNO₃ của M₁ = 20,00 + (40,00 − 20,00) × {30 − 10|50 − 10} = 30,00');
  });
  test('đã có tinh thể thì không bay hơi tới vừa bão hòa được', () => {
    const kq = giai(GIA2_KHAN, 'bay-hoi-bao-hoa', { m: 100, a: 50, t: 10 });
    dung(kq.khongDuoc && /quá bão hòa/.test(kq.khongDuoc[0]), het(kq));
  });
  test('bay hơi tới 50 %: qua điểm bắt đầu kết tinh, đòn bẩy ở điểm cuối', () => {
    const kq = giai(GIA2_KHAN, 'bay-hoi-den', { m: 100, a: 10, t: 30, x: 50 });
    co(kq, 'Bay hơi 80,00 g nước, cả hệ còn 20,00 g có 50 % KNO₃ (M₂)', 'Bắt đầu kết tinh KNO₃ ở M₁, khi đã bay hơi 66,67 g nước');
    bang(luong(kq.donBay[0]), ['L: 14,29', 'S: 5,71']);
    bang(kq.dienBien.hang.map((r) => r[0]), ['M₀', 'M₁', 'M₂']);
  });
  test('% cần đạt sai chiều thì giải thích, không ép ra số', () => {
    dung(/phải lớn hơn 10 %/.test(giai(GIA2_KHAN, 'bay-hoi-den', { m: 100, a: 10, t: 30, x: 5 }).khongDuoc[0]), 'bay hơi');
    dung(/phải nhỏ hơn 10 %/.test(giai(GIA2_KHAN, 'pha-loang-den', { m: 100, a: 10, t: 30, x: 20 }).khongDuoc[0]), 'pha loãng');
  });
  test('pha loãng tới 10 %: tinh thể tan hết giữa đường', () => {
    const kq = giai(GIA2_KHAN, 'pha-loang-den', { m: 100, a: 50, t: 10, x: 10 });
    co(kq, 'Thêm 400,00 g nước, cả hệ thành 500,00 g', 'KNO₃ tan hết ở M₁, khi đã thêm 150,00 g nước', 'chưa bão hòa, dung dịch 500,00 g');
  });
  test('pha loãng tới tan hết, báo luôn lúc nước đá bắt đầu tách ra', () => {
    const kq = giai(GIA2_KHAN, 'pha-loang-tan-het', { m: 100, a: 50, t: -5 });
    co(kq, 'Thêm 300,00 g nước thì KNO₃ vừa tan hết (M₁)', '400,00 g dung dịch có 12,50 %', 'Thêm quá 733,33 g nước thì nước đá bắt đầu tách ra (ở 6,00 %)');
  });
  test('tinh thể là nước đá, hoặc đã đông đặc hết: không tan bằng nước', () => {
    dung(/nước đá/.test(giai(GIA2_KHAN, 'pha-loang-tan-het', { m: 100, a: 3, t: -5 }).khongDuoc[0]), 'nước đá');
    const kq = giai(GIA2_KHAN, 'pha-loang-tan-het', { m: 100, a: 50, t: -15 });
    dung(kq.khongDuoc?.some((x) => x.includes('đun nóng lên trên −10 °C')), het(kq));
  });
  test('đúng nhiệt độ eutecti thì không giữ nhiệt độ mà tính được', () => {
    dung(/ba pha cùng có mặt/.test(giai(GIA2_KHAN, 'bay-hoi-den', { m: 100, a: 5, t: -10, x: 20 }).khongDuoc[0]), 'eutecti');
  });
  test('bay hơi qua vạch hydrat: hết dung dịch, bắt đầu có muối khan', () => {
    const kq = giai(GIA2_HYDRAT, 'bay-hoi-den', { m: 100, a: 10, t: 20, x: 60 });
    bang(kq.dienBien.hang.map((r) => r[5]), ['Ban đầu', 'Bắt đầu kết tinh Na₂SO₄·10H₂O', 'Hết dung dịch, bắt đầu có Na₂SO₄', 'Điểm cuối']);
    const x = 14200 / 322;
    gan(kq.donBay[0].kq.pha[0].m.so(), (100 * 10 / 60) * (100 - 60) / (100 - x), 1e-9);
  });
});

nhom('thêm muối, trộn', () => {
  test('thêm KNO₃ tới vừa bão hòa', () => {
    const kq = giai(GIA2_KHAN, 'them-muoi', { m: 100, a: 10, t: 30, ran: KNO3 });
    co(kq, 'Thêm 28,57 g KNO₃ thì dung dịch vừa bão hòa KNO₃', '128,57 g dung dịch có 30,00 %');
  });
  test('thêm muối khan mà hydrat kết tinh trước thì nói rõ', () => {
    const kq = giai(GIA2_HYDRAT, 'them-muoi', { m: 100, a: 10, t: 20, ran: khoaChat('Na2SO4') });
    co(kq, 'Thêm 12,50 g Na₂SO₄ thì dung dịch vừa bão hòa Na₂SO₄·10H₂O', 'chất kết tinh là Na₂SO₄·10H₂O chứ không phải Na₂SO₄');
  });
  test('thêm hydrat ở 50 °C: muối khan kết tinh', () => {
    const kq = giai(GIA2_HYDRAT, 'them-muoi', { m: 100, a: 30, t: 50, ran: HYD });
    co(kq, 'dung dịch vừa bão hòa Na₂SO₄ (M₁)', 'chất kết tinh là Na₂SO₄ chứ không phải Na₂SO₄·10H₂O');
    const xL = 35 + (100 / 3 - 35) * (20 / 30);
    dung(het(kq).includes(`Thêm ${PhanSo.tao(String((100 * (xL - 30)) / (14200 / 322 - xL))).chuoi(2)} g`), het(kq));
  });
  test('thêm chất rắn loãng hơn hệ thì chỉ làm hệ loãng đi', () => {
    const kq = giai(GIA2_HYDRAT, 'them-muoi', { m: 100, a: 30, t: 20, ran: HYD });
    dung(kq.khongDuoc || kq.ketQua, het(kq));
  });
  test('trộn hai dung dịch ở 10 °C', () => {
    const kq = giai(GIA2_KHAN, 'tron-hai', { m1: 100, a1: 10, m2: 100, a2: 50, t: 10 });
    co(kq, 'Trộn xong được 200,00 g, có 30,00 % KNO₃', '{D_{1}M|MD_{2}} = {20,00|20,00} = 1,00, đúng bằng {m_{2}|m_{1}}');
    bang(luong(kq.donBay[0]), ['L: 175,00', 'S: 25,00']);
  });
  test('chất rắn chọn được: các pha rắn trong bảng, muối khan đứng đầu', () => {
    const { lop } = dungLop2(GIA2_KHAN, BO);
    bang(chatRan2(lop).map((d) => d.ten), ['KNO₃']);
    const { lop: l2 } = dungLop2(GIA2_HYDRAT, BO);
    bang(chatRan2(l2).map((d) => d.ten), ['Na₂SO₄', 'Na₂SO₄·10H₂O']);
  });
});

nhom('đổi nhiệt độ', () => {
  test('làm lạnh từ 100 °C xuống 10 °C', () => {
    const kq = giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: 100, t2: 10 });
    co(kq, 'M₁, 66,67 °C: bắt đầu kết tinh KNO₃.', 'So với lúc đầu: kết tinh thêm 37,50 g KNO₃.', 't của M₁ = 50 + (100 − 50) × {50,00 − 40,00|70,00 − 40,00} = 66,67 °C');
    bang(luong(kq.donBay[0]), ['L: 62,50', 'S: 37,50']);
  });
  test('làm lạnh qua eutecti: hai trường hợp, ghi lượng từng trường hợp', () => {
    const kq = giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: 100, t2: -15 });
    const e = kq.dienBien.hang.findIndex((r) => r[0] === 'M₂');
    bang(kq.dienBien.hang[e].slice(2, 4), ['Làm lạnh vừa chạm −10 °C: đã kết tinh', 'dung dịch E 55,56 g + KNO₃ rắn 44,44 g']);
    bang(kq.dienBien.hang[e + 1].slice(2, 5), ['Đã chuyển pha xong ở −10 °C: không còn dung dịch', 'nước đá 50,00 g + KNO₃ rắn 50,00 g',
      'Dung dịch E đông đặc thành nước đá và KNO₃, nhiệt độ đứng yên cho tới khi hết dung dịch E']);
  });
  test('đun nóng qua eutecti: đi ngược lại', () => {
    const kq = giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: -15, t2: 10 });
    co(kq, 'Nước đá và KNO₃ cùng nóng chảy thành dung dịch E, nhiệt độ đứng yên cho tới khi hết nước đá.');
    const e = kq.dienBien.hang.findIndex((r) => r[0] === 'M₁');
    dung(kq.dienBien.hang[e][2].startsWith('Đun nóng vừa chạm −10 °C'), kq.dienBien.hang[e][2]);
  });
  test('kết thúc đúng nhiệt độ eutecti: hai mục đòn bẩy', () => {
    const kq = giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: 100, t2: -10 });
    bang(kq.donBay.map((x) => x.ten), ['Làm lạnh vừa chạm −10 °C', 'Đã chuyển pha xong ở −10 °C']);
  });
  test('hydrat không bền: muối khan chuyển thành hydrat ở P', () => {
    const kq = giai(GIA2_HYDRAT, 'doi-nhiet-do', { m: 100, a: 40, t: 60, t2: 20 });
    co(kq, 'Dung dịch P phản ứng với Na₂SO₄ tạo thành Na₂SO₄·10H₂O, nhiệt độ đứng yên cho tới khi hết Na₂SO₄.', 'Na₂SO₄ tan hết (10,00 g)');
    gan(kq.donBay[0].kq.pha[1].m.so(), 2000 / (14200 / 322 - 20), 1e-9);
  });
  test('ra khỏi khoảng có số liệu thì không đoán', () => {
    dung(/ngoài khoảng có số liệu/.test(giai(GIA2_KHAN, 'doi-nhiet-do', { m: 100, a: 50, t: 100, t2: 120 }).khongDuoc[0]), 'quá 100 °C');
  });
});

nhom('tìm nhiệt độ', () => {
  test('nhiệt độ bắt đầu kết tinh khi làm lạnh', () => {
    co(giai(GIA2_KHAN, 'nhiet-do-ket-tinh', { a: 50, t: 100 }), 'Làm lạnh: bắt đầu kết tinh KNO₃ ở 66,67 °C (M₁).');
    co(giai(GIA2_KHAN, 'nhiet-do-ket-tinh', { a: 3, t: 20 }), 'Làm lạnh: nước đá bắt đầu tách ra ở −2,50 °C (M₁).');
  });
  test('muối tan ít đi khi nóng lên: đun nóng cũng kết tinh', () => {
    const kq = giai(GIA2_HYDRAT, 'nhiet-do-ket-tinh', { a: 34, t: 40 });
    co(kq, 'Làm lạnh: bắt đầu kết tinh Na₂SO₄·10H₂O ở 29,33 °C (M₁).', 'Đun nóng: bắt đầu kết tinh Na₂SO₄ ở 48,00 °C (M₂). Chất này tan ít đi');
  });
  test('đã có tinh thể: nhiệt độ tan hết chính là nhiệt độ bắt đầu kết tinh', () => {
    co(giai(GIA2_KHAN, 'nhiet-do-ket-tinh', { a: 50, t: 10 }), 'Đun nóng tới 66,67 °C (M₁) thì KNO₃ tan hết', 'bắt đầu kết tinh ở 66,67 °C khi làm lạnh');
  });
  test('nhiệt độ để thu 25 g tinh thể', () => {
    const kq = giai(GIA2_KHAN, 'nhiet-do-thu-luong', { m: 100, a: 50, t: 100, mS: 25 });
    co(kq, 'Làm lạnh tới 36,67 °C (M₁) thì thu được 25 g KNO₃ rắn.', 'C_{L} = {m × C − m_{S} × C_{S}|m_{L}} = {100 × 50 − 25 × 100,00|75,00} = 33,33 %');
    gan(kq.donBay[0].kq.pha[1].m.so(), 25, 1e-9);
  });
  test('đòi nhiều quá thì báo lượng tối đa', () => {
    const kq = giai(GIA2_KHAN, 'nhiet-do-thu-luong', { m: 100, a: 50, t: 100, mS: 60 });
    dung(kq.khongDuoc?.some((x) => x.includes('nhiều nhất 44,44 g KNO₃ rắn (làm lạnh vừa chạm −10 °C)')), het(kq));
  });
});

nhom('kết tinh lại', () => {
  test('hòa tan vừa bão hòa ở 50 °C, làm lạnh tới 10 °C', () => {
    const kq = giai(GIA2_KHAN, 'ket-tinh-lai', { ran: KNO3, m: 100, t: 50, t2: 10 });
    co(kq, 'Hòa tan 100 g KNO₃ vào 150,00 g nước ở 50 °C', 'thu được 62,50 g KNO₃ rắn, hiệu suất 62,50 %', 'Nước cái còn 187,50 g, chứa 37,50 g KNO₃');
  });
  test('ít nước quá thì báo cần ít nhất bao nhiêu', () => {
    const kq = giai(GIA2_KHAN, 'ket-tinh-lai', { ran: KNO3, m: 100, nuoc: 100, t: 50, t2: 10 });
    dung(kq.khongDuoc?.some((x) => x.includes('Cần ít nhất 150,00 g nước')), het(kq));
  });
  test('hydrat: hiệu suất tính theo muối khan', () => {
    const kq = giai(GIA2_HYDRAT, 'ket-tinh-lai', { ran: HYD, m: 100, t: 25, t2: 10 });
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
  });
});
