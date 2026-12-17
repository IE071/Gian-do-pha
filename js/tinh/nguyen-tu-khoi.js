// Hai bộ nguyên tử khối. Bộ chính xác chép từ bảng rút gọn 2024 của CIAAW (ủy ban của IUPAC),
// https://www.ciaaw.org/abridged-atomic-weights.htm, đọc ngày 17/12/2026.
export const NGUON_IUPAC = 'IUPAC/CIAAW, bảng rút gọn 2024';

export const IUPAC = {
  H: '1.0080', Li: '6.94', Be: '9.0122', B: '10.81', C: '12.011', N: '14.007', O: '15.999', F: '18.998',
  Na: '22.990', Mg: '24.305', Al: '26.982', Si: '28.085', P: '30.974', S: '32.06', Cl: '35.45',
  K: '39.098', Ca: '40.078', Ti: '47.867', V: '50.942', Cr: '51.996', Mn: '54.938', Fe: '55.845',
  Co: '58.933', Ni: '58.693', Cu: '63.546', Zn: '65.38', Ga: '69.723', Ge: '72.630', As: '74.922',
  Se: '78.971', Br: '79.904', Rb: '85.468', Sr: '87.62', Y: '88.906', Zr: '91.222', Mo: '95.95',
  Ag: '107.87', Cd: '112.41', In: '114.82', Sn: '118.71', Sb: '121.76', Te: '127.60', I: '126.90',
  Cs: '132.91', Ba: '137.33', La: '138.91', Ce: '140.12', W: '183.84', Hg: '200.59', Tl: '204.38',
  Pb: '207.2', Bi: '208.98',
};

// Chỉ gồm 8 nguyên tố lớp đang dùng. Nguyên tố khác phải tự điền, app không tự thêm.
export const TREN_LOP = { H: '1', O: '16', Na: '23', Mg: '24', S: '32', Cl: '35.5', K: '39', Ca: '40' };

export const TEN_BO = { lop: 'Trên lớp', iupac: 'Chính xác (IUPAC)' };

export const MAC_DINH_NTK = { bo: 'lop', suaLop: {}, suaIupac: {} };

/** Bộ đang dùng, đã gộp các số người dùng sửa tay. */
export function layBo(ntk = MAC_DINH_NTK) {
  const lop = ntk.bo !== 'iupac';
  return {
    ma: lop ? 'lop' : 'iupac',
    ten: TEN_BO[lop ? 'lop' : 'iupac'],
    gia: lop ? { ...TREN_LOP, ...ntk.suaLop } : { ...IUPAC, ...ntk.suaIupac },
  };
}
