import { nhom, test, bang, dung } from './bo-chay.js';
import { GIA2_BEN, GIA2_HYDRAT, GIA2_KHAN } from './du-lieu-gia.js';
import { chuanGianDo, dungLop2 } from '../js/du-lieu/gian-do.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { moTa2, tenBaPha, tenVung2, trangThai2 } from '../js/tinh/mo-ta-2ct.js';

const P = PhanSo.tao;
const K = khoaChat;
const du = (he) => dungLop2(he, layBo());
const khan = du(GIA2_KHAN);
const hydrat = du(GIA2_HYDRAT);
const ben = du(GIA2_BEN);
const tt = ({ lop }, a, t) => trangThai2(lop, P(a), P(t), P('0.005'), 2);
const mt = ({ lop, chat }, chon) => moTa2(chon, lop, chat, 2, P('0.005'));
const chu = (m) => [m.tieuDe, m.phu, ...m.yNghia, ...(m.ghiChu || [])].join(' ');

nhom('2 cấu tử: lời giải thích', () => {
  test('nhãn vùng và tên điểm', () => {
    bang(khan.lop.gd.vung.map((v) => tenVung2(khan.lop, v)).sort(), ['L', 'L + KNO₃', 'L + nước đá', 'nước đá + KNO₃'].sort());
    bang(hydrat.lop.gd.baPha.map((b) => tenBaPha(hydrat.lop.gd, b)), ['E', 'P']);
    bang(ben.lop.gd.baPha.map((b) => tenBaPha(ben.lop.gd, b)), ['E₁', 'E₂']);
  });
  test('trạng thái: chưa bão hòa, bão hòa, đã kết tinh, hết dung dịch', () => {
    bang([tt(khan, 20, 50), tt(khan, 40, 50), tt(khan, 50, 10), tt(khan, 50, -11), tt(khan, 50, 150)].map((x) => x.trangThai),
      ['Chưa bão hòa', 'Bão hòa', 'Đã kết tinh', 'Không còn dung dịch', 'Không có số liệu']);
    dung(/phải tới 40,00 % KNO₃ mới bão hòa/.test(tt(khan, 20, 50).yNghia[0]), tt(khan, 20, 50).yNghia[0]);
    bang(tt(khan, 50, 10).pha, ['dung dịch', 'KNO₃ rắn']);
  });
  test('đúng nhiệt độ eutecti và chuyển pha: nêu cả hai trường hợp', () => {
    const e = tt(khan, 50, -10);
    bang(e.truong.map((x) => [x.ten, x.pha]), [['Làm lạnh vừa chạm −10 °C', ['dung dịch E', 'KNO₃ rắn']], ['Đã chuyển pha xong', ['nước đá', 'KNO₃ rắn']]]);
    const p = tt(hydrat, 40, 30);
    bang(p.truong.map((x) => x.pha), [['dung dịch P', 'Na₂SO₄ rắn'], ['dung dịch P', 'Na₂SO₄·10H₂O rắn']]);
    dung(/phản ứng với Na₂SO₄ để tạo thành Na₂SO₄·10H₂O/.test(p.yNghia[0]), p.yNghia[0]);
  });
  test('điểm eutecti và điểm chuyển pha: hiện tên, nhiệt độ, vì sao', () => {
    const d = (x, i) => chu(mt(x, { loai: 'diem', vat: x.lop.gd.baPha[i].e }));
    dung(/^Điểm eutecti E: −10 °C, 10,00 % KNO₃ còn gọi là điểm cryohydrat/.test(d(khan, 0)), d(khan, 0));
    dung(/^Điểm chuyển pha P: 30 °C, 35,00 % Na₂SO₄/.test(d(hydrat, 1)) && /Na₂SO₄·10H₂O phân hủy thành dung dịch P và Na₂SO₄/.test(d(hydrat, 1)), d(hydrat, 1));
    dung(/dòng 5 bảng 1/.test(d(hydrat, 1)), d(hydrat, 1));
  });
  test('hydrat bền và không bền', () => {
    const r = (x, ct) => chu(mt(x, { loai: 'ran', vat: K(ct) }));
    dung(/không bền \(nóng chảy không tương hợp\): đun tới 30 °C/.test(r(hydrat, 'Na2SO4·10H2O')), r(hydrat, 'Na2SO4·10H2O'));
    dung(/Hydrat bền \(nóng chảy tương hợp\): ở 30 °C/.test(r(ben, 'CaCl2·6H2O')), r(ben, 'CaCl2·6H2O'));
    dung(/chưa biết nó bền hay không bền/.test(r(ben, 'CaCl2·2H2O')), r(ben, 'CaCl2·2H2O'));
  });
  test('đường bão hòa: tan nhiều hơn hay ít đi khi đun nóng, nội suy giữa dòng nào', () => {
    const n = (x, ct, i = 0) => chu(mt(x, { loai: 'nhanh', vat: { nhanh: x.lop.gd.nhanh.find((y) => y.pha === K(ct)), i } }));
    dung(/càng nóng càng tan nhiều/.test(n(hydrat, 'Na2SO4·10H2O')));
    dung(/càng nóng lại càng tan ít/.test(n(hydrat, 'Na2SO4')));
    dung(/giữa dòng 1 bảng 2 và dòng 2 bảng 2/.test(n(hydrat, 'Na2SO4', 1)), n(hydrat, 'Na2SO4', 1));
  });
  test('độ tan đổi ra gam trong 100 g nước; điểm nóng chảy; nước nguyên chất', () => {
    const g = khan.lop.gd.diem;
    dung(/66,67 g KNO₃ trong 100 g nước/.test(chu(mt(khan, { loai: 'diem', vat: g.find((d) => d.T === 50) }))));
    dung(/Nước nguyên chất đông đặc ở 0 °C/.test(chu(mt(khan, { loai: 'diem', vat: g.find((d) => d.a === 0) }))));
    dung(/Điểm nóng chảy của CaCl₂·6H₂O: 30 °C/.test(chu(mt(ben, { loai: 'diem', vat: ben.lop.gd.chat[1].nong }))));
  });
});

nhom('2 cấu tử: giản đồ lưu', () => {
  test('giữ điểm M theo % và nhiệt độ, vị trí trục nước', () => {
    const g = chuanGianDo({ heId: 'x', M: { a: 50, t: '-10' }, truc: { nuocPhai: true }, nhin: { tam: { x: 30, y: -5 }, phong: 3 } });
    bang([g.M, g.truc, g.nhin], [{ a: '50', t: '-10' }, { nuocPhai: true }, { tam: { x: 30, y: -5 }, phong: 3 }]);
    bang(chuanGianDo(g), g);
    bang([chuanGianDo({ M: { a: 1, b: 2 } }).M, chuanGianDo({ M: { a: 1 } }).M, chuanGianDo({ M: { a: 1, t: '' } }).M], [{ a: '1', b: '2' }, null, null]);
  });
  test('còn lỗi thì không có hình mà có danh sách lỗi, nói rõ ở bảng nào', () => {
    const he = structuredClone(GIA2_HYDRAT);
    he.bang[1].dong[0].t = '';
    const kq = du(he);
    bang([kq.lop, kq.loi], [null, ['Bảng 2, dòng 1: Chưa nhập nhiệt độ']]);
  });
});
