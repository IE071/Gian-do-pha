import { nhom, test, bang, dung } from './bo-chay.js';
import { GIA_DON_GIAN, GIA_MUOI_KEP } from './du-lieu-gia.js';
import { chuanGianDo, dungLop, tamGiacCua } from '../js/du-lieu/gian-do.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { moTa, tenE, tenVung, trangThai } from '../js/tinh/mo-ta.js';

const dungThu = (he, g = {}) => dungLop(he, chuanGianDo(g), layBo());
const don = dungThu(GIA_DON_GIAN);
const kep = dungThu(GIA_MUOI_KEP);
const chu = (mt) => [mt.tieuDe, ...mt.yNghia, ...(mt.ghiChu || [])].join(' ');

nhom('trạng thái', () => {
  const o = (a, b) => trangThai(don.lop[0], { a, b }, 0.005);
  test('chưa bão hòa, bão hòa, đã kết tinh', () => {
    bang(o(10, 10).trangThai, 'Chưa bão hòa');
    bang([o(27.5, 5).trangThai, o(27.5, 5).tomTat], ['Bão hòa', 'Vừa bão hòa NaCl']);
    bang([o(20, 20).trangThai, o(20, 20).tomTat], ['Bão hòa', 'Bão hòa cả NaCl và KCl']);
    bang([o(60, 5).trangThai, o(60, 5).pha], ['Đã kết tinh', ['dung dịch bão hòa NaCl', 'NaCl rắn']]);
    bang(o(40, 40).pha, ['dung dịch E', 'NaCl rắn', 'KCl rắn']);
  });
  test('vùng toàn rắn: nêu ba chất rắn của tam giác chứa điểm, ghi rõ muối khan là đầu mút hình thức', () => {
    const t = trangThai(kep.lop[0], { a: 40, b: 55 });
    bang(t.trangThai, 'Không còn dung dịch');
    bang(t.pha, ['KCl rắn', 'KCl·MgCl₂·6H₂O rắn', 'MgCl₂ rắn']);
    dung(/đầu mút hình thức/.test(t.yNghia), t.yNghia);
  });
  test('chỗ bảng thiếu số liệu thì nói không có số liệu', () => {
    const he = structuredClone(GIA_DON_GIAN);
    he.bang[0].dong.splice(2, 1);
    bang(trangThai(dungThu(he).lop[0], { a: 18, b: 18 }).trangThai, 'Không có số liệu');
  });
});

nhom('lời giải thích', () => {
  const lop = kep.lop[0];
  const [e1, e2] = lop.dn.haiPha;
  test('điểm chuyển tiếp và điểm cùng kết tinh', () => {
    bang([tenE(lop.dn, e1), tenE(lop.dn, e2)], ['E₁', 'E₂']);
    const m1 = chu(moTa({ loai: 'diem', vat: e1 }, lop, kep.chat, 2));
    dung(/chuyển tiếp/.test(m1) && /KCl tan trở lại/.test(m1), m1);
    dung(/cùng tách ra/.test(chu(moTa({ loai: 'diem', vat: e2 }, lop, kep.chat, 2))));
    bang(tenE(don.lop[0].dn, don.lop[0].dn.haiPha[0]), 'E');
  });
  test('muối kép không bền: nói rõ tách ra muối nào', () => {
    const m = chu(moTa({ loai: 'ran', vat: khoaChat('KCl·MgCl2·6H2O') }, lop, kep.chat, 2));
    dung(/không bền/.test(m) && /tách ra KCl/.test(m), m);
  });
  test('độ tan đổi ra gam trong 100 g nước', () => {
    const d = don.lop[0].dn.diem.find((x) => x.b === 0);
    dung(/42,86 g NaCl trong 100 g nước/.test(chu(moTa({ loai: 'diem', vat: d }, don.lop[0], don.chat, 2)))); // 30/70
  });
  test('đoạn nội suy ghi rõ nằm giữa hai dòng nào', () => {
    const nhanh = don.lop[0].dn.nhanh[0];
    const m = chu(moTa({ loai: 'nhanh', vat: { nhanh, i: 0 }, tp: { A: 27.5, B: 5, W: 67.5 } }, don.lop[0], don.chat, 2));
    dung(/Nội suy/.test(m) && /dòng 1 và dòng 2/.test(m), m);
  });
  test('nhãn vùng dùng tên người dùng đặt cho muối kép, không dùng cho muối khan', () => {
    const he = structuredClone(GIA_MUOI_KEP);
    he.phaRan = {
      [khoaChat('KCl·MgCl2·6H2O')]: { congThuc: 'KCl·MgCl2·6H2O', ten: 'Cacnalit', mau: '#f2a600' },
      [khoaChat('KCl')]: { congThuc: 'KCl', ten: 'Xinvin', mau: '#f47230' },
    };
    const l = dungThu(he).lop[0];
    bang(l.dn.vung.map((v) => tenVung(l, v)).filter((x) => /Cacnalit/.test(x)), ['L + Cacnalit', 'L + KCl + Cacnalit', 'L + Cacnalit + MgCl₂·6H₂O']);
  });
});

nhom('giản đồ lưu', () => {
  test('dữ liệu hỏng hoặc thiếu thì về mặc định', () => {
    const g = chuanGianDo({ heId: 5, tamGiac: { kieu: 'x', tiLe: 99 }, dinh: { deu: { trai: 'A', phai: 'A', tren: 'W' } }, nhin: { phong: 'a' }, M: { a: 'x', b: 1 } });
    bang([g.heId, g.tamGiac, g.dinh, g.nhin, g.M], ['5', { kieu: 'deu', tiLe: 1.6, gocVuong: 'trai' }, {}, { tam: null, phong: 1 }, null]);
    bang(chuanGianDo(chuanGianDo(g)), chuanGianDo(g));
  });
  test('vị trí đỉnh: mặc định nước ở dưới trái, vuông cân thì góc vuông là muối A', () => {
    bang(tamGiacCua(chuanGianDo({})).dinh, { trai: 'W', phai: 'A', tren: 'B' });
    bang(tamGiacCua(chuanGianDo({ tamGiac: { kieu: 'vuong' } })).dinh, { trai: 'A', phai: 'B', tren: 'W' });
    const tu = { trai: 'B', phai: 'W', tren: 'A' };
    bang(tamGiacCua(chuanGianDo({ dinh: { deu: tu } })).dinh, tu);
  });
  test('bảng còn lỗi thì không dựng lớp vẽ mà trả lỗi', () => {
    const he = structuredClone(GIA_DON_GIAN);
    he.bang[0].dong[0].a = '120';
    const kq = dungThu(he);
    bang([kq.lop.length, kq.loi.length], [0, 1]);
    dung(/quá 100/.test(kq.loi[0].loi.join()), kq.loi[0].loi.join());
  });
  test('chồng hai nhiệt độ', () => {
    bang(dungThu(GIA_DON_GIAN, { bangId: ['gia-1-t90', 'gia-1-t10'] }).lop.map((l) => l.nhietDo), ['90', '10']);
  });
});
