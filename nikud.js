// ===== נתוני הניקוד =====
const NIKUD = [
  { sign: '\u05B7', name: 'פַּתַח',  color: '#FF6B6B', vowelHint: 'ah' },
  { sign: '\u05B8', name: 'קָמַץ',  color: '#4ECDC4', vowelHint: 'aw' },
  { sign: '\u05B4', name: 'חִירִיק', color: '#45B7D1', vowelHint: 'ee' },
  { sign: '\u05B5', name: 'צֵרֵה',  color: '#96CEB4', vowelHint: 'eh' },
  { sign: '\u05B6', name: 'סֶגוֹל', color: '#FBBF24', vowelHint: 'eh' },
  { sign: '\u05B9', name: 'חוֹלָם', color: '#DDA0DD', vowelHint: 'oh' },
  { sign: '\u05BB', name: 'קוּבּוּץ',color: '#F97316', vowelHint: 'oo' },
];

// ===== שלבים =====
const NIKUD_LEVELS = [
  { level: 1, letter: 'א', nikud: ['\u05B7', '\u05B8', '\u05B4'],                       hitsNeeded: 6,  name: 'שלב א׳' },
  { level: 2, letter: 'ב', nikud: ['\u05B7', '\u05B8', '\u05B4', '\u05B5'],              hitsNeeded: 8,  name: 'שלב ב׳' },
  { level: 3, letter: 'מ', nikud: ['\u05B7', '\u05B8', '\u05B4', '\u05B5', '\u05B6'],    hitsNeeded: 10, name: 'שלב ג׳' },
  { level: 4, letter: 'ש', nikud: ['\u05B7', '\u05B8', '\u05B4', '\u05B5', '\u05B9'],    hitsNeeded: 10, name: 'שלב ד׳' },
  { level: 5, letter: 'ל', nikud: ['\u05B7', '\u05B8', '\u05B4', '\u05B5', '\u05B9', '\u05BB'], hitsNeeded: 12, name: 'שלב ה׳' },
  { level: 6, letter: 'ד', nikud: ['\u05B7', '\u05B8', '\u05B4', '\u05B5', '\u05B6', '\u05B9', '\u05BB'], hitsNeeded: 14, name: 'שלב ו׳' },
  { level: 7, letter: 'ר', nikud: ['\u05B7', '\u05B8', '\u05B4', '\u05B5', '\u05B6', '\u05B9', '\u05BB'], hitsNeeded: 14, name: 'שלב ז׳' },
  { level: 8, letter: 'כ', nikud: ['\u05B7', '\u05B8', '\u05B4', '\u05B5', '\u05B6', '\u05B9', '\u05BB'], hitsNeeded: 16, name: 'שלב ח׳ (אלוף!)' },
];

// עזר: קבל נתוני ניקוד לפי תו
function getNikudData(sign) {
  return NIKUD.find(n => n.sign === sign) || { sign, name: sign, color: '#888', vowelHint: '' };
}
