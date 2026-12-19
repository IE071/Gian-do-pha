// Test danh mục dạng bài (tên chung, ghép ba ô, lý do không làm được) và phần kiểm tra chéo bằng đặt ẩn.
import { nhom, test, bang, dung } from './bo-chay.js';
import { DANH_MUC, O, danhMuc, doiBo, dsDang, ghep, luaChonO, lyDoKhong, oCua, tenDiem, timDang } from '../js/tinh/dang-bai.js';
import { giaiHe, kiemCheo } from '../js/tinh/kiem-cheo.js';
import { taoSo } from '../js/tinh/bai-chung.js';
import { PhanSo } from '../js/tinh/phan-so.js';

const P = PhanSo.tao;

nhom('danh mục dạng bài', () => {
  test('một danh sách 25 dạng, đánh số liền, cùng tên ở hai loại hệ', () => {
    bang(DANH_MUC.map((x) => x.so), Array.from({ length: 25 }, (_, i) => i + 1));
    bang(new Set(DANH_MUC.map((x) => x.id)).size, 25);
    const hai = danhMuc(true);
    const ba = danhMuc(false);
    bang(hai.filter((x) => x.so !== 19).map((x) => x.ten), ba.filter((x) => x.so !== 19).map((x) => x.ten));
  });
  test('các dạng phần 1 và phần 2 làm được', () => {
    bang(dsDang(true).map((x) => x.so), [1, 2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]);
    bang(dsDang(false).map((x) => x.so), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 19, 20, 21, 22, 23, 25]);
  });
  test('ô nhập của mọi dạng làm được đều có trong bộ ô chung, ô chọn có danh sách', () => {
    for (const laHai of [true, false]) {
      for (const d of dsDang(laHai)) {
        const cach = d.chon?.cach || [[undefined]];
        for (const [v] of cach) {
          const ds = oCua(d, { cach: v });
          dung(ds.every((k) => O[k]), `dạng ${d.so}: ${ds.filter((k) => !O[k]).join(', ')}`);
          for (const k of ds.filter((x) => ['ran', 'chon'].includes(O[x].loai))) {
            const nguon = typeof d.chon === 'function' ? (k === 'ran' ? d.chon : null) : d.chon?.[k];
            dung(!!nguon, `dạng ${d.so} thiếu danh sách cho ô ${k}`);
          }
        }
      }
    }
  });
  test('tên điểm gõ tự do: số cuối thành chỉ số dưới, bỏ ký tự lạ', () => {
    bang(tenDiem('A4'), 'A₄');
    bang(tenDiem('4'), 'M₄');
    bang(tenDiem(" A'2 {x}"), 'A′2x');
    bang(tenDiem('', 'P'), 'P');
    bang(tenDiem('B₂'), 'B₂');
    bang(luaChonO({ chon: { muoi: [['A', 'NaCl']] } }, 'muoi', {}), [['A', 'NaCl']]);
  });
  test('dạng chỉ có ở một loại hệ: nói rõ và nêu lý do', () => {
    const ly4 = lyDoKhong(true, timDang(true, 'bay-hoi-muoi-hai'));
    dung(ly4[0].includes('chỉ có ở hệ 3 cấu tử') && ly4.length === 2, ly4.join('\n'));
    const ly16 = lyDoKhong(false, timDang(false, 'lam-lanh-eutecti'));
    dung(ly16[0].includes('chỉ có ở hệ 2 cấu tử'), ly16.join('\n'));
    dung(lyDoKhong(true, timDang(true, 'so-sanh'))[0].includes('sẽ làm ở phần 3'), 'dạng 24');
    dung(lyDoKhong(false, timDang(false, 'so-sanh'))[0].includes('sẽ làm ở phần 3'), 'dạng 24');
  });
  test('mã dạng của bản trước vẫn mở được', () => {
    bang(timDang(true, 'bay-hoi-den').id, 'bay-hoi-phan-tram');
    bang(timDang(false, 'muoi-kep-3').id, 'diem-chuyen');
    bang(timDang(false, 'bay-hoi-3').id, 'bay-hoi-can');
  });
});

nhom('ghép ba ô thao tác, điều kiện dừng, cần tìm', () => {
  test('tổ hợp đúng ra dạng tương ứng', () => {
    bang(ghep(true, 'bay-hoi', 'bao-hoa', 'nuoc').muc.id, 'bay-hoi-bao-hoa');
    bang(ghep(false, 'them-nuoc', 'tan-mot', 'muoi').muc.id, 'them-nuoc-giu-mot');
    bang(ghep(false, 'them-nuoc', 'chuyen', 'pha').muc.id, 'diem-chuyen');
  });
  test('tổ hợp chỉ có ở loại hệ kia: chỉ ra', () => {
    const g = ghep(true, 'bay-hoi', 'muoi-hai', 'nuoc');
    bang(g.muc.so, 4);
    dung(g.ly[0].includes('chỉ có ở hệ 3 cấu tử'), g.ly.join('\n'));
  });
  test('tổ hợp vô lý: giải thích vì sao', () => {
    dung(/Bay hơi chỉ làm hệ đặc thêm/.test(ghep(false, 'bay-hoi', 'tan-het', 'nuoc').ly[0]), 'bay hơi tan hết');
    dung(/không thêm bớt nước/.test(ghep(true, 'doi-nhiet', 'nhiet-do', 'nuoc').ly[0]), 'đổi nhiệt độ tìm nước');
    dung(/% của cả hệ không đổi/.test(ghep(true, 'doi-nhiet', 'phan-tram', 'pha').ly[0]), 'đổi nhiệt độ tới %');
    bang(ghep(true, 'bay-hoi', 'tan-het', 'nuoc').muc, null);
  });
  test('đổi thao tác thì hai ô sau tự chọn theo dạng làm được', () => {
    bang(doiBo(true, { tac: 'doc', dung: 'khong', tim: 'pha' }, 'tac', 'bay-hoi'), { tac: 'bay-hoi', dung: 'bao-hoa', tim: 'nuoc' });
    bang(doiBo(false, { tac: 'bay-hoi', dung: 'bao-hoa', tim: 'nuoc' }, 'dung', 'nhieu-nhat'), { tac: 'bay-hoi', dung: 'nhieu-nhat', tim: 'nuoc' });
    bang(doiBo(true, { tac: 'doi-nhiet', dung: 'nhiet-do', tim: 'pha' }, 'dung', 'luong-ran').tim, 'nhiet');
  });
});

nhom('kiểm tra chéo bằng đặt ẩn', () => {
  test('giải hệ phương trình bậc nhất bằng phân số, không sai số', () => {
    const pt = [
      { he: new Map([['x', P(1)], ['y', P(1)]]), vp: P(100), ten: 'tổng' },
      { he: new Map([['x', P(1).chia(5)], ['y', P(1)]]), vp: P(20), ten: 'muối' },
      { he: new Map([['x', P(4).chia(5)]]), vp: P(80), ten: 'nước (thừa)' },
    ];
    const kq = giaiHe(pt, ['x', 'y']);
    bang(kq.nghiem.get('x').toString(), '100');
    bang(kq.nghiem.get('y').toString(), '0');
    bang(kq.thua.length, 0);
    bang(giaiHe([pt[0]], ['x', 'y']).thieu, ['y']);
  });
  test('đòn bẩy đúng thì khớp, sai thì báo lệch', () => {
    const c = { so: taoSo(2, 'hien'), dv: 'g', chatDB: [{ k: 'A', ten: 'KNO₃' }, { k: 'W', ten: 'H₂O' }] };
    const tp = (a) => ({ A: P(a), W: P(100 - a) });
    const khoi = (L) => ({ an: [{ ky: 'L', ten: 'dung dịch', donBay: P(L) }, { ky: 'S', ten: 'tinh thể', donBay: P(100 - L) }],
      dong: [{ m: P(100), tp: tp(50), vao: true }, { ky: 'L', tp: tp(20) }, { ky: 'S', tp: tp(100) }] });
    const dung1 = kiemCheo(c, khoi(62.5));
    dung(dung1.khop, dung1.ket);
    dung(dung1.buoc[0].dong.some((x) => x.startsWith('Cân bằng KNO₃: 100 × 50 % = L × 20 % + S')), dung1.buoc[0].dong.join('\n'));
    const sai = kiemCheo(c, khoi(60));
    dung(!sai.khop && /lệch nhau/.test(sai.ket), sai.ket);
  });
});
