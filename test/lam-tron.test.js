import { nhom, test, bang, gan, nemLoi, dung } from './bo-chay.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { lamTron, vietSo, docSo } from '../js/tinh/lam-tron.js';

nhom('làm tròn', () => {
  test('nửa lên đúng, không dính lỗi số thực', () => {
    const ca = [
      [0.235, 2, 0.24], [1.005, 2, 1.01], [2.5 * 0.094, 2, 0.24], [8.345, 2, 8.35], [10.075, 2, 10.08],
      [0.234999, 2, 0.23], [1.45, 1, 1.5], [0.5, 0, 1], [2.5, 0, 3], [99.995, 2, 100], [0.1 + 0.2, 1, 0.3],
      [26.4, 3, 26.4], [0, 2, 0], [1234567.885, 2, 1234567.89],
    ];
    for (const [x, n, mong] of ca) bang(lamTron(x, n), mong, `${x} → ${n} chữ số:`);
  });
  test('số âm làm tròn theo độ lớn', () => {
    bang(lamTron(-0.235, 2), -0.24);
    bang(lamTron(-2.5, 0), -3);
  });
  test('viết số kiểu Việt Nam', () => {
    bang(vietSo(26.4, 2), '26,40');
    bang(vietSo('0.235', 2), '0,24');
    bang(vietSo(-5, 1), '−5,0');
    bang(vietSo(-0.001, 2), '0,00');
    bang(vietSo(1234567.5, 1), '1 234 567,5');
    bang(vietSo(7, 0), '7');
  });
});

nhom('phân số', () => {
  test('cộng trừ nhân chia chính xác', () => {
    const t = PhanSo.tao('0.1').cong('0.2');
    dung(t.soVoi('0,3') === 0, '0,1 + 0,2 phải đúng bằng 0,3');
    bang(PhanSo.tao(1).chia(3).nhan(3).toString(), '1');
    bang(PhanSo.tao('100').tru('73.6').toString(), '132/5');
    bang(PhanSo.tao('1e-3').toString(), '1/1000');
  });
  test('1000 − 623,53 − 376,47 bằng 0 tuyệt đối', () => {
    dung(PhanSo.tao(1000).tru('623.53').tru('376.47').laKhong());
  });
  test('chia cho 0 và chuỗi lạ thì báo lỗi', () => {
    nemLoi(() => PhanSo.tao(1).chia(0), /chia cho 0/);
    nemLoi(() => PhanSo.tao('abc'), /không phải là số/);
  });
  test('đổi sang số thực khi tử mẫu rất dài', () => {
    const x = new PhanSo(3n * 10n ** 400n, 10n ** 400n * 8n + 1n);
    gan(x.so(), 0.375, 1e-12);
  });
});

nhom('đọc số người dùng gõ', () => {
  test('dấu phẩy, dấu chấm, ký hiệu %, dấu trừ dài', () => {
    const ca = [['26,4', '26.4'], ['26.4', '26.4'], [' 26,40 % ', '26.40'], ['−5', '-5'], ['1.234,5', '1234.5'],
      ['1,234.5', '1234.5'], ['1 234,5', '1234.5'], [',5', '0.5'], ['5,', '5'], ['0', '0']];
    for (const [vao, mong] of ca) bang(docSo(vao), { giaTri: mong }, vao);
  });
  test('ô trống, gạch ngang và chữ', () => {
    bang(docSo(''), { trong: true });
    bang(docSo(' – '), { trong: true });
    dung(docSo('26,4a').loi);
    dung(docSo('1-2').loi);
  });
});
