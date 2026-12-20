import { nhom, test, bang, dung } from './bo-chay.js';
import { GIA2_BEN, GIA2_HYDRAT, GIA2_KHAN, GIA_DON_GIAN } from './du-lieu-gia.js';
import { doanCot, doanDonVi, docBang, laNamNgang, sangDong, xoayBang } from '../js/du-lieu/doc-bang.js';
import { kiemTraBang2, kiemTraHe2 } from '../js/du-lieu/kiem-tra-2ct.js';
import { phanTichHe } from '../js/du-lieu/kiem-tra-bang.js';
import { capNhatPhaRan, cauTu, khoangNhietDo, taoHe, tenHe } from '../js/du-lieu/he.js';
import { docGoi, dongGoi } from '../js/du-lieu/sao-luu.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';

const BO = layBo();
const dan = (chu, muoi = 'KNO3', tc) => {
  let t = docBang(chu);
  const ngang = laNamNgang(t);
  if (ngang) t = xoayBang(t);
  const vai = doanCot(t, muoi, '');
  const kq = sangDong(t, vai, tc);
  return { ngang, vai, canhBao: kq.canhBao, dong: kq.dong.map((d) => [d.nhietDo, d.a, d.pha]) };
};
const sua = (he, doi) => {
  const h = structuredClone(he);
  doi(h.bang[0].dong, h);
  return kiemTraBang2(h, h.bang[0], BO);
};
const coLoi = (kq, mau) => dung(kq.loi.some((l) => mau.test(l)) && kq.gd === null, `mong ${mau}, được: ${kq.loi.join(' | ') || 'không có lỗi'}`);
const coCanhBao = (kq, mau) => dung(kq.canhBao.some((l) => mau.test(l)) && kq.gd, `mong ${mau}, được: ${[...kq.loi, ...kq.canhBao].join(' | ') || 'không có gì'}`);

// Các bảng dán dưới đây là số giả.
nhom('2 cấu tử: dán bảng', () => {
  test('bảng dọc có tiêu đề, cột độ tan ghi theo 100 g nước', () => {
    const r = dan('t, °C\tĐộ tan, g/100 g H2O\tPha rắn\n0\t13,5\tKNO3\n10\t21\tKNO3');
    bang([r.ngang, r.vai], [false, ['nhietDo', 'a', 'pha']]);
    bang(r.dong, [['0', '13.5', 'KNO3'], ['10', '21', 'KNO3']]);
  });
  test('bảng nằm ngang có tên dòng, từ Excel và từ PDF', () => {
    for (const chu of ['t, °C\t0\t10\t20\nKNO3\t13,5\t21\t32', 't, °C 0 10 20\nĐộ tan KNO3 13,5 21 32']) {
      const r = dan(chu);
      bang([r.ngang, r.vai], [true, ['nhietDo', 'a']], chu);
      bang(r.dong, [['0', '13.5', ''], ['10', '21', ''], ['20', '32', '']], chu);
    }
  });
  test('bảng nằm ngang chỉ có số, hoặc có thêm dòng pha rắn và muối khác', () => {
    bang(dan('0 10 20 30\n13,5 21 32 45').dong[2], ['20', '32', '']);
    const r = dan('t, °C\t0\t10\t20\nNaCl\t35\t36\t37\nKNO3\t13,5\t21\t32\nPha rắn\tKNO3\tKNO3\tKNO3');
    bang(r.vai, ['nhietDo', 'bo', 'a', 'pha']);
    bang(r.dong[1], ['10', '21', 'KNO3']);
  });
  test('nhiệt độ ghi kèm °C ở hàng đầu hoặc cột đầu, có dòng tên bảng ở trên', () => {
    const ngang = dan('Bảng 3. Độ tan của KNO3\nMuối 0 °C 10 °C 20 °C\nKNO3 13,5 21 32');
    bang([ngang.ngang, ngang.vai, ngang.dong[2]], [true, ['nhietDo', 'a'], ['20', '32', '']]);
    const doc = dan('0 °C 13,5 KNO3\n10 °C 21 KNO3');
    bang([doc.ngang, doc.vai, doc.dong[1]], [false, ['nhietDo', 'a', 'pha'], ['10', '21', 'KNO3']]);
  });
  test('bảng dọc có cột pha rắn đứng trước không bị hiểu là bảng ngang', () => {
    const r = dan('nước đá\t-5\t6\nKNO3\t10\t20\nKNO3\t50\t60');
    bang([r.ngang, r.vai], [false, ['pha', 'nhietDo', 'a']]);
  });
  test('chỉ có hai cột số; có cột nước thì kiểm tra tổng', () => {
    bang(dan('0 13,5\n10 21').vai, ['nhietDo', 'a']);
    bang(dan('0;13,5\n10;21').dong[0], ['0', '13.5', '']);
    const r = dan('0 10 90 KNO3\n10 20 70 KNO3\n20 30 70 KNO3');
    bang(r.vai, ['nhietDo', 'a', 'nuoc', 'pha']);
    dung(/Dòng 2: hai cột.*90,00/.test(r.canhBao[0]), r.canhBao.join());
  });
  test('không có cột pha rắn thì điền chất người dùng chọn cho mọi dòng', () => {
    bang(dan('0 13,5\n10 21', 'KNO3', { phaChung: 'KNO3' }).dong, [['0', '13.5', 'KNO3'], ['10', '21', 'KNO3']]);
  });
  test('nhận ra đơn vị ghi trong bảng', () => {
    bang(['g/100 g H2O', 'g KNO3 / 100g nước', '% KNO3', 'g/100 g dung dịch', 'mol/1000 mol H2O', 'độ tan'].map(doanDonVi), ['g100', 'g100', 'pt', 'pt', 'mol1000', null]);
  });
});

nhom('2 cấu tử: báo lỗi số liệu', () => {
  test('số liệu đúng thì không lỗi, không cảnh báo', () => {
    for (const he of [GIA2_KHAN, GIA2_HYDRAT, GIA2_BEN]) {
      const kq = kiemTraHe2(he, BO);
      bang([kq.loi, kq.canhBao, [...kq.theoBang.values()].flatMap((b) => b.loi), !!kq.gd], [[], [], [], true], he.ten);
    }
  });
  test('từng dòng: thiếu nhiệt độ, quá 100, âm, chữ, thiếu pha rắn, pha lạ', () => {
    coLoi(sua(GIA2_KHAN, (d) => { d[3].t = ''; }), /Dòng 4: Chưa nhập nhiệt độ/);
    coLoi(sua(GIA2_KHAN, (d) => { d[3].a = '120'; }), /Dòng 4:.*120, quá 100/);
    coLoi(sua(GIA2_KHAN, (d) => { d[3].a = '-2'; }), /không thể âm/);
    coLoi(sua(GIA2_KHAN, (d) => { d[3].t = '1o'; }), /Nhiệt độ: "1o" không phải là số/);
    coLoi(sua(GIA2_KHAN, (d) => { d[3].pha = ''; }), /Chưa ghi pha rắn/);
    coLoi(sua(GIA2_KHAN, (d) => { d[3].pha = 'NaCl'; }), /không tạo được từ KNO₃ và nước/);
    coLoi(sua(GIA2_KHAN, (d) => { d[0].pha = 'KNO3'; }), /Nước nguyên chất không có KNO₃/);
  });
  test('nước đá trên 0 °C, nước nguyên chất đông đặc khác 0 °C', () => {
    coLoi(sua(GIA2_KHAN, (d) => { d[1].t = '5'; }), /Trên 0 °C không có nước đá/);
    coLoi(sua(GIA2_KHAN, (d) => { d[0].t = '-3'; }), /đông đặc ở 0 °C/);
  });
  test('hai dòng cùng nhiệt độ mà khác số', () => {
    coLoi(sua(GIA2_KHAN, (d) => { d.push({ t: '50', a: '41', pha: 'KNO3' }); }), /Dòng 5 và dòng 7 cùng là dung dịch bão hòa KNO₃ ở 50 °C/);
    coLoi(sua(GIA2_KHAN, (d) => { d.push({ t: '-12', a: '9', pha: 'KNO3 + nước đá' }); }), /chỉ có một điểm như vậy/);
  });
  test('bảng tách điểm chuyển pha làm hai dòng thì tự gộp', () => {
    const kq = sua(GIA2_HYDRAT, (d) => { d.splice(4, 1, { t: '30', a: '35', pha: 'Na2SO4·10H2O' }, { t: '30,0', a: '35', pha: 'Na2SO4' }); });
    bang([kq.loi, kq.gd.baPha.length], [[], 2]);
  });
  test('số liệu của pha kém bền hoặc ghi nhầm pha thì báo mâu thuẫn', () => {
    coLoi(sua(GIA2_HYDRAT, (d) => { d.push({ t: '40', a: '40', pha: 'Na2SO4·10H2O' }); }), /Dòng 6 bảng 1: ở 40 °C ghi Na₂SO₄·10H₂O.*đã đổi chỗ cho Na₂SO₄/);
    coLoi(sua(GIA2_HYDRAT, (d) => { d.push({ t: '20', a: '36', pha: 'Na2SO4' }); }), /ở 20 °C ghi Na₂SO₄.*đã đổi chỗ/);
    coLoi(sua(GIA2_KHAN, (d) => { d.push({ t: '-15', a: '8', pha: 'KNO3' }); }), /chỉ còn nước đá và KNO₃/);
  });
  test('thiếu điểm eutecti, thiếu đường nước đá, thiếu 0 °C: cảnh báo nhưng vẫn vẽ', () => {
    coCanhBao(sua(GIA2_KHAN, (d) => { d[2].pha = 'KNO3'; }), /Thiếu điểm eutecti giữa nước đá và KNO₃/);
    coCanhBao(sua(GIA2_HYDRAT, (d) => { d.pop(); }), /Thiếu điểm chuyển pha giữa Na₂SO₄·10H₂O và Na₂SO₄/);
    coCanhBao(sua(GIA2_KHAN, (d) => { d.splice(0, 2); d[0].pha = 'KNO3'; }), /chưa có đường nước đá/);
    coCanhBao(sua(GIA2_KHAN, (d) => { d.shift(); }), /Thiếu dòng nước nguyên chất/);
    coCanhBao(sua(GIA2_BEN, (d) => { d[3].a = '50'; }), /Thiếu điểm nóng chảy của CaCl₂·6H₂O, là dòng có đúng 50,68 % CaCl₂/);
    // Thiếu nguồn không phải số liệu sai: chỉ nhắc, không tính là cảnh báo.
    const r = sua(GIA2_KHAN, (d, h) => { h.bang[0].nguon = ''; });
    dung(r.gd && r.nhac.some((l) => /Chưa ghi nguồn/.test(l)) && !r.canhBao.some((l) => /nguồn/.test(l)), [...r.canhBao, ...r.nhac].join(' | '));
  });
  test('số vọt ra ngoài hai dòng bên cạnh', () => {
    coCanhBao(sua(GIA2_KHAN, (d) => { d[4].a = '15'; }), /Dòng 5: độ tan vọt hẳn/);
  });
  test('lỗi ở bảng khác của hệ cũng chặn vẽ và được báo', () => {
    coLoi(sua(GIA2_HYDRAT, (d, h) => { h.bang[1].dong[0].a = 'x'; }), /Bảng 2 còn 1 lỗi/);
  });
  test('hệ gõ sai công thức hoặc chưa có dòng nào', () => {
    dung(/^Muối: /.test(phanTichHe(taoHe('kno3'), BO).loi[0]));
    dung(/muối khan/.test(phanTichHe(taoHe('Na2SO4·10H2O'), BO).loi[0]));
    coLoi(sua(GIA2_KHAN, (d) => { d.length = 0; }), /chưa có dòng số liệu nào/);
  });
});

nhom('2 cấu tử: hệ và sao lưu', () => {
  test('tên hệ, cấu tử, khoảng nhiệt độ, danh mục pha rắn', () => {
    const h = capNhatPhaRan({ ...structuredClone(GIA2_HYDRAT), ten: '' });
    bang([tenHe(h), cauTu(h)], ['Na₂SO₄ – H₂O', ['Na2SO4', 'H2O']]);
    bang(khoangNhietDo(h.bang), 'từ −4 °C đến 100 °C');
    bang(Object.values(h.phaRan).map((p) => p.congThuc), ['Na2SO4', 'Na2SO4·10H2O']);
  });
  test('xuất rồi nhập lại giữ nguyên nhiệt độ từng dòng, kể cả khi file có cả hệ 3 cấu tử', () => {
    const goi = docGoi(JSON.stringify(dongGoi({ he: [GIA2_HYDRAT, GIA_DON_GIAN], caiDat: { soChuSo: 3, lamTron: 'buoc' } })));
    bang(goi.he.map((h) => [h.soCauTu, h.bang]), [[2, GIA2_HYDRAT.bang], [3, GIA_DON_GIAN.bang]]);
    bang([goi.caiDat.soChuSo, goi.caiDat.lamTron], [3, 'buoc']);
  });
  test('file sao lưu bản cũ (trước khi có hệ 2 cấu tử) vẫn đọc được', () => {
    const cu = { ...dongGoi({ he: [GIA_DON_GIAN], caiDat: { soChuSo: 1 } }), phienBan: 1 };
    const goi = docGoi(JSON.stringify(cu));
    bang([goi.he[0].bang, goi.caiDat.lamTron], [GIA_DON_GIAN.bang, 'hien']);
  });
});
