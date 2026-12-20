import { nhom, test, bang, gan, nemLoi, dung } from './bo-chay.js';
import { GIA_DON_GIAN, GIA_MUOI_KEP } from './du-lieu-gia.js';
import { docBang, doanCot, sangDong, gomTheoNhietDo } from '../js/du-lieu/doc-bang.js';
import { docPhaRan } from '../js/du-lieu/doc-pha-ran.js';
import { kiemTraBang, phanTichHe, thanhPhanRan } from '../js/du-lieu/kiem-tra-bang.js';
import { capNhatPhaRan, taoHe, BANG_MAU, bangTheoNhietDo } from '../js/du-lieu/he.js';
import { dongGoi, docGoi, timTrung } from '../js/du-lieu/sao-luu.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';

const BO = layBo();
const K = khoaChat;
const dan = (chu, a = 'NaCl', b = 'KCl', tc) => {
  const t = docBang(chu);
  const vai = doanCot(t, a, b);
  return { vai, ...sangDong(t, vai, tc) };
};
const sua = (he, doi) => {
  const h = structuredClone(he);
  doi(h.bang[0], h);
  return kiemTraBang(h, h.bang[0], BO);
};

// Các bảng dán dưới đây là số giả.
nhom('dán bảng', () => {
  test('từ Excel: tab, có tiêu đề, dấu phẩy thập phân', () => {
    const r = dan('t, °C\t% NaCl\t% KCl\t% H2O\tPha rắn\n10\t30,5\t0\t69,5\tNaCl\n\t20\t20,25\t59,75\tNaCl + KCl');
    bang(r.vai, ['nhietDo', 'a', 'b', 'nuoc', 'pha']);
    bang(r.dong, [{ nhietDo: '10', a: '30.5', b: '0', pha: 'NaCl' }, { nhietDo: '10', a: '20', b: '20.25', pha: 'NaCl + KCl' }]);
    bang(r.canhBao, []);
  });
  test('cột đảo thứ tự vẫn nhận đúng theo tiêu đề', () => {
    const r = dan('Pha rắn\t%KCl\t%NaCl\nKCl\t30\t0');
    bang(r.vai, ['pha', 'b', 'a']);
    bang(r.dong[0], { nhietDo: '', a: '0', b: '30', pha: 'KCl' });
  });
  test('từ PDF: chỉ có dấu cách, không tiêu đề', () => {
    const r = dan('10 30 0 NaCl\n10 20 20 NaCl + KCl\n90 0 50 KCl');
    bang(r.vai, ['nhietDo', 'a', 'b', 'pha']);
    bang(r.dong[1].pha, 'NaCl + KCl');
    bang(gomTheoNhietDo(r.dong).map((n) => [n.nhietDo, n.dong.length]), [['10', 2], ['90', 1]]);
  });
  test('ba cột số cộng lại 100 thì hiểu là %A, %B, %nước', () => {
    bang(dan('30 0 70 NaCl\n20 20 60 NaCl+KCl').vai, ['a', 'b', 'nuoc', 'pha']);
  });
  test('CSV dấu chấm phẩy và dấu phẩy', () => {
    bang(dan('10;30,5;0;NaCl\n10;20;20,5;NaCl + KCl').dong[0].a, '30.5');
    bang(dan('10,30.5,0,NaCl\n10,20.5,20,KCl').dong[0].a, '30.5');
  });
  test('bảng markdown', () => {
    const r = dan('| NaCl | KCl | Pha |\n|---|---|---|\n| 30 | 0 | NaCl |');
    bang(r.dong[0], { nhietDo: '', a: '30', b: '0', pha: 'NaCl' });
  });
  test('ba cột % không cộng ra 100 thì cảnh báo', () => {
    dung(/98,00/.test(dan('NaCl\tKCl\tH2O\tPha\n30\t0\t68\tNaCl').canhBao[0]));
  });
  test('pha rắn trống chỉ lấy theo dòng trên khi được chọn', () => {
    const chu = 'NaCl\tKCl\tPha\n30\t0\tNaCl\n25\t10\t';
    bang(dan(chu).dong[1].pha, '');
    bang(dan(chu, 'NaCl', 'KCl', { phaTheoDongTren: true }).dong[1].pha, 'NaCl');
  });
});

nhom('đọc pha rắn', () => {
  const doc = (s, ds) => docPhaRan(s, ds).pha.map((p) => p.congThuc);
  test('nhiều cách ngăn cách', () => {
    for (const s of ['NaCl + KCl', 'NaCl+KCl', 'NaCl, KCl', 'NaCl; KCl', 'NaCl và KCl', 'NaCl(r) + KCl (rắn)']) bang(doc(s), ['NaCl', 'KCl'], s);
    bang(doc('CaSO4·0,5H2O'), ['CaSO4·0.5H2O']);
  });
  test('tên khoáng, tên tự đặt, nước đá', () => {
    bang(doc('Cacnalit + KCl'), ['KCl·MgCl2·6H2O', 'KCl']);
    bang(doc('Muối X', { x: { congThuc: 'MgSO4·7H2O', ten: 'muối x' } }), ['MgSO4·7H2O']);
    bang(doc('nước đá'), ['H2O']);
    dung(/Không hiểu/.test(docPhaRan('bla').loi[0]));
  });
});

nhom('báo lỗi số liệu', () => {
  const coLoi = (kq, mau) => dung(kq.loi.some((l) => mau.test(l)) && kq.dangNhiet === null, kq.loi.join(' | ') || 'không có lỗi');
  test('tổng quá 100, số âm, chữ, ô trống', () => {
    coLoi(sua(GIA_DON_GIAN, (b) => { b.dong[1].a = '95'; }), /Dòng 2.*105,00.*quá 100/);
    coLoi(sua(GIA_DON_GIAN, (b) => { b.dong[1].a = '-5'; }), /không thể âm/);
    coLoi(sua(GIA_DON_GIAN, (b) => { b.dong[1].a = '2x'; }), /không phải là số/);
    coLoi(sua(GIA_DON_GIAN, (b) => { b.dong[0].b = ''; }), /gõ 0/);
  });
  test('pha rắn thiếu, lạ, quá nhiều, không hợp với dung dịch', () => {
    coLoi(sua(GIA_DON_GIAN, (b) => { b.dong[1].pha = ''; }), /Chưa ghi pha rắn/);
    coLoi(sua(GIA_DON_GIAN, (b) => { b.dong[1].pha = 'K2SO4'; }), /không tạo được/);
    coLoi(sua(GIA_MUOI_KEP, (b) => { b.dong[2].pha += ' + MgCl2·6H2O'; }), /tối đa 2 pha/);
    coLoi(sua(GIA_DON_GIAN, (b) => { b.dong[0].pha = 'KCl'; }), /không có KCl thì không thể/);
  });
  test('nhiệt độ thiếu hoặc trùng', () => {
    coLoi(sua(GIA_DON_GIAN, (b) => { b.nhietDo = ''; }), /nhiệt độ/);
    coLoi(sua(GIA_DON_GIAN, (b) => { b.nhietDo = '90,0'; }), /đã có một bảng khác/);
  });
  test('số gấp khúc ngược thì cảnh báo, thiếu nguồn chỉ nhắc (không phải cảnh báo), vẫn vẽ', () => {
    const r = sua(GIA_DON_GIAN, (b) => { b.dong[1] = { a: '3', b: '1.2', pha: 'NaCl' }; b.nguon = ''; });
    dung(r.dangNhiet && r.nhac.some((c) => /Chưa ghi nguồn/.test(c)) && !r.canhBao.some((c) => /nguồn/.test(c)), r.loi.join());
    const r2 = sua(GIA_DON_GIAN, (b) => { b.dong.splice(1, 1, { a: '70', b: '20', pha: 'NaCl' }); });
    dung(r2.canhBao.some((c) => /gấp ngược/.test(c)), r2.canhBao.join(' | '));
  });
  test('hai muối không chung ion, trùng nhau, nhập hydrat', () => {
    dung(/ion chung/.test(phanTichHe(taoHe('NaCl', 'K2SO4'), BO).loi[0]));
    dung(/trùng nhau/.test(phanTichHe(taoHe('NaCl', 'NaCl'), BO).loi[0]));
    dung(/muối khan/.test(phanTichHe(taoHe('MgSO4·7H2O', 'Na2SO4'), BO).loi[0]));
  });
  test('thiếu nguyên tử khối: vẫn vẽ được nếu chỉ có muối khan và đơn vị %', () => {
    const h = taoHe('NaNO3', 'KNO3');
    h.bang.push({ id: 'x', nhietDo: '10', donVi: 'pt', nguon: 'giả', dong: [
      { a: '40', b: '0', pha: 'NaNO3' }, { a: '30', b: '20', pha: 'NaNO3 + KNO3' }, { a: '0', b: '20', pha: 'KNO3' }] });
    dung(kiemTraBang(h, h.bang[0], BO).dangNhiet);
    h.bang[0].donVi = 'mol1000';
    dung(/nguyên tử khối/.test(kiemTraBang(h, h.bang[0], BO).loi[0]));
  });
});

nhom('hệ và sao lưu', () => {
  test('thành phần hydrat và muối kép theo muối khan', () => {
    const h = taoHe('KCl', 'MgCl2');
    const c = thanhPhanRan('KCl·MgCl2·6H2O', h, BO);
    gan(c.A.so(), (74.5 / 277.5) * 100);
    gan(c.W.so(), (108 / 277.5) * 100);
    dung(c.A.cong(c.B).cong(c.W).soVoi(100) === 0);
  });
  test('màu pha rắn cố định theo thứ tự, thêm bảng không đổi màu cũ', () => {
    const h = capNhatPhaRan(structuredClone(GIA_MUOI_KEP));
    bang(h.phaRan[K('KCl')].mau, BANG_MAU[0]);
    bang(h.phaRan[K('MgCl2')].mau, BANG_MAU[1]);
    const truoc = structuredClone(h.phaRan);
    h.bang.unshift({ id: 'm', nhietDo: '5', donVi: 'pt', nguon: '', dong: [{ a: '1', b: '1', pha: 'MgCl2·8H2O' }] });
    capNhatPhaRan(h);
    for (const k of Object.keys(truoc)) bang(h.phaRan[k], truoc[k]);
    bang(Object.keys(h.phaRan).length, Object.keys(truoc).length + 1);
  });
  test('xếp bảng theo nhiệt độ', () => {
    const h = structuredClone(GIA_DON_GIAN);
    h.bang.unshift({ id: 'x', nhietDo: '100', dong: [] }, { id: 'y', nhietDo: '', dong: [] });
    bang(bangTheoNhietDo(h).map((b) => b.nhietDo), ['10', '90', '100']);
  });
  test('xuất rồi nhập lại ra dữ liệu cũ', () => {
    const goi = docGoi(JSON.stringify(dongGoi({ he: [GIA_DON_GIAN], gianDo: [{ id: 'g', heId: 'gia-1', ten: 'thử' }] })));
    bang(goi.he[0].bang, GIA_DON_GIAN.bang);
    bang(goi.gianDo[0].ten, 'thử');
    bang(goi.boQua, 0);
    const hienCo = { he: goi.he, gianDo: goi.gianDo };
    bang(timTrung(hienCo, goi), { he: [], gianDo: [] });
    const moi = structuredClone(goi);
    moi.he[0].bang[0].dong[0].a = '31';
    bang(timTrung(hienCo, moi).he.length, 1);
  });
  test('file lạ, file hỏng, file bản mới hơn', () => {
    nemLoi(() => docGoi('abc'), /không phải file sao lưu/);
    nemLoi(() => docGoi('{"a":1}'), /không phải file sao lưu/);
    nemLoi(() => docGoi('{"dinhDang":"gian-do-pha","phienBan":99}'), /mới hơn/);
    bang(docGoi('{"dinhDang":"gian-do-pha","phienBan":1,"he":[{"id":5},null]}').boQua, 2);
  });
});
