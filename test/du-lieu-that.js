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
