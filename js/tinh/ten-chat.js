// Tên gọi của muối, hydrat, khoáng và việc nhận ra ion chung. Không chứa số liệu độ tan.
import { phanTich, khoaChat } from './cong-thuc.js';
import { vietNguyen } from './lam-tron.js';

const CATION = {
  NH4: 'amoni', Na: 'natri', K: 'kali', Li: 'liti', Rb: 'rubiđi', Cs: 'xesi', Mg: 'magie', Ca: 'canxi',
  Sr: 'stronti', Ba: 'bari', Al: 'nhôm', Fe: 'sắt', Cu: 'đồng', Zn: 'kẽm', Mn: 'mangan', Ni: 'niken', Co: 'coban',
};
const ANION = {
  Cl: 'clorua', Br: 'bromua', I: 'iotua', F: 'florua', NO3: 'nitrat', NO2: 'nitrit', SO4: 'sunfat', SO3: 'sunfit',
  HSO4: 'hiđrosunfat', S2O3: 'thiosunfat', CO3: 'cacbonat', HCO3: 'hiđrocacbonat', PO4: 'photphat',
  HPO4: 'hiđrophotphat', H2PO4: 'đihiđrophotphat', OH: 'hiđroxit', ClO3: 'clorat', ClO4: 'peclorat',
  CrO4: 'cromat', Cr2O7: 'đicromat', B4O7: 'tetraborat',
};
const gop = (o) => Object.keys(o).sort((a, b) => b.length - a.length).join('|');
const MAU_MUOI = new RegExp(`^\\(?(${gop(CATION)})\\)?(\\d*)\\(?(${gop(ANION)})\\)?(\\d*)$`);

// [công thức, tên khoáng, các tên khác hay gặp]
const DS_KHOANG = [
  ['NaCl', 'halit', 'muối mỏ'],
  ['KCl', 'xinvin', 'sylvin', 'sylvit', 'xinvit'],
  ['NaCl·2H2O', 'hiđrohalit', 'hydrohalit'],
  ['KCl·MgCl2·6H2O', 'cacnalit', 'carnallite', 'carnalit', 'cacnalite'],
  ['MgCl2·6H2O', 'bisofit', 'bischofite', 'bisophit', 'bischofit'],
  ['MgSO4·7H2O', 'epsomit', 'epsomite', 'muối epsom'],
  ['MgSO4·6H2O', 'hexahiđrit', 'hexahydrit', 'hexahydrite'],
  ['MgSO4·H2O', 'kizerit', 'kieserit', 'kieserite', 'kiserit'],
  ['Na2SO4', 'thenardit', 'tenardit', 'thenardite'],
  ['Na2SO4·10H2O', 'mirabilit', 'mirabilite', 'muối glauber'],
  ['K2SO4', 'arcanit', 'arcanite'],
  ['K3Na(SO4)2', 'glaserit', 'glaserite', 'aphthitalit'],
  ['Na2SO4·MgSO4·4H2O', 'astrakhanit', 'astrakhanite', 'bloedit', 'blodit', 'bloedite'],
  ['3Na2SO4·MgSO4', 'vanthoffit', 'vanthoffite'],
  ['K2SO4·MgSO4·6H2O', 'schoenit', 'schönit', 'picromerit', 'senit'],
  ['K2SO4·MgSO4·4H2O', 'leonit', 'leonite'],
  ['K2SO4·2MgSO4', 'langbeinit', 'langbeinite'],
  ['KCl·MgSO4·3H2O', 'kainit', 'kainite', 'cainit'],
  ['CaSO4·2H2O', 'thạch cao', 'gypsum', 'gips'],
  ['CaSO4', 'anhiđrit', 'anhydrit', 'anhydrite'],
  ['K2SO4·CaSO4·H2O', 'syngenit', 'syngenite'],
  ['Na2SO4·CaSO4', 'glauberit', 'glauberite'],
  ['Na2CO3·10H2O', 'natron', 'xô đa tinh thể'],
  ['Na2CO3·H2O', 'thermonatrit'],
  ['Na2CO3·NaHCO3·2H2O', 'trona'],
  ['CaCl2·6H2O', 'antarcticit'],
  ['KNO3', 'diêm tiêu kali', 'diêm tiêu'],
  ['NaNO3', 'diêm tiêu natri', 'diêm tiêu chile'],
];
const khongDau = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
const THEO_KHOA = new Map(DS_KHOANG.map(([ct, ten]) => [khoaChat(ct), ten]));
const THEO_TEN = new Map(DS_KHOANG.flatMap(([ct, ...ten]) => ten.map((t) => [khongDau(t), ct])));

/** Tên khoáng của chất, '' nếu không có. */
export const tenKhoang = (congThuc) => THEO_KHOA.get(khoaChat(congThuc)) || '';

/** Công thức ứng với tên khoáng người dùng gõ ("Cacnalit"), null nếu không biết. */
export const congThucTheoTen = (ten) => THEO_TEN.get(khongDau(String(ten))) || null;

/** { cation, anion } của một muối đơn khan, null nếu không nhận ra. */
export function tachIon(congThuc) {
  const { phan } = phanTich(congThuc);
  const m = phan.length === 1 && MAU_MUOI.exec(phan[0].goc);
  return m ? { cation: m[1], anion: m[3] } : null;
}

/** Ion chung của hai muối, null nếu không có, undefined nếu không nhận ra được. */
export function ionChung(ct1, ct2) {
  const a = tachIon(ct1);
  const b = tachIon(ct2);
  if (!a || !b) return undefined;
  if (a.cation === b.cation) return a.cation;
  if (a.anion === b.anion) return a.anion;
  return null;
}

/** "magie sunfat ngậm 7 nước", "muối kép kali clorua – magie clorua ngậm 6 nước", '' nếu không rõ. */
export function tenChat(congThuc) {
  const { phan } = phanTich(congThuc);
  const laNuoc = (p) => p.goc === 'H2O';
  if (phan.length === 1 && laNuoc(phan[0])) return 'nước';
  const muoi = phan.filter((p) => !laNuoc(p)).map((p) => MAU_MUOI.exec(p.goc));
  if (!muoi.length || muoi.some((m) => !m)) return '';
  const ten = muoi.map((m) => `${CATION[m[1]]} ${ANION[m[3]]}`).join(' – ');
  const nuoc = phan.filter(laNuoc).reduce((t, p) => t + p.heSo.so(), 0);
  return (muoi.length > 1 ? 'muối kép ' : '') + ten + (nuoc ? ` ngậm ${vietNguyen(nuoc)} nước` : '');
}
