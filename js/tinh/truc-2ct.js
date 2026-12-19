// Đổi (% muối, nhiệt độ) của giản đồ 2 cấu tử sang tọa độ hình và ngược lại.
// Hình rộng 100, cao tr.cao, x sang phải, y lên trên, giống quy ước của tam giác để dùng chung khung nhìn.

/** khoang: { day, dinh } nhiệt độ; cao: chiều cao hình so với chiều rộng 100; nuocPhai: nước nằm bên phải. */
export const taoTruc = ({ khoang, cao = 80, nuocPhai = false }) => ({ ...khoang, cao, nuocPhai, kin: true });

/** { a, T } → { x, y }. */
export const sangHinh = (tr, { a, T }) => ({ x: tr.nuocPhai ? 100 - a : a, y: ((T - tr.day) * tr.cao) / (tr.dinh - tr.day) });

/** { x, y } → { a, T }. */
export const tuHinh = (tr, { x, y }) => ({ a: tr.nuocPhai ? 100 - x : x, T: tr.day + (y * (tr.dinh - tr.day)) / tr.cao });

/** Chiều cao hình cho vừa khung rộng × cao điểm ảnh, không dẹt quá cũng không cao quá. */
export const caoVua = (rong, cao) => Math.min(130, Math.max(60, (cao * 100) / Math.max(1, rong)));
