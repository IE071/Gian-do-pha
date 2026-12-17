import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { GIA_DON_GIAN, GIA_MUOI_KEP } from './du-lieu-gia.js';
import { chuanGianDo, dungLop, tamGiacCua } from '../js/du-lieu/gian-do.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { KhungNhin } from '../js/ve/khung-nhin.js';
import { ngatNhan, doChu } from '../js/ve/nhan.js';
import { timDoiTuong, taoDoi } from '../js/ve/canh.js';
import { veGianDo } from '../js/ve/ve-gian-do.js';

const CO = [[375, 375], [820, 640], [1000, 960]];
const KIEU = [{ kieu: 'deu' }, { kieu: 'can', tiLe: 0.7 }, { kieu: 'vuong', gocVuong: 'trai' }, { kieu: 'vuong', gocVuong: 'phai' }];

function dungCanh(he, tamGiac, [rong, cao], bangId) {
  const g = chuanGianDo({ tamGiac, bangId });
  const tg = tamGiacCua(g);
  const { lop, chat } = dungLop(he, g, layBo());
  const kn = new KhungNhin();
  kn.dat(rong, cao, tg);
  return { tg, kn, lop, chat, khung: { x0: 4, y0: 4, x1: rong - 4, y1: cao - 4 } };
}
const chong = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

nhom('khung nhìn', () => {
  const { kn } = dungCanh(GIA_DON_GIAN, { kieu: 'deu' }, [820, 640]);
  test('đổi qua lại điểm ảnh và tọa độ giản đồ', () => {
    const p = kn.ve(kn.toi({ x: 31, y: 17 }));
    gan(p.x, 31);
    gan(p.y, 17);
  });
  test('phóng thì điểm dưới con trỏ đứng yên, vừa khung thì về như cũ', () => {
    const q = { x: 300, y: 350 };
    const truoc = kn.ve(q);
    kn.phongTai(q, 3);
    gan(kn.ve(q).x, truoc.x);
    gan(kn.ve(q).y, truoc.y);
    kn.vua();
    bang([kn.phong, kn.tam], [1, null]);
  });
  test('kéo xa mấy cũng không mất hình', () => {
    kn.keo(99999, 99999);
    dung(kn.tam.x >= -5 && kn.tam.y <= kn.caoTg + 5);
    kn.vua();
  });
});

nhom('nhãn', () => {
  for (const [ten, he, bangId] of [['hai muối khan, chồng 2 nhiệt độ', GIA_DON_GIAN, ['gia-1-t10', 'gia-1-t90']], ['có muối kép', GIA_MUOI_KEP]]) {
    test(`${ten}: không nhãn nào đè nhau hay lọt ra ngoài, ở mọi kiểu tam giác và cỡ màn hình`, () => {
      for (const k of KIEU) {
        for (const co of CO) {
          const c = dungCanh(he, k, co, bangId);
          const ds = [...veGianDo(c, { M: { a: 30, b: 30 } }).nhan.values()];
          const noi = `${k.kieu} ${co}`;
          for (let i = 0; i < ds.length; i++) {
            const h = ds[i].hop;
            dung(h.x0 >= c.khung.x0 && h.x1 <= c.khung.x1 && h.y0 >= c.khung.y0 && h.y1 <= c.khung.y1, `${noi}: ${ds[i].khoa} ra ngoài`);
            for (let j = i + 1; j < ds.length; j++) dung(!chong(h, ds[j].hop), `${noi}: ${ds[i].khoa} đè ${ds[j].khoa}`);
          }
          for (const x of ['dinh-A', 'dinh-B', 'dinh-W', 'M']) dung(ds.some((n) => n.khoa === x), `${noi}: mất nhãn ${x}`);
        }
      }
    });
  }
  test('nhãn đã kéo thì nằm đúng chỗ, các nhãn khác tránh ra', () => {
    const c = dungCanh(GIA_DON_GIAN, { kieu: 'deu' }, CO[1]);
    const cu = veGianDo(c, {}).nhan.get('vung-L');
    const nhanKeo = { 'E0-3': { dx: 12, dy: -9 } };
    const { nhan } = veGianDo(c, { nhanKeo });
    const e = nhan.get('E0-3');
    gan(e.x - e.neo.x, 12 * c.kn.k0, 1e-6);
    gan(e.y - e.neo.y, -9 * c.kn.k0, 1e-6);
    dung(cu && [...nhan.values()].every((n) => n === e || !chong(n.hop, e.hop)));
  });
  test('nhãn dài ngắt ở dấu cộng', () => {
    bang(ngatNhan('L + NaCl', 14, 200), ['L + NaCl']);
    const d = ngatNhan('L + KCl·MgCl₂·6H₂O + MgCl₂·6H₂O', 12, 130);
    bang(d, ['L + KCl·MgCl₂·6H₂O +', 'MgCl₂·6H₂O']);
    dung(d.every((x) => doChu(x, 12) < 160));
  });
});

nhom('chạm', () => {
  const c = dungCanh(GIA_DON_GIAN, { kieu: 'deu' }, CO[1]);
  const doi = taoDoi(c.tg, c.kn);
  const tai = (a, b, lech = 0, camUng = false) => {
    const q = doi({ a, b });
    return timDoiTuong({ x: q.x + lech, y: q.y }, { ...c, camUng });
  };
  test('điểm, đường, vùng, đỉnh', () => {
    bang([tai(20, 20).loai, tai(20, 20).vat.so], ['diem', 3]);
    bang(tai(27.5, 5, 3).loai, 'nhanh');
    bang(tai(40, 40).loai, 'vung');
    bang(tai(0, 0).loai, 'nuoc');
    bang(tai(100, 0).loai, 'ran');
    bang(tai(60, 40).loai, 'canh');
    bang(tai(-20, 10), null);
  });
  test('chạm đường thì lấy thành phần ngay trên đường', () => {
    const { tp } = tai(27.5, 5, 4);
    // Đường từ (30; 0) đến (25; 10): b = 2(30 − a)
    gan(tp.B, 2 * (30 - tp.A), 1e-6);
  });
  test('ngón tay được dung sai rộng hơn chuột', () => {
    bang(tai(20, 20, 18).loai === 'diem', false);
    bang(tai(20, 20, 18, true).loai, 'diem');
  });
});
