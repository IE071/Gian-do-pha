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

// ---- Hệ 2 cấu tử: nhiệt độ ghi ở từng dòng.

/** Muối khan, eutecti ở −10 °C, 10 %. */
export const GIA2_KHAN = {
  id: 'gia-3', soCauTu: 2, ten: 'GIẢ: 2 cấu tử, muối khan', muoiA: 'KNO3', muoiB: '', phaRan: {},
  bang: [
    {
      id: 'gia-3-b', nhietDo: '', nguon: NGUON, donVi: 'pt',
      dong: [
        { t: '0', a: '0', pha: 'nước đá' },
        { t: '-5', a: '6', pha: 'nước đá' },
        { t: '-10', a: '10', pha: 'nước đá + KNO3' },
        { t: '10', a: '20', pha: 'KNO3' },
        { t: '50', a: '40', pha: 'KNO3' },
        { t: '100', a: '70', pha: 'KNO3' },
      ],
    },
  ],
};

/** Hydrat không bền, chuyển pha ở 30 °C, 35 %; muối khan tan ít đi khi đun nóng; hai bảng khác đơn vị. */
export const GIA2_HYDRAT = {
  id: 'gia-4', soCauTu: 2, ten: 'GIẢ: 2 cấu tử, hydrat không bền', muoiA: 'Na2SO4', muoiB: '', phaRan: {},
  bang: [
    {
      id: 'gia-4-b1', nhietDo: '', nguon: NGUON, donVi: 'pt',
      dong: [
        { t: '0', a: '0', pha: 'nước đá' },
        { t: '-4', a: '5', pha: 'nước đá + Na2SO4·10H2O' },
        { t: '10', a: '10', pha: 'Na2SO4·10H2O' },
        { t: '20', a: '20', pha: 'Na2SO4·10H2O' },
        { t: '30', a: '35', pha: 'Na2SO4·10H2O + Na2SO4' },
      ],
    },
    {
      id: 'gia-4-b2', nhietDo: '', nguon: NGUON, donVi: 'g100',
      dong: [
        { t: '60', a: '50', pha: 'Na2SO4' },
        { t: '100', a: '40', pha: 'Na2SO4' },
      ],
    },
  ],
};

/** Hydrat bền CaCl2·6H2O (50,68 %) nóng chảy ở 30 °C, có eutecti ở cả hai phía. */
export const GIA2_BEN = {
  id: 'gia-5', soCauTu: 2, ten: 'GIẢ: 2 cấu tử, hydrat bền', muoiA: 'CaCl2', muoiB: '', phaRan: {},
  bang: [
    {
      id: 'gia-5-b', nhietDo: '', nguon: NGUON, donVi: 'pt',
      dong: [
        { t: '0', a: '0', pha: 'nước đá' },
        { t: '-30', a: '25', pha: 'nước đá + CaCl2·6H2O' },
        { t: '0', a: '40', pha: 'CaCl2·6H2O' },
        { t: '30', a: '50,68', pha: 'CaCl2·6H2O' },
        { t: '20', a: '58', pha: 'CaCl2·6H2O + CaCl2·2H2O' },
        { t: '60', a: '62', pha: 'CaCl2·2H2O' },
        { t: '100', a: '66', pha: 'CaCl2·2H2O' },
      ],
    },
  ],
};

/** Điểm chuyển pha mà dung dịch đặc muối hơn cả hai hydrat: CaCl2·5H2O sinh ra từ CaCl2·6H2O ở 20 °C. */
export const GIA2_PHAI = {
  id: 'gia-6', soCauTu: 2, ten: 'GIẢ: 2 cấu tử, chuyển pha phía đặc', muoiA: 'CaCl2', muoiB: '', phaRan: {},
  bang: [
    {
      id: 'gia-6-b', nhietDo: '', nguon: NGUON, donVi: 'pt',
      dong: [
        { t: '0', a: '0', pha: 'nước đá' },
        { t: '-30', a: '25', pha: 'nước đá + CaCl2·6H2O' },
        { t: '30', a: '50,68', pha: 'CaCl2·6H2O' },
        { t: '20', a: '60', pha: 'CaCl2·6H2O + CaCl2·5H2O' },
        { t: '10', a: '65', pha: 'CaCl2·5H2O + CaCl2·2H2O' },
        { t: '60', a: '70', pha: 'CaCl2·2H2O' },
      ],
    },
  ],
};
