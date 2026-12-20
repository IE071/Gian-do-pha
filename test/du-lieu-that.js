// Số liệu người dùng đưa ngày 19/12/2026 để kiểm tra đề mẫu; app không nạp file này (test/app.test.js kiểm tra việc đó).
// Chép đúng như người dùng gõ, chỉ đổi sang cấu trúc hệ của app. Hai chỗ khác bản gốc:
// - Dòng "-15; 18,9 Nước đá" của hệ NaCl–H2O thiếu dấu ";" trước "Nước đá": ở đây tách thành hai ô.
// - Hệ NaCl–H2O không có dòng "0; 0; Nước đá": để nguyên, không tự thêm.
// CHU_* là nguyên văn chữ người dùng dán, để thử phần đọc bảng.
const NGUON = 'Người dùng đưa ngày 19/12/2026 (để kiểm tra đề mẫu)';

const dong2 = (chu) => chu.trim().split('\n').map((d) => {
  const [t, a, pha] = d.split(';').map((o) => o.trim());
  return { t, a, pha };
});
const dong3 = (chu, nhiet) => chu.trim().split('\n').map((d) => d.split(';').map((o) => o.trim()))
  .filter(([t]) => t === nhiet).map(([, a, b, pha]) => ({ a, b, pha }));

export const CHU_KNO3 = `0; 0; Nước đá
-1,4; 5,0; Nước đá
-2,9; 10,0; Nước đá + KNO3
0; 11,6; KNO3
10; 17,5; KNO3
20; 24,0; KNO3
25; 27,5; KNO3
30; 31,5; KNO3
40; 39,0; KNO3
50; 46,1; KNO3
60; 52,4; KNO3
70; 57,9; KNO3
75; 60,5; KNO3
80; 62,8; KNO3
90; 67,2; KNO3
100; 70,9; KNO3
125; 78,4; KNO3`;

export const CHU_NACL = `-5; 7,1; Nước đá
-15; 18,9 Nước đá
-21,2; 23,3; Nước đá + NaCl.2H2O
-20; 23,5; NaCl.2H2O
-10; 24,9; NaCl.2H2O
0,15; 26,3; NaCl + NaCl.2H2O
25; 26,45; NaCl
40; 26,7; NaCl
60; 27,1; NaCl
80; 27,6; NaCl
100; 28,25; NaCl
150; 29,8; NaCl`;

export const CHU_NACL_NA2SO4 = `0; 26,3; 0; NaCl
0; 25,65; 1,2; NaCl + Na2SO4.10H2O
0; 20; 1,1; Na2SO4.10H2O
0; 15; 1,2; Na2SO4.10H2O
0; 10; 1,6; Na2SO4.10H2O
0; 5; 2,8; Na2SO4.10H2O
0; 0; 4,6; Na2SO4.10H2O
25; 26,45; 0; NaCl
25; 25; 2,8; NaCl
25; 22,9; 6,9; NaCl + Na2SO4
25; 20; 9; Na2SO4
25; 15; 14; Na2SO4
25; 14; 15; Na2SO4 + Na2SO4.10H2O
25; 10; 15,6; Na2SO4.10H2O
25; 5; 17,8; Na2SO4.10H2O
25; 0; 21,8; Na2SO4.10H2O`;

export const THAT2_KNO3 = {
  id: 'that-kno3', soCauTu: 2, ten: 'KNO3–H2O (người dùng đưa)', muoiA: 'KNO3', muoiB: '', phaRan: {},
  bang: [{ id: 'that-kno3-b', nhietDo: '', nguon: NGUON, donVi: 'pt', dong: dong2(CHU_KNO3) }],
};

export const THAT2_NACL = {
  id: 'that-nacl', soCauTu: 2, ten: 'NaCl–H2O (người dùng đưa)', muoiA: 'NaCl', muoiB: '', phaRan: {},
  bang: [{ id: 'that-nacl-b', nhietDo: '', nguon: NGUON, donVi: 'pt', dong: dong2(CHU_NACL.replace('18,9 Nước đá', '18,9; Nước đá')) }],
};

export const THAT3_NACL_NA2SO4 = {
  id: 'that-nacl-na2so4', soCauTu: 3, ten: 'NaCl–Na2SO4–H2O (người dùng đưa)', muoiA: 'NaCl', muoiB: 'Na2SO4', phaRan: {},
  bang: [
    { id: 'that-3-t0', nhietDo: '0', nguon: NGUON, donVi: 'pt', dong: dong3(CHU_NACL_NA2SO4, '0') },
    { id: 'that-3-t25', nhietDo: '25', nguon: NGUON, donVi: 'pt', dong: dong3(CHU_NACL_NA2SO4, '25') },
  ],
};

// ---- Số liệu người dùng đưa ngày 20/12/2026 (đợt 4 phần), hệ K2SO4–MgSO4–H2O, % khối lượng; app không nạp.
// 50 °C: 4 điểm dung dịch và 3 pha rắn. % pha rắn chép đúng như người dùng ghi (thành số ghi đè trong bảng pha rắn),
//   senit để "chỉ tham chiếu" (giả bền ở 50 °C) như người dùng ghi.
// 25 °C: bảng của sách (a, P, E, b là tên người dùng ghi). Đề không ghi pha rắn cho các dòng giữa, lấy theo nhánh sách ghi:
//   a…P là nhánh K2SO4, P…E là nhánh senit, b là epsomit. Bảng pha rắn để trống: % tính từ công thức.
const NGUON_KM = 'Người dùng đưa ngày 20/12/2026';
export const THAT3_K2SO4_MGSO4 = {
  id: 'that-k2so4-mgso4', soCauTu: 3, ten: 'K2SO4–MgSO4–H2O (người dùng đưa)', muoiA: 'K2SO4', muoiB: 'MgSO4', phaRan: {},
  bang: [
    {
      id: 'that-km-25', nhietDo: '25', nguon: `${NGUON_KM} (bảng của sách)`, donVi: 'pt', ran: [],
      dong: [
        { a: '10.75', b: '0', pha: 'K2SO4' }, { a: '10.90', b: '5.00', pha: 'K2SO4' }, { a: '10.90', b: '10.00', pha: 'K2SO4' },
        { a: '10.80', b: '12.60', pha: 'K2SO4 + senit' }, { a: '9.20', b: '15.00', pha: 'senit' }, { a: '6.60', b: '20.00', pha: 'senit' },
        { a: '4.40', b: '25.00', pha: 'senit' }, { a: '4.00', b: '26.30', pha: 'senit + epsomit' }, { a: '0', b: '27.00', pha: 'epsomit' },
      ],
    },
    {
      id: 'that-km-50', nhietDo: '50', nguon: NGUON_KM, donVi: 'pt',
      dong: [
        { a: '14.2', b: '0.0', pha: 'K2SO4' }, { a: '13.0', b: '17.1', pha: 'K2SO4 + leonit' },
        { a: '4.4', b: '32.1', pha: 'leonit + MgSO4.6H2O' }, { a: '0.0', b: '33.2', pha: 'MgSO4.6H2O' },
      ],
      ran: [
        { pha: 'leonit', a: '47.5', b: '32.85', trangThai: 'ben' },
        { pha: 'senit', a: '43.25', b: '29.90', trangThai: 'thamChieu' },
        { pha: 'MgSO4.6H2O', a: '0', b: '52.69', trangThai: 'ben' },
      ],
    },
  ],
};

// Bảng 50 °C ở cấu trúc cũ (trước đợt 4 phần): 3 dòng thành phần pha rắn nằm lẫn trong bảng điểm dung dịch, không có `ran`.
// Dựng lại lỗi người dùng báo: 3 cảnh báo giả, nhánh leonit nối tới điểm thành phần leonit.
export const CU3_K2SO4_MGSO4_50 = {
  id: 'cu-k2so4-mgso4', soCauTu: 3, ten: 'K2SO4–MgSO4–H2O (cấu trúc cũ)', muoiA: 'K2SO4', muoiB: 'MgSO4', phaRan: {},
  bang: [{
    id: 'cu-km-50', nhietDo: '50', nguon: NGUON_KM, donVi: 'pt',
    dong: [...THAT3_K2SO4_MGSO4.bang[1].dong, ...THAT3_K2SO4_MGSO4.bang[1].ran.map(({ pha, a, b }) => ({ a, b, pha }))],
  }],
};
