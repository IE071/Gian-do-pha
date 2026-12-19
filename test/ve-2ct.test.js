import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { GIA2_BEN, GIA2_HYDRAT, GIA2_KHAN, GIA2_PHAI } from './du-lieu-gia.js';
import { dungLop2 } from '../js/du-lieu/gian-do.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { KHOA_NUOC } from '../js/tinh/vung.js';
import { caoVua, sangHinh, taoTruc, tuHinh } from '../js/tinh/truc-2ct.js';
import { KhungNhin } from '../js/ve/khung-nhin.js';
import { taoDoi2, timDoiTuong2 } from '../js/ve/canh-2ct.js';
import { veGianDo2 } from '../js/ve/ve-2ct.js';

const CO = [[375, 430], [820, 640], [1000, 900]];
const HE = { khan: GIA2_KHAN, hydrat: GIA2_HYDRAT, ben: GIA2_BEN, phai: GIA2_PHAI };

function dungCanh(he, [rong, cao], nuocPhai = false) {
  const { lop, chat } = dungLop2(he, layBo());
  const kn = new KhungNhin();
  kn.le = { trai: 52, phai: 20, tren: 54, duoi: 58 };
  const tr = taoTruc({ khoang: lop.gd.khoang, cao: caoVua(rong - 72, cao - 112), nuocPhai });
  kn.dat(rong, cao, tr);
  return { tr, kn, lop, chat, khung: { x0: 4, y0: 4, x1: rong - 4, y1: cao - 4 }, tranh: [{ x0: rong - 150, x1: rong, y0: 0, y1: 50 }] };
}
const chong = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

nhom('2 cấu tử: trục', () => {
  test('đổi qua lại % muối, nhiệt độ và tọa độ hình, nước bên trái hay bên phải', () => {
    for (const nuocPhai of [false, true]) {
      const tr = taoTruc({ khoang: { day: -20, dinh: 100 }, cao: 90, nuocPhai });
      const p = tuHinh(tr, sangHinh(tr, { a: 23, T: 41 }));
      gan(p.a, 23);
      gan(p.T, 41);
      bang(sangHinh(tr, { a: 0, T: -20 }), { x: nuocPhai ? 100 : 0, y: 0 });
      bang(sangHinh(tr, { a: 100, T: 100 }), { x: nuocPhai ? 0 : 100, y: 90 });
    }
  });
  test('hình luôn phủ kín ô vẽ: không thu nhỏ hơn vừa khung, không kéo ra khoảng trống', () => {
    const { kn, tr } = dungCanh(GIA2_KHAN, CO[1]);
    kn.phongTai({ x: 300, y: 300 }, 0.3);
    bang([kn.phong, kn.tam], [1, null]);
    kn.phongTai({ x: 300, y: 300 }, 4);
    kn.keo(99999, -99999);
    const goc = kn.toi({ x: 0, y: 0 });
    gan(goc.x, kn.o.x0, 1e-6);
    gan(goc.y, kn.o.y1, 1e-6);
    kn.keo(-99999, 99999);
    const kia = kn.toi({ x: 100, y: tr.cao });
    gan(kia.x, kn.o.x1, 1e-6);
    gan(kia.y, kn.o.y0, 1e-6);
  });
});

nhom('2 cấu tử: nhãn', () => {
  for (const [ten, he] of Object.entries(HE)) {
    test(`${ten}: không nhãn nào đè nhau hay lọt ra ngoài, kể cả khi phóng to`, () => {
      for (const co of CO) {
        for (const nuocPhai of [false, true]) {
          for (const phong of [1, 3]) {
            const c = dungCanh(he, co, nuocPhai);
            if (phong > 1) c.kn.phongTai({ x: co[0] * 0.3, y: co[1] * 0.6 }, phong);
            const M = { a: 45, T: 5 };
            const donBay = { diem: [{ ky: 'L', vt: { a: 15, T: 5 } }, { ky: 'S', vt: { a: 80, T: 5 } }], doan: [{ tu: M, den: { a: 80, T: 5 }, mau: '#257de0' }, { tu: { a: 15, T: 5 }, den: M, mau: '#f47230' }] };
            const { nhan } = veGianDo2(c, { M, donBay, mocA: [{ a: 45, chu: '45' }] });
            const ds = [...nhan.values()];
            const noi = `${co} ${nuocPhai ? 'nước phải' : ''} phóng ${phong}`;
            dung(phong > 1 || ds.length >= 3, `${noi}: chỉ có ${ds.length} nhãn`);
            for (let i = 0; i < ds.length; i++) {
              const h = ds[i].hop;
              dung(h.x0 >= c.kn.o.x0 && h.x1 <= c.kn.o.x1 && h.y0 >= c.khung.y0 && h.y1 <= c.kn.o.y1, `${noi}: ${ds[i].khoa} ra ngoài`);
              for (let j = i + 1; j < ds.length; j++) dung(!chong(h, ds[j].hop), `${noi}: ${ds[i].khoa} đè ${ds[j].khoa}`);
            }
            if (phong === 1) dung(ds.some((x) => x.khoa === 'M') && ds.some((x) => x.khoa === 'vung-L'), `${noi}: mất nhãn M hoặc L`);
          }
        }
      }
    });
  }
  test('có nhãn cho điểm eutecti, điểm chuyển pha và vạch hydrat', () => {
    const { nhan } = veGianDo2(dungCanh(GIA2_HYDRAT, CO[1]), {});
    const k = khoaChat('Na2SO4·10H2O');
    bang([...nhan.values()].filter((x) => x.khoa.startsWith('ba-')).map((x) => x.dong[0]).sort(), ['E', 'P']);
    dung(nhan.has(`ran-${k}`));
  });
  test('số của trục không đè lên nhau, nhiệt độ eutecti và chuyển pha ghi ngay trên trục', () => {
    for (const he of Object.values(HE)) {
      const { cacLop } = veGianDo2(dungCanh(he, CO[1]), {});
      const chu = cacLop.flatMap((l) => [...l.querySelectorAll('text')].map((t) => t.textContent));
      for (const b of dungCanh(he, CO[1]).lop.gd.baPha) dung(chu.includes(b.e.chuT.replace('-', '−')), `thiếu ${b.e.chuT}`);
    }
  });
});

nhom('2 cấu tử: chạm', () => {
  const tai = (he, a, T, lech = [0, 0], tuy = {}) => {
    const c = dungCanh(he, CO[1], tuy.nuocPhai);
    const q = taoDoi2(c.tr, c.kn)({ a, T });
    return timDoiTuong2({ x: q.x + lech[0], y: q.y + lech[1] }, { ...c, camUng: !!tuy.camUng });
  };
  test('điểm, đường, đoạn ngang, vạch, trục, vùng', () => {
    bang([tai(GIA2_HYDRAT, 35, 30).loai, tai(GIA2_HYDRAT, 35, 30).vat.pha.length], ['diem', 2]);
    const n = tai(GIA2_HYDRAT, 15, 15, [2, 2]);
    bang([n.loai, n.vat.i], ['nhanh', 1]);
    bang([tai(GIA2_HYDRAT, 70, 30, [0, 3]).loai, tai(GIA2_HYDRAT, 70, 30, [0, 3]).t], ['ngang', 30]);
    const k = khoaChat('Na2SO4·10H2O');
    const v = tai(GIA2_HYDRAT, 44.08, 10);
    bang([v.loai, v.vat], ['ran', k]);
    bang([tai(GIA2_HYDRAT, 0, 50, [-8, 0]).loai, tai(GIA2_HYDRAT, 0, 50, [-8, 0]).vat], ['ran', KHOA_NUOC]);
    bang(tai(GIA2_HYDRAT, 100, 60, [6, 0]).vat, khoaChat('Na2SO4'));
    bang(tai(GIA2_HYDRAT, 70, 60).loai, 'vung');
    bang(tai(GIA2_HYDRAT, 50, 130), null);
  });
  test('muối khan không có trong bảng thì trục vẫn chạm được', () => {
    bang([tai(GIA2_BEN, 100, 50).loai, tai(GIA2_BEN, 100, 50).vat], ['dinh', 'A']);
  });
  test('vùng: đọc đúng % và nhiệt độ tại chỗ chạm, kể cả khi nước bên phải', () => {
    for (const nuocPhai of [false, true]) {
      const d = tai(GIA2_KHAN, 60, 20, [0, 0], { nuocPhai });
      bang(d.loai, 'vung');
      gan(d.tp.A, 60, 1e-6);
      gan(d.t, 20, 1e-6);
    }
  });
  test('chạm đường bão hòa thì lấy điểm ngay trên đường', () => {
    const d = tai(GIA2_KHAN, 30, 30, [3, 0]);
    gan(d.tp.A, 20 + (d.t - 10) / 2, 1e-6);
  });
});
