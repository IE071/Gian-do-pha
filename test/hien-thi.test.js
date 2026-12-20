// Phần 2 của đợt 4 phần: ba khối pha – chất – bảng chéo, tên điểm, đường phụ, bỏ tam giác cân.
// Số liệu K2SO4–MgSO4–H2O là của người dùng (test/du-lieu-that.js). Bộ nguyên tử khối: IUPAC (bộ chính xác của app).
import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { THAT3_K2SO4_MGSO4 } from './du-lieu-that.js';
import { dungLop, chuanGianDo } from '../js/du-lieu/gian-do.js';
import { docGoi, dongGoi } from '../js/du-lieu/sao-luu.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { phaTai3 } from '../js/tinh/pha-3ct.js';
import { phaDonBay3 } from '../js/tinh/pha-don-bay.js';
import { bangCheo, giaiDonBay } from '../js/tinh/don-bay.js';
import { trangThai, moTaVung } from '../js/tinh/mo-ta.js';
import { bangTen, doiChu, khoaDiemSo, khoaRan, tenTheoSach } from '../js/tinh/ten-diem.js';

const IUPAC = layBo({ bo: 'iupac' });
const P = (x) => PhanSo.tao(x);
const diemM = (a, b) => ({ A: P(a), B: P(b), W: PhanSo.TRAM.tru(P(a)).tru(P(b)) });
const lops = () => dungLop(structuredClone(THAT3_K2SO4_MGSO4), { bangId: [THAT3_K2SO4_MGSO4.bang[0].id, null] }, IUPAC).lop;
const CHAT = [{ k: 'A', ten: 'K₂SO₄' }, { k: 'B', ten: 'MgSO₄' }, { k: 'W', ten: 'H₂O' }];

const giai = (lop, M, tong) => {
  const [th] = phaTai3(lop.dn, lop.ran, M, 0.005);
  return giaiDonBay({ M, chat: CHAT, pha: phaDonBay3(lop, th, '#000'), tong, dv: 'kg', n: 2, cach: 'hien' });
};

nhom('Phần 2: pha, chất và bảng chéo (25 °C, bộ IUPAC)', () => {
  test('A4 = 42 % K₂SO₄, 10,5 % MgSO₄, 19,05 kg: ba pha, ba chất và bảng chéo khớp tài liệu (dung sai ±0,02 kg)', () => {
    const [lop] = lops();
    const kq = giai(lop, diemM('42', '10.5'), '19.05');
    bang(kq.pha.length, 3);
    const m = kq.pha.map((p) => p.m.so()).sort((a, b) => a - b);
    gan(m[0], 2.01, 0.02);
    gan(m[1], 5.93, 0.02);
    gan(m[2], 11.11, 0.02);
    const c = bangCheo(kq, CHAT, 2);
    [8.0, 2.0, 9.05].forEach((x, i) => {
      gan(c.theoChat[i].so(), x, 0.02);
      gan(c.tongCot[i].so(), x, 0.02);
    });
    bang(c.lech, false);
    for (const h of c.hang) gan(h.tong.so(), h.p.m.so(), 0.005);
  });
  test('tên vùng nói rõ số pha và chất rắn', () => {
    const [lop] = lops();
    const ten = lop.dn.vung.map((v) => moTaVung(lop, v).tieuDe);
    dung(ten.includes('Vùng 1 pha (chưa bão hòa)'), ten.join(' | '));
    dung(ten.includes('Vùng rắn + lỏng (K₂SO₄)'), ten.join(' | '));
    dung(ten.some((t) => /^Vùng 3 pha \(K₂SO₄ \+ senit \+ dung dịch .+\)$/.test(t)), ten.join(' | '));
  });
  test('điểm trong vùng toàn rắn: có tên các pha rắn và đủ thành phần theo chất', () => {
    const [lop] = lops();
    const M = diemM('60', '30');
    const t = trangThai(lop, { a: 60, b: 30 }, 0.005);
    dung(/^Vùng toàn rắn \(K₂SO₄ \+ senit \+ MgSO₄\)$/.test(moTaVung(lop, t.vung, { a: 60, b: 30 }).tieuDe), moTaVung(lop, t.vung, { a: 60, b: 30 }).tieuDe);
    const kq = giai(lop, M, '100');
    dung(kq.pha.every((p) => p.loai === 'R'));
    bang(bangCheo(kq, CHAT, 2).theoChat.map((x) => x.chuoi(2)), ['60,00', '30,00', '10,00']);
    bang(bangCheo(kq, CHAT, 2).lech, false);
  });
});

nhom('Phần 2: tên điểm, đường phụ, loại tam giác', () => {
  test('đường chia vùng rắn ở 25 °C nối senit với đỉnh MgSO₄; công tắc được lưu', () => {
    const [lop] = lops();
    dung(lop.dn.ranKho.chia.some(([p, q]) => [p, q].some((x) => Number(x.a) === 0 && Number(x.b) === 100) && [p, q].some((x) => Number(x.a) > 40 && Number(x.a) < 45)),
      JSON.stringify(lop.dn.ranKho.chia));
    bang(chuanGianDo({}).duongChia, true);
    bang(chuanGianDo({ duongChia: false }).duongChia, false);
  });
  test('thay tên: chỉ đổi đúng tên điểm, đổi chéo được, công thức và chữ thường giữ nguyên', () => {
    const f = doiChu(new Map([['M', 'A4'], ['K', 'Q'], ['E₁', 'E₂'], ['E₂', 'E₁']]));
    bang(f('Đoạn MK và ME₁, K₂SO₄, Mg, E₂'), 'Đoạn A4Q và A4E₂, K₂SO₄, Mg, E₁');
  });
  test('tên theo sách: a, b ở hai cạnh, E hoặc P ở điểm hai pha', () => {
    const ds = lops();
    const ten = tenTheoSach(ds, false, [{ ky: 'M' }, { ky: 'A₄' }, { ky: 'Q' }]);
    bang(Object.entries(ten).filter(([k]) => k.startsWith('bai:')), [['bai:A₄', 'A1'], ['bai:Q', 'A2']]);
    bang(ten[khoaDiemSo(ds[0].dn.diem.find((d) => Number(d.b) === 0 && d.pha.length === 1))] !== undefined, true);
    dung(Object.values(ten).includes('b'));
    dung(Object.values(ten).some((t) => /^[EP]/.test(t)));
    const doi = bangTen({ ...ten, M: 'S' }, ds, false);
    bang(doi.get('M'), 'S');
  });
  test('tên và đường phụ còn nguyên sau khi lưu, xuất và nhập lại', () => {
    const g = chuanGianDo({ heId: 'h', tenDiem: { M: 'a', [khoaRan('x')]: 'S1', rong: '  ' },
      duongPhu: [{ ten: 'd', mau: '#112233', tu: { a: 0, b: 100 }, den: { a: 43.27, b: 29.89 } }, { tu: null }] });
    const [lai] = docGoi(JSON.stringify(dongGoi({ gianDo: [{ ...g, id: 'g1', ten: 'Bản thử' }] }))).gianDo;
    bang(chuanGianDo(lai).tenDiem, { M: 'a', [khoaRan('x')]: 'S1' });
    bang(chuanGianDo(lai).duongPhu, g.duongPhu);
    bang(g.duongPhu.length, 1);
  });
});
