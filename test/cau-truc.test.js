// Phần 1 của đợt 4 phần (20/12/2026): bảng điểm dung dịch và bảng pha rắn tách riêng, chuyển dữ liệu cũ, file bản 3.
// Số liệu K2SO4–MgSO4–H2O là của người dùng (test/du-lieu-that.js). Mỗi test ghi rõ bộ nguyên tử khối:
//   LOP   = bộ lớp học: H = 1, O = 16, Na = 23, Mg = 24, S = 32, Cl = 35,5, K = 39, Ca = 40;
//   IUPAC = bộ chính xác của app (CIAAW 2024): H 1,0080; O 15,999; Mg 24,305; S 32,06; K 39,098.
// So với số trong tài liệu của người dùng thì ghi dung sai.
import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { CU3_K2SO4_MGSO4_50, THAT2_KNO3, THAT3_K2SO4_MGSO4, THAT3_NACL_NA2SO4 } from './du-lieu-that.js';
import { GIA_DON_GIAN, GIA_MUOI_KEP } from './du-lieu-gia.js';
import { kiemTraBang, thanhPhanRan } from '../js/du-lieu/kiem-tra-bang.js';
import { chuyenHe, laBangCu, tachDong } from '../js/du-lieu/chuyen-doi.js';
import { docBang, doanCot, timDongRan } from '../js/du-lieu/doc-bang.js';
import { docGoi, dongGoi } from '../js/du-lieu/sao-luu.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { vietSo } from '../js/tinh/lam-tron.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { phaTai3 } from '../js/tinh/pha-3ct.js';
import { trangThai } from '../js/tinh/mo-ta.js';
import { KHOA_NUOC } from '../js/tinh/vung.js';

const LOP = layBo({ bo: 'lop' });
const IUPAC = layBo({ bo: 'iupac' });
const KS = khoaChat('K2SO4');
const LEO = khoaChat('K2SO4.MgSO4.4H2O');
const SEN = khoaChat('K2SO4.MgSO4.6H2O');
const EPS = khoaChat('MgSO4.7H2O');
const HEX = khoaChat('MgSO4.6H2O');
const BO_HAI = [['bộ lớp học', LOP], ['bộ IUPAC', IUPAC]];

const moi = () => structuredClone(THAT3_K2SO4_MGSO4); // bảng 0: 25 °C, bảng 1: 50 °C
const kiem = (he, i, bo) => kiemTraBang(he, he.bang[i], bo);
const diem = (p) => [p.a, p.b];
/** Các nhánh muối: [pha, điểm đầu, điểm cuối]. */
const nhanh = (dn) => dn.nhanh.filter((n) => n.pha !== KHOA_NUOC).map((n) => [n.pha, diem(n.diem[0]), diem(n.diem[n.diem.length - 1])]);
/** Các tam giác ba pha (rắn–rắn–lỏng): [điểm dung dịch, đỉnh pha rắn thứ nhất, đỉnh pha rắn thứ hai]. */
const tamGiac = (dn) => dn.vung.filter((v) => v.loai === 'L2').map((v) => v.daGiac[0].map(diem));
const pt2 = (tp) => [vietSo(tp.A, 2), vietSo(tp.B, 2)];

nhom('Phần 1: bảng 50 °C K2SO4–MgSO4 (người dùng đưa)', () => {
  test('bảng đúng: không lỗi, không cảnh báo, 3 nhánh, 2 tam giác, senit chỉ tham chiếu (% pha ghi tay nên bộ nào cũng vậy)', () => {
    for (const [ten, bo] of BO_HAI) {
      const r = kiem(moi(), 1, bo);
      bang(r.loi, [], ten);
      bang(r.canhBao, [], ten);
      bang(nhanh(r.dangNhiet), [[KS, [14.2, 0], [13, 17.1]], [LEO, [13, 17.1], [4.4, 32.1]], [HEX, [4.4, 32.1], [0, 33.2]]], ten);
      // E₁–K₂SO₄–leonit và E₂–leonit–MgSO₄·6H₂O, đỉnh pha rắn lấy đúng số ở bảng pha rắn
      bang(tamGiac(r.dangNhiet), [[[13, 17.1], [100, 0], [47.5, 32.85]], [[4.4, 32.1], [47.5, 32.85], [0, 52.69]]], ten);
      bang(r.dangNhiet.vung.find((v) => v.loai === 'R').daGiac[0].map(diem), [[100, 0], [47.5, 32.85], [0, 52.69], [0, 100]], ten);
      bang(r.thamChieu.map((x) => [x.khoa, x.a, x.b]), [[SEN, 43.25, 29.9]], ten);
      dung(!r.ran.has(SEN) && r.dangNhiet.vung.every((v) => !v.pha.includes(SEN) && v.daGiac.every((dg) => dg.every((p) => p.a !== 43.25))), ten);
    }
  });
  test('% tính từ công thức khớp số trong tài liệu: bộ IUPAC làm tròn 2 chữ số ra đúng số tài liệu; với số ở bảng 50 °C dung sai ±0,05', () => {
    const he = moi();
    const tp = (ct, bo) => thanhPhanRan(ct, he, bo);
    // Tài liệu phần 4.4 (theo nguyên tử khối chính xác): L (47,52 ; 32,83), S (43,27 ; 29,89), Ep (0 ; 48,83), Hx (0 ; 52,69).
    bang(pt2(tp('K2SO4.MgSO4.4H2O', IUPAC)), ['47,52', '32,83']);
    bang(pt2(tp('K2SO4.MgSO4.6H2O', IUPAC)), ['43,27', '29,89']);
    bang(pt2(tp('MgSO4.7H2O', IUPAC)), ['0,00', '48,83']);
    bang(pt2(tp('MgSO4.6H2O', IUPAC)), ['0,00', '52,69']);
    // Bảng 50 °C ghi leonit (47,5 ; 32,85), senit (43,25 ; 29,90): lệch số tính bằng bộ IUPAC không quá 0,05.
    gan(tp('K2SO4.MgSO4.4H2O', IUPAC).A.so(), 47.5, 0.05);
    gan(tp('K2SO4.MgSO4.4H2O', IUPAC).B.so(), 32.85, 0.05);
    gan(tp('K2SO4.MgSO4.6H2O', IUPAC).A.so(), 43.25, 0.05);
    gan(tp('K2SO4.MgSO4.6H2O', IUPAC).B.so(), 29.9, 0.05);
    // Bộ lớp học: lệch nhẹ so với tài liệu, đúng như mong đợi.
    bang(pt2(tp('K2SO4.MgSO4.4H2O', LOP)), ['47,54', '32,79']);
    bang(pt2(tp('K2SO4.MgSO4.6H2O', LOP)), ['43,28', '29,85']);
    bang(pt2(tp('MgSO4.7H2O', LOP)), ['0,00', '48,78']);
    bang(pt2(tp('MgSO4.6H2O', LOP)), ['0,00', '52,63']);
  });
  test('bảng pha rắn chỉ ghi công thức (không ghi %): vẫn 3 nhánh, 2 tam giác, không cảnh báo, ở cả hai bộ', () => {
    for (const [ten, bo] of BO_HAI) {
      const he = moi();
      for (const r of he.bang[1].ran) [r.a, r.b] = ['', ''];
      const r = kiem(he, 1, bo);
      bang([r.loi, r.canhBao], [[], []], ten);
      bang(nhanh(r.dangNhiet).map((x) => x[0]), [KS, LEO, HEX], ten);
      bang(tamGiac(r.dangNhiet).length, 2, ten);
      dung(!r.ran.get(LEO).ghiDe && r.thamChieu[0].khoa === SEN, ten);
    }
  });
  test('số ghi tay lệch quá 0,5 % so với công thức thì cảnh báo; tổng quá 100 là lỗi (bộ IUPAC)', () => {
    const he = moi();
    he.bang[1].ran[0].a = '46.9'; // leonit: công thức cho 47,52 % K2SO4 (bộ IUPAC), lệch 0,62
    const r = kiem(he, 1, IUPAC);
    dung(r.canhBao.some((c) => /^Bảng pha rắn, dòng 1: Thành phần ghi tay lệch 0,62 % so với thành phần tính từ công thức \(47,52 % K₂SO₄; 32,83 % MgSO₄\)/.test(c)), r.canhBao.join(' | '));
    dung(r.dangNhiet);
    he.bang[1].ran[0].a = '70';
    const r2 = kiem(he, 1, IUPAC);
    dung(r2.loi.some((l) => /Bảng pha rắn, dòng 1: Tổng %K₂SO₄ \+ %MgSO₄ = 102,85, quá 100/.test(l)) && !r2.dangNhiet, r2.loi.join(' | '));
  });
  test('thiếu nguồn chỉ là dòng nhắc, không phải cảnh báo', () => {
    const he = moi();
    he.bang[1].nguon = '';
    const r = kiem(he, 1, LOP);
    bang([r.canhBao, r.nhac], [[], ['Chưa ghi nguồn số liệu']]);
  });
});

nhom('Phần 1: bảng 25 °C của sách (người dùng đưa)', () => {
  test('% pha tính từ công thức: không cảnh báo, 3 nhánh, 2 tam giác K–P–senit và senit–E–epsomit, ở cả hai bộ', () => {
    for (const [ten, bo] of BO_HAI) {
      const r = kiem(moi(), 0, bo);
      bang([r.loi, r.canhBao], [[], []], ten);
      bang(nhanh(r.dangNhiet), [[KS, [10.75, 0], [10.8, 12.6]], [SEN, [10.8, 12.6], [4, 26.3]], [EPS, [4, 26.3], [0, 27]]], ten);
      bang(r.dangNhiet.nhanh.map((n) => n.diem.length), [4, 5, 2], ten);
      bang(r.dangNhiet.vung.filter((v) => v.loai === 'L2').map((v) => [diem(v.e), v.pha]), [[[10.8, 12.6], [KS, SEN]], [[4, 26.3], [SEN, EPS]]], ten);
    }
  });
  test('đỉnh senit, epsomit: bộ IUPAC (43,27 ; 29,89) và 48,83 như tài liệu; bộ lớp học (43,28 ; 29,85) và 48,78', () => {
    const r = kiem(moi(), 0, IUPAC);
    bang(pt2(r.ran.get(SEN).tp), ['43,27', '29,89']);
    bang(vietSo(r.ran.get(EPS).tp.B, 2), '48,83');
    const l = kiem(moi(), 0, LOP);
    bang(pt2(l.ran.get(SEN).tp), ['43,28', '29,85']);
    bang(vietSo(l.ran.get(EPS).tp.B, 2), '48,78');
  });
  test('senit để "chỉ tham chiếu" thì các điểm cân bằng với senit không dùng để vẽ; bật pha giả bền thì dùng lại (bộ IUPAC)', () => {
    const he = moi();
    he.bang[0].ran = [{ pha: 'senit', a: '', b: '', trangThai: 'thamChieu' }];
    const r = kiem(he, 0, IUPAC);
    bang(r.dong.filter((d) => d.boQua).map((d) => d.so), [4, 5, 6, 7, 8]);
    dung(r.dong[4].canhBao.some((c) => /chỉ tham chiếu/.test(c)), r.dong[4].canhBao.join());
    dung(r.dangNhiet.diem.every((d) => !d.pha.includes(SEN)) && r.thamChieu[0].khoa === SEN);
    he.bang[0].giaBen = true;
    const r2 = kiem(he, 0, IUPAC);
    bang([r2.canhBao, r2.thamChieu], [[], []]);
    bang(nhanh(r2.dangNhiet).map((x) => x[0]), [KS, SEN, EPS]);
  });
});

nhom('vùng toàn rắn: chia tam giác và gọi tên chất rắn', () => {
  const chia = (dn) => dn.ranKho.chia.map(([p, q]) => [diem(p), diem(q)]);
  const dinh = (dn) => dn.ranKho.tamGiac.map((t) => t.map((v) => v.khoa));
  const MG = khoaChat('MgSO4');

  test('50 °C: đường đứt leonit–MgSO4 chia thành K2SO4–leonit–MgSO4 và leonit–MgSO4·6H2O–MgSO4 (% ghi tay)', () => {
    const r = kiem(moi(), 1, LOP);
    bang(chia(r.dangNhiet), [[[47.5, 32.85], [0, 100]]]);
    bang(dinh(r.dangNhiet), [[KS, LEO, MG], [LEO, HEX, MG]]);
    bang([r.ran.has(MG), r.ran.get(MG).hinhThuc], [false, true]);
  });
  test('25 °C sách: đường đứt senit–MgSO4, tam giác K2SO4–senit–MgSO4 và senit–epsomit–MgSO4 (bộ IUPAC)', () => {
    const r = kiem(moi(), 0, IUPAC);
    bang(dinh(r.dangNhiet), [[KS, SEN, MG], [SEN, EPS, MG]]);
    gan(r.dangNhiet.ranKho.chia[0][0].a, 43.27, 0.005);
  });
  test('điểm M (64,46 ; 29,54) ở 50 °C, 100 kg: K2SO4 49,96 + leonit 30,50 + MgSO4 19,54 kg, cân bằng khớp (bộ lớp học, dung sai 0,01 kg)', () => {
    const he = moi();
    for (const x of he.bang[1].ran) [x.a, x.b] = ['', ''];
    const r = kiem(he, 1, LOP);
    const M = { A: PhanSo.tao('64.46'), B: PhanSo.tao('29.54'), W: PhanSo.tao('6') };
    const [th] = phaTai3(r.dangNhiet, r.ran, M);
    bang([th.loai, th.pha.map((p) => p.khoa)], ['ran', [KS, LEO, MG]]);
    // Leonit giữ hết nước: 6 / 19,67 % = 30,50 kg; phần muối còn lại là hai muối khan.
    const leonit = 100 * 6 / r.ran.get(LEO).tp.W.so();
    gan(leonit, 30.5, 0.01);
    gan(64.46 - leonit * r.ran.get(LEO).tp.A.so() / 100, 49.96, 0.01);
    gan(29.54 - leonit * r.ran.get(LEO).tp.B.so() / 100, 19.54, 0.01);
    const t = trangThai({ ...r, dn: r.dangNhiet, nhietDo: '50' }, { a: 64.46, b: 29.54 }, 0.005);
    dung(t.tieuDe === 'Vùng toàn rắn (K₂SO₄ + K₂SO₄·MgSO₄·4H₂O + MgSO₄)' && /hình thức/.test(t.yNghia), `${t.tieuDe} | ${t.yNghia}`);
  });
});

nhom('Phần 1: chuyển dữ liệu cũ', () => {
  test('gõ thành phần pha rắn chung bảng điểm dung dịch (cả bảng mới lẫn bảng cũ): app nhận 3 dòng đó là pha rắn, vẽ đúng, không sửa dữ liệu (bộ lớp học)', () => {
    for (const taoBangMoi of [false, true]) {
      const cu = structuredClone(CU3_K2SO4_MGSO4_50);
      if (taoBangMoi) cu.bang[0].ran = [];
      const truoc = structuredClone(cu);
      const r = kiem(cu, 0, LOP);
      bang([r.loi, r.canhBao], [[], []]);
      bang(r.tuRan.map((x) => x.i), [4, 5, 6]);
      bang(r.dong.map((d) => d.laRan), [false, false, false, false, true, true, true]);
      bang(nhanh(r.dangNhiet), [[KS, [14.2, 0], [13, 17.1]], [LEO, [13, 17.1], [4.4, 32.1]], [HEX, [4.4, 32.1], [0, 33.2]]]);
      bang(r.thamChieu.map((x) => [x.khoa, x.a, x.b]), [[SEN, 43.25, 29.9]]);
      bang(cu, truoc);
    }
  });
  test('pha đã ghi ở bảng pha rắn thì dòng trùng ở bảng dung dịch chỉ bị bỏ, giữ số người dùng ghi ở bảng pha rắn (bộ lớp học)', () => {
    const cu = structuredClone(CU3_K2SO4_MGSO4_50);
    cu.bang[0].ran = [{ pha: 'senit', a: '43.3', b: '29.8', trangThai: 'ben' }];
    tachDong(cu, cu.bang[0], chuyenHe(structuredClone(CU3_K2SO4_MGSO4_50), LOP).hoi[0].dong, LOP);
    bang(cu.bang[0].dong.length, 4);
    bang(cu.bang[0].ran.map((x) => [x.pha, x.a]), [['senit', '43.3'], ['leonit', '47.5'], ['MgSO4.6H2O', '0']]);
  });
  test('nhận đúng 3 dòng pha rắn, đề nghị bền / chỉ tham chiếu / bền; chuyển xong giống bảng đúng (bộ lớp học, khớp công thức trong 0,5 %)', () => {
    const cu = structuredClone(CU3_K2SO4_MGSO4_50);
    const { doi, hoi } = chuyenHe(cu, LOP);
    dung(!doi && hoi.length === 1);
    const d = hoi[0].dong;
    bang(d.map((x) => [x.i, x.khoa, x.chac, x.trangThai]), [[4, LEO, true, 'ben'], [5, SEN, true, 'thamChieu'], [6, HEX, true, 'ben']]);
    dung(laBangCu(cu, cu.bang[0]), 'chưa trả lời thì chưa chuyển');
    tachDong(cu, cu.bang[0], d, LOP);
    dung(!laBangCu(cu, cu.bang[0]));
    bang([cu.bang[0].dong, cu.bang[0].ran], [THAT3_K2SO4_MGSO4.bang[1].dong, THAT3_K2SO4_MGSO4.bang[1].ran]);
    const r = kiem(cu, 0, LOP);
    bang([r.loi, r.canhBao], [[], []]);
    bang(nhanh(r.dangNhiet).map((x) => x[0]), [KS, LEO, HEX]);
  });
  test('dòng chỉ gần công thức (lệch 0,5–3 %) hoặc trùng pha khác thì hỏi, không đánh dấu sẵn (bộ lớp học)', () => {
    const cu = structuredClone(CU3_K2SO4_MGSO4_50);
    cu.bang[0].dong[4].a = '46.5'; // leonit: công thức cho 47,54 % (bộ lớp học), lệch hơn 1 %
    cu.bang[0].dong[6].pha = 'epsomit'; // số là của MgSO4·6H2O nhưng cột pha rắn ghi epsomit
    const d = chuyenHe(cu, LOP).hoi[0].dong;
    bang(d.map((x) => [x.i, x.khoa, x.chac]), [[4, LEO, false], [5, SEN, true], [6, HEX, false]]);
    dung(/gần thành phần/.test(d[0].lyDo) && /cột pha rắn ghi “epsomit”/.test(d[2].lyDo), d.map((x) => x.lyDo).join(' | '));
  });
  test('dữ liệu cũ không có dòng đáng ngờ: chỉ thêm bảng pha rắn rỗng, số liệu giữ nguyên; hệ 2 cấu tử không đổi (bộ lớp học)', () => {
    for (const goc of [THAT3_NACL_NA2SO4, GIA_DON_GIAN, GIA_MUOI_KEP]) {
      const he = structuredClone(goc);
      const { doi, hoi } = chuyenHe(he, LOP);
      dung(doi, goc.id);
      bang(hoi.map((x) => x.dong.map((d) => d.lyDo)), [], goc.id);
      bang(he.bang.map((b) => [b.dong, b.ran]), goc.bang.map((b) => [b.dong, []]), goc.id);
    }
    const hai = structuredClone(THAT2_KNO3);
    bang(chuyenHe(hai, LOP), { doi: false, hoi: [] });
    bang(hai, THAT2_KNO3);
  });
  test('file bản 3 giữ bảng pha rắn và công tắc giả bền; file bản 2 thì bảng 3 cấu tử là bảng cũ, được hỏi lại', () => {
    const he = moi();
    he.bang[1].giaBen = true;
    const chu = JSON.stringify(dongGoi({ he: [he] }));
    bang(JSON.parse(chu).phienBan, 3);
    const doc = docGoi(chu).he[0];
    bang([doc.bang[0].ran, doc.bang[1].ran, doc.bang[1].giaBen, doc.bang[0].giaBen], [[], he.bang[1].ran, true, undefined]);
    const cu = docGoi(JSON.stringify({ ...dongGoi({ he: [CU3_K2SO4_MGSO4_50] }), phienBan: 2 })).he[0];
    dung(laBangCu(cu, cu.bang[0]));
    bang(chuyenHe(cu, LOP).hoi[0].dong.map((x) => x.i), [4, 5, 6]);
  });
});

nhom('Phần 1: dán bảng có dòng pha rắn', () => {
  test('dòng "Thành phần …" và dòng chỉ ghi công thức hydrat/muối kép: nhận là pha rắn; điểm dung dịch không bị nhận nhầm (bộ lớp học, khớp trong 1 %)', () => {
    const chu = [
      'Điểm\t% K2SO4\t% MgSO4\tPha rắn', 'C\t14,2\t0\tK2SO4', 'E1\t13,0\t17,1\tK2SO4 + leonit', 'E2\t4,4\t32,1\tleonit + MgSO4.6H2O',
      'D\t0\t33,2\tMgSO4.6H2O', 'Thành phần leonit\t47,5\t32,85\t', 'K2SO4.MgSO4.6H2O\t43,25\t29,90\t', 'Thành phần pha rắn\t0\t52,69\tMgSO4.6H2O',
    ].join('\n');
    const t = docBang(chu);
    const vai = doanCot(t, 'K2SO4', 'MgSO4');
    bang(vai, ['bo', 'a', 'b', 'pha']);
    const ran = timDongRan(t, vai, { he: { soCauTu: 3, muoiA: 'K2SO4', muoiB: 'MgSO4', phaRan: {} }, bo: LOP });
    bang([...ran].map(([i, x]) => [i, x.pha]), [[4, 'leonit'], [5, 'K2SO4.MgSO4.6H2O'], [6, 'MgSO4.6H2O']]);
    dung(/thành phần/.test(ran.get(4).lyDo) && /khớp thành phần/.test(ran.get(5).lyDo), [...ran.values()].map((x) => x.lyDo).join(' | '));
  });
});
