import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { GIA_DON_GIAN, GIA_MUOI_KEP } from './du-lieu-gia.js';
import { kiemTraBang } from '../js/du-lieu/kiem-tra-bang.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { dienTich } from '../js/tinh/hinh-hoc.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { xacDinh, kieuDiemHaiPha, phaKhiHoaTan } from '../js/tinh/vung.js';

const dung1 = (he, i = 0) => kiemTraBang(he, he.bang[i], layBo());
const dt = (v) => v.daGiac.reduce((t, dg) => t + dienTich(dg.map((p) => ({ x: p.a, y: p.b }))), 0);
const K = khoaChat;

nhom('chia vùng', () => {
  test('hai muối khan: 4 vùng phủ kín tam giác', () => {
    const { dangNhiet: dn, loi } = dung1(GIA_DON_GIAN);
    bang(loi, []);
    bang(dn.vung.map((v) => v.loai), ['L', 'L1', 'L1', 'L2']);
    gan(dn.vung.reduce((t, v) => t + dt(v), 0), 5000, 1e-6);
    bang(dn.nhanh.map((n) => n.diem.length), [3, 3]);
    dung(dn.kin);
  });
  test('có hydrat và muối kép: các vùng vẫn phủ kín, có vùng chỉ chất rắn', () => {
    const { dangNhiet: dn, loi } = dung1(GIA_MUOI_KEP);
    bang(loi, []);
    bang(dn.vung.map((v) => v.loai), ['L', 'L1', 'L1', 'L1', 'L2', 'L2', 'R']);
    gan(dn.vung.reduce((t, v) => t + dt(v), 0), 5000, 1e-6);
  });
  test('dòng nhập lộn xộn vẫn ra cùng kết quả', () => {
    const he = structuredClone(GIA_DON_GIAN);
    he.bang[0].dong.reverse();
    [he.bang[0].dong[1], he.bang[0].dong[3]] = [he.bang[0].dong[3], he.bang[0].dong[1]];
    const dn = dung1(he).dangNhiet;
    bang(dn.nhanh.map((n) => [n.pha, n.diem.map((d) => d.a)]), dung1(GIA_DON_GIAN).dangNhiet.nhanh.map((n) => [n.pha, n.diem.map((d) => d.a)]));
  });
  test('thiếu điểm hai pha rắn thì để hở, không tự nối', () => {
    const he = structuredClone(GIA_DON_GIAN);
    he.bang[0].dong.splice(2, 1);
    const { dangNhiet: dn, canhBao } = dung1(he);
    bang(dn.dut.length, 1);
    bang(dn.kin, false);
    dung(canhBao.some((c) => /hai pha rắn/.test(c)), canhBao.join(' | '));
    bang(xacDinh(dn, { a: 18, b: 18 }).vung, null);
  });
  test('thiếu độ tan của một muối trong nước thì cảnh báo', () => {
    const he = structuredClone(GIA_DON_GIAN);
    he.bang[0].dong.shift();
    const { dangNhiet: dn, canhBao } = dung1(he);
    bang(dn.chamA, false);
    dung(canhBao.some((c) => /NaCl/.test(c) && /nước/.test(c)));
  });
});

nhom('xác định trạng thái', () => {
  const { dangNhiet: dn } = dung1(GIA_DON_GIAN);
  const o = (a, b) => xacDinh(dn, { a, b });
  test('các vùng', () => {
    bang(o(10, 10).vung.khoa, 'L');
    bang(o(60, 5).vung.pha, [K('NaCl')]);
    bang(o(5, 60).vung.pha, [K('KCl')]);
    bang(o(40, 40).vung.loai, 'L2');
    bang(o(10, 10).nhanh, null);
  });
  test('trên đường bão hòa và điểm hai pha, kể cả số đã làm tròn', () => {
    bang(o(27.5, 5).nhanh.pha, K('NaCl')); // giữa (30; 0) và (25; 10)
    bang(o(27.503, 5).nhanh.pha, K('NaCl'));
    dung(o(20, 20).e);
    bang(o(27.6, 5).nhanh, null);
  });
  test('điểm trên cạnh tam giác vẫn thuộc một vùng', () => {
    bang(o(0, 0).vung.khoa, 'L');
    bang(o(50, 0).vung.pha, [K('NaCl')]);
    bang(o(100, 0).vung.pha.includes(K('NaCl')), true);
  });
});

nhom('tính chất điểm và muối kép', () => {
  test('E cùng kết tinh hai muối khan', () => {
    const { dangNhiet: dn, ran } = dung1(GIA_DON_GIAN);
    const e = dn.haiPha[0];
    bang(kieuDiemHaiPha(e, ran.get(e.pha[0]), ran.get(e.pha[1])), { cungKetTinh: true });
  });
  test('cacnalit giả: điểm chuyển tiếp, KCl tan lại; hòa tan thì tách KCl', () => {
    const { dangNhiet: dn, ran } = dung1(GIA_MUOI_KEP);
    const e = dn.haiPha.find((d) => d.pha.includes(K('KCl')));
    const kq = kieuDiemHaiPha(e, ran.get(e.pha[0]), ran.get(e.pha[1]));
    bang(kq.cungKetTinh, false);
    bang(e.pha[kq.tanLai], K('KCl'));
    bang(phaKhiHoaTan(dn, ran.get(K('KCl·MgCl2·6H2O'))), K('KCl'));
  });
});
