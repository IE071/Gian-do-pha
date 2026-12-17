// SỐ LIỆU GIẢ, CHỈ DÙNG CHO TEST. Đây không phải độ tan thật, số được chọn tròn để tính nhẩm.
// App không được nạp file này (test/app.test.js kiểm tra việc đó).
const NGUON = 'SỐ LIỆU GIẢ cho test';

/** Hai muối khan, một điểm hai pha E(20; 20). */
export const GIA_DON_GIAN = {
  id: 'gia-1', soCauTu: 3, ten: 'GIẢ: hai muối khan', muoiA: 'NaCl', muoiB: 'KCl', phaRan: {},
  bang: [
    {
      id: 'gia-1-t10', nhietDo: '10', nguon: NGUON, donVi: 'pt',
      dong: [
        { a: '30', b: '0', pha: 'NaCl' },
        { a: '25', b: '10', pha: 'NaCl' },
        { a: '20', b: '20', pha: 'NaCl + KCl' },
        { a: '10', b: '25', pha: 'KCl' },
        { a: '0', b: '30', pha: 'KCl' },
      ],
    },
    {
      id: 'gia-1-t90', nhietDo: '90', nguon: NGUON, donVi: 'pt',
      dong: [
        { a: '30', b: '0', pha: 'NaCl' },
        { a: '20', b: '30', pha: 'NaCl + KCl' },
        { a: '0', b: '50', pha: 'KCl' },
      ],
    },
  ],
};

/** Có hydrat MgCl2·6H2O và muối kép KCl·MgCl2·6H2O không bền. */
export const GIA_MUOI_KEP = {
  id: 'gia-2', soCauTu: 3, ten: 'GIẢ: có hydrat và muối kép', muoiA: 'KCl', muoiB: 'MgCl2', phaRan: {},
  bang: [
    {
      id: 'gia-2-t10', nhietDo: '10', nguon: NGUON, donVi: 'pt',
      dong: [
        { a: '25', b: '0', pha: 'KCl' },
        { a: '12', b: '14', pha: 'KCl' },
        { a: '4', b: '26', pha: 'KCl + KCl·MgCl2·6H2O' },
        { a: '1', b: '34', pha: 'KCl·MgCl2·6H2O + MgCl2·6H2O' },
        { a: '0', b: '35', pha: 'MgCl2·6H2O' },
      ],
    },
  ],
};
