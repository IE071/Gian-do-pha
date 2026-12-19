import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { GIA2_BEN, GIA2_HYDRAT, GIA2_KHAN, GIA_DON_GIAN, GIA_MUOI_KEP } from './du-lieu-gia.js';
import { chuanGianDo, dungLop, dungLop2 } from '../js/du-lieu/gian-do.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { phaTai } from '../js/tinh/vung-2ct.js';
import { phaTai3 } from '../js/tinh/pha-3ct.js';
import { phaDonBay2, phaDonBay3 } from '../js/tinh/pha-don-bay.js';
import { giaiDonBay, vietGon } from '../js/tinh/don-bay.js';
import { hinhDonBay, tomTatDonBay } from '../js/man/loi-giai.js';
import { MAU_K } from '../js/man/giang-giai.js';
import { MUC } from '../js/ve/nen-ve.js';

const P = PhanSo.tao;
const K = khoaChat;
const tp = (a, b = 0) => ({ A: P(a), B: P(b), W: PhanSo.TRAM.tru(a).tru(b) });
const BO = layBo();

/** Giải cho hệ 2 cấu tử giả: mọi trường hợp tại (a, t). */
function giai2(he, a, t, tuy = {}) {
  const { lop, chat } = dungLop2(he, BO);
  return phaTai(lop.gd, P(a), P(t)).map((th) => giaiDonBay({ M: tp(a), chat: [{ k: 'A', ten: chat.A.ten }, { k: 'W', ten: 'H₂O' }],
    pha: phaDonBay2(lop, th, P(t), chat.W.mau), tong: 100, ...tuy }));
}
function giai3(he, a, b, tuy = {}) {
  const { lop: [lop], chat } = dungLop(he, chuanGianDo({}), BO);
  return phaTai3(lop.dn, lop.ran, tp(a, b)).filter((th) => th.pha.length).map((th) => giaiDonBay({ M: tp(a, b), chat: ['A', 'B', 'W'].map((k) => ({ k, ten: chat[k].ten })),
    pha: phaDonBay3(lop, th, chat.W.mau), tong: 100, ...tuy }));
}
const luong = (kq) => kq.pha.map((p) => `${p.ky} ${p.goi}: ${p.m.chuoi(2)}`);
const het = (kq) => kq.buoc.flatMap((b) => [b.ten, ...b.giai, ...b.dong]).join('\n');
const canBang = (kq, ghiChu) => kq.canBang.forEach((d) => dung(d.lech.laKhong(), `${ghiChu}: ${d.ten} lệch ${d.lech}`));

nhom('đòn bẩy 2 cấu tử', () => {
  test('dung dịch và muối khan', () => {
    const [kq] = giai2(GIA2_KHAN, 50, 10);
    bang(luong(kq), ['L dung dịch: 62,50', 'S KNO₃ rắn: 37,50']); // 100·(50−20)/(100−20)
    const chu = het(kq);
    dung(chu.includes('LM = 50,00 − 20,00 = 30,00') && chu.includes('MS = 100,00 − 50,00 = 50,00') && chu.includes('LS = LM + MS = 80,00'), chu);
    dung(chu.includes('m_{S} = m × {LM|LS} = 100 × {30,00|80,00} = 37,50 g'), chu);
    dung(chu.includes('m_{L} = m × {MS|LS} = 100 × {50,00|80,00} = 62,50 g'), chu);
    bang(kq.pha.map((p) => [p.chat.A.chuoi(2), p.chat.W.chuoi(2)]), [['12,50', '50,00'], ['37,50', '0,00']]);
    canBang(kq, 'muối khan');
  });
  test('nhiệt độ nằm giữa hai dòng: nội suy, ghi rõ giữa dòng nào', () => {
    const chu = het(giai2(GIA2_KHAN, 50, 30)[0]);
    dung(chu.includes('%KNO₃ của L = 20,00 + (40,00 − 20,00) × {30 − 10|50 − 10} = 30,00'), chu);
    dung(/giữa hai dòng số liệu \(dòng 4 và dòng 5\) nên app nội suy/.test(chu), chu);
    dung(/\{-?−5 − \(−10\)\|/.test(het(giai2(GIA2_KHAN, 50, -5)[0])), 'nhiệt độ âm phải có ngoặc');
  });
  test('nước đá đứng bên trái dung dịch', () => {
    bang(luong(giai2(GIA2_KHAN, 3, -5)[0]), ['S nước đá: 50,00', 'L dung dịch: 50,00']);
  });
  test('hydrat: nước trong tinh thể được tính vào cân bằng', () => {
    const [kq] = giai2(GIA2_HYDRAT, 30, 20);
    const x = (142 / 322) * 100;
    gan(kq.pha[1].m.so(), (100 * 10) / (x - 20), 1e-9);
    gan(kq.pha[1].chat.W.so() / kq.pha[1].m.so(), 180 / 322, 1e-12);
    canBang(kq, 'hydrat');
  });
  test('dung dịch đặc hơn hydrat bền: dung dịch nằm bên phải', () => {
    const [kq] = giai2(GIA2_BEN, 55, 22);
    bang(kq.pha.map((p) => p.ky), ['S', 'L']);
    canBang(kq, 'bên phải');
  });
  test('đúng nhiệt độ eutecti: hai kết quả, dung dịch E biến hết thành hai chất rắn', () => {
    const [truoc, sau] = giai2(GIA2_KHAN, 50, -10);
    bang(luong(truoc), ['E dung dịch: 55,56', 'S KNO₃ rắn: 44,44']);
    bang(luong(sau), ['S₁ nước đá: 50,00', 'S₂ KNO₃ rắn: 50,00']);
  });
  test('đúng nhiệt độ chuyển pha: hydrat không bền', () => {
    const [truoc, sau] = giai2(GIA2_HYDRAT, 40, 30);
    bang(luong(truoc), ['P dung dịch: 92,31', 'S Na₂SO₄ rắn: 7,69']);
    bang(sau.pha.map((p) => p.goi), ['dung dịch', 'Na₂SO₄·10H₂O rắn']);
    gan(sau.pha[1].m.so(), (100 * 5) / (14200 / 322 - 35), 1e-9);
  });
  test('một pha thì không dùng đòn bẩy', () => {
    const [kq] = giai2(GIA2_KHAN, 20, 50);
    bang([kq.pha.length, kq.do.length], [1, 0]);
    dung(/Chỉ có một pha/.test(het(kq)));
    bang(kq.pha[0].chat.A.chuoi(2), '20,00');
  });
});

nhom('đòn bẩy 3 cấu tử', () => {
  test('dung dịch và một muối: kéo dài SM gặp đường bão hòa', () => {
    // S(100; 0), M(60; 4): tia gặp đoạn (30; 0)–(25; 10) tại x + 10y = 100 và 2x + y = 60
    const [kq] = giai3(GIA_DON_GIAN, 60, 4);
    const L = kq.pha[0].tp;
    gan(L.A.so(), 500 / 19, 1e-12);
    gan(L.B.so(), 140 / 19, 1e-12);
    const x = 500 / 19;
    gan(kq.pha[1].m.so(), (100 * (60 - x)) / (100 - x), 1e-9);
    dung(/Kéo dài SM tới đường bão hòa thì gặp L, nằm giữa dòng 1 và dòng 2/.test(het(kq)), het(kq));
    canBang(kq, 'một muối');
  });
  test('ba pha: đi qua điểm trung gian K, nói rõ K chỉ là bước tính', () => {
    // E(20; 20; nước 60), M(40; 40; nước 20): nước chỉ nằm trong E nên m_E = 100·20/60
    const [kq] = giai3(GIA_DON_GIAN, 40, 40);
    bang(luong(kq), ['E dung dịch: 33,33', 'S₁ NaCl rắn: 33,33', 'S₂ KCl rắn: 33,33']);
    bang([kq.K.tp.A.chuoi(2), kq.K.tp.B.chuoi(2), kq.K.tp.W.chuoi(2)], ['50,00', '50,00', '0,00']);
    dung(/K chỉ là bước tính/.test(het(kq)) && /x \+ y = 100,00/.test(het(kq)), het(kq));
    bang(kq.do.map((d) => [d.p, d.g, d.q, d.chat]), [['E', 'M', 'K', 'W'], ['S₁', 'K', 'S₂', 'A']]);
    canBang(kq, 'ba pha');
  });
  test('ba pha có hydrat và muối kép: cân bằng đủ cả ba chất, kể cả nước trong tinh thể', () => {
    const [kq] = giai3(GIA_MUOI_KEP, 10, 40);
    bang(kq.pha.map((p) => p.goi), ['dung dịch', 'KCl·MgCl₂·6H₂O rắn', 'MgCl₂·6H₂O rắn']);
    dung(kq.pha.every((p) => p.m.soVoi(0) >= 0), luong(kq).join());
    canBang(kq, 'muối kép');
  });
  test('đo bằng chất nào cũng ra cùng kết quả', () => {
    for (const [a, b] of [[60, 4], [40, 40], [5, 60]]) {
      const ds = ['A', 'B', 'W', null].map((theo) => luong(giai3(GIA_DON_GIAN, a, b, { theo })[0]).join());
      bang(new Set(ds).size, 1, ds.join(' | '));
    }
  });
  test('mọi điểm trong tam giác: lượng không âm, cân bằng khớp tuyệt đối', () => {
    for (const he of [GIA_DON_GIAN, GIA_MUOI_KEP]) {
      let so = 0;
      for (let a = 1; a < 100; a += 7) {
        for (let b = 1; a + b < 100; b += 6) {
          for (const kq of giai3(he, a, b)) {
            so++;
            dung(kq.pha.every((p) => p.m.soVoi(0) >= 0), `(${a}; ${b}) ${luong(kq)}`);
            canBang(kq, `(${a}; ${b})`);
          }
        }
      }
      dung(so > 60, `mới thử được ${so} điểm`);
    }
  });
});

nhom('làm tròn từng bước', () => {
  test('mỗi kết quả làm tròn rồi mới dùng tiếp, báo độ lệch', () => {
    // 100·10/(44,1 − 20) = 41,49 thay vì 41,495…; tỉ lệ dùng 44,1 thay cho 44,0993…
    const [kq] = giai2(GIA2_HYDRAT, 30, 20, { cach: 'buoc', n: 1 });
    const chu = het(kq);
    dung(chu.includes('LS = LM + MS = 24,1'), chu);
    dung(chu.includes('m_{S} = m × {LM|LS} = 100 × {10,0|24,1} = 41,5 g'), chu);
    dung(chu.includes('m_{L} = m × {MS|LS} = 100 × {14,1|24,1} = 58,5 g'), chu);
    bang(kq.canBang[0].lech.chuoi(1), '0,0');
  });
  test('làm tròn thô thì cân bằng lệch và nói rõ lệch bao nhiêu', () => {
    const [kq] = giai3(GIA_DON_GIAN, 40, 40, { cach: 'buoc', n: 0 });
    bang(luong(kq), ['E dung dịch: 33,00', 'S₁ NaCl rắn: 34,00', 'S₂ KCl rắn: 34,00']); // 33,3 → 33; 66,7 → 67; 33,5 → 34
    bang(kq.canBang[0].lech.chuoi(0), '1');
    const b = kq.buoc.find((x) => x.canBang);
    bang(b.bang.hang[0], ['Tổng', '100', '101', '+1 (1,00 %)']);
    dung(/do làm tròn từng bước/.test(b.giai[0]));
  });
  test('cách chỉ làm tròn khi hiện thì cân bằng luôn khớp', () => {
    for (const n of [0, 1, 4]) canBang(giai3(GIA_DON_GIAN, 60, 4, { n })[0], `n = ${n}`);
  });
  test('làm tròn khiến hai điểm trùng nhau thì báo, không chia cho 0', () => {
    const kq = giaiDonBay({ M: tp('50.2'), chat: [{ k: 'A', ten: 'X' }, { k: 'W', ten: 'H₂O' }], tong: 100, n: 0, cach: 'buoc',
      pha: [{ ky: 'L', goi: 'dung dịch', tp: tp('50.1') }, { ky: 'S', goi: 'X rắn', tp: tp('50.4') }] });
    dung(/trùng nhau/.test(kq.loi), JSON.stringify(kq));
  });
  test('mọi điểm, mọi số chữ số: lệch nhỏ và không có lượng âm', () => {
    for (const n of [1, 2, 3]) {
      for (let a = 2; a < 100; a += 9) {
        for (let b = 2; a + b < 99; b += 8) {
          const [kq] = giai3(GIA_DON_GIAN, a, b, { cach: 'buoc', n });
          dung(!kq.loi && kq.pha.every((p) => p.m.soVoi(0) >= 0), `(${a}; ${b}) n=${n} ${kq.loi || luong(kq)}`);
          for (const d of kq.canBang) dung(Math.abs(d.lech.so()) < 4 * 10 ** -n + 0.6 * 10 ** (1 - n), `(${a}; ${b}) n=${n} ${d.ten} lệch ${d.lech.so()}`);
        }
      }
    }
  });
  test('viết gọn số đề cho', () => {
    bang([vietGon(P(1000), 2), vietGon(P('12.5'), 2), vietGon(P('0.125'), 2), vietGon(P(-5), 2), vietGon(P(1).chia(3), 2)].map((x) => x.replace(/\s/g, ' ')), ['1 000', '12,5', '0,125', '−5', '0,33']);
  });
});

nhom('pha tại một điểm 3 cấu tử', () => {
  const { lop: [lop] } = dungLop(GIA_DON_GIAN, chuanGianDo({}), BO);
  const loai = (a, b) => phaTai3(lop.dn, lop.ran, tp(a, b)).map((x) => [x.loai, x.pha.length]);
  test('các loại trạng thái', () => {
    bang([loai(10, 10), loai('27.5', 5), loai(20, 20), loai(60, 4), loai(40, 40), loai(100, 0)],
      [[['L', 1]], [['bao-hoa', 1]], [['bao-hoa', 1]], [['L1', 2]], [['L2', 3]], [['R', 1]]]);
    const kep = dungLop(GIA_MUOI_KEP, chuanGianDo({}), BO).lop[0];
    bang(phaTai3(kep.dn, kep.ran, tp(40, 55)).map((x) => [x.loai, x.pha.length]), [['ran', 0]]);
    bang(phaTai3(kep.dn, kep.ran, kep.ran.get(K('KCl·MgCl2·6H2O')).tp)[0].loai, 'R');
  });
  test('điểm nằm trên cạnh A–nước', () => {
    const [th] = phaTai3(lop.dn, lop.ran, tp(65, 0));
    bang([th.loai, th.pha[0].tp.A.chuoi(2), th.pha[0].tp.B.chuoi(2)], ['L1', '30,00', '0,00']);
  });
});

nhom('vẽ đòn bẩy lên giản đồ', () => {
  const viTri = (t) => ({ a: t.A.so(), b: t.B.so() });
  const gan2 = (p, q) => Math.abs(p.a - q.a) < 1e-9 && Math.abs(p.b - q.b) < 1e-9;
  test('mỗi đoạn mang màu của pha ở đầu bên kia', () => {
    const [kq] = giai3(GIA_DON_GIAN, 60, 4);
    const hinh = hinhDonBay(kq, viTri);
    const [L, S] = [kq.pha.find((p) => p.loai === 'L'), kq.pha.find((p) => p.loai === 'R')];
    const [d1, d2] = hinh.doan;
    // Đoạn từ L tới M đo lượng của S nên mang màu của S, đoạn từ M tới S mang màu mực của dung dịch.
    const tuL = gan2(d1.tu, viTri(L.tp)) || gan2(d1.den, viTri(L.tp)) ? d1 : d2;
    const tuS = tuL === d1 ? d2 : d1;
    bang([tuL.mau, tuS.mau], [S.mau, MUC]);
    bang(hinh.diem.map((d) => d.ky).sort(), ['L', 'S']);
  });
  test('ba pha: K vẽ rỗng vì chỉ là bước tính, đoạn đo lượng K có màu xám', () => {
    const [kq] = giai3(GIA_DON_GIAN, 40, 40);
    const hinh = hinhDonBay(kq, viTri);
    const k = hinh.diem.find((d) => d.ky === 'K');
    dung(k && k.gia, 'không có điểm K vẽ rỗng');
    dung(hinh.diem.filter((d) => d.ky !== 'K').every((d) => !d.gia), 'pha thật bị vẽ rỗng');
    dung(hinh.doan.some((d) => d.mau === MAU_K), 'không có đoạn nào màu của K');
    gan(hinh.doan.length, 4);
  });
  test('một pha thì không vẽ đòn bẩy', () => {
    const [kq] = giai2(GIA2_KHAN, 10, 60);
    dung(hinhDonBay(kq, (t) => ({ a: t.A.so(), T: 60 })) === null, 'vẫn vẽ đòn bẩy khi chỉ có một pha');
  });
  test('câu tóm tắt dưới ảnh ghi đủ lượng từng pha', () => {
    const kq = giai3(GIA_DON_GIAN, 60, 4, { tong: 1000 })[0];
    const chu = tomTatDonBay({ kq, ten: 'Làm lạnh vừa chạm −4 °C' }, { tenM: '60 % A, 4 % B', dv: 'kg', n: 2 });
    dung(/^Điểm M: 60 % A, 4 % B \(làm lạnh vừa chạm −4 °C\)\. 1\s000 kg gồm /.test(chu), chu);
    for (const p of kq.pha) dung(chu.includes(`${p.m.chuoi(2)} kg ${p.goi} (${p.ky})`), chu);
  });
});
