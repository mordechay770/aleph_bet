// ===== נתוני האותיות העבריות =====
const HEBREW_LETTERS = [
  { letter: 'א', name: 'אלף',  color: '#FF6B6B' },
  { letter: 'ב', name: 'בית',  color: '#4ECDC4' },
  { letter: 'ג', name: 'גימל', color: '#45B7D1' },
  { letter: 'ד', name: 'דלת',  color: '#96CEB4' },
  { letter: 'ה', name: 'הא',   color: '#FBBF24' },
  { letter: 'ו', name: 'וו',   color: '#DDA0DD' },
  { letter: 'ז', name: 'זין',  color: '#F97316' },
  { letter: 'ח', name: 'חית',  color: '#FF7675' },
  { letter: 'ט', name: 'טית',  color: '#74B9FF' },
  { letter: 'י', name: 'יוד',  color: '#A29BFE' },
  { letter: 'כ', name: 'כף',   color: '#FD79A8' },
  { letter: 'ל', name: 'למד',  color: '#00B894' },
  { letter: 'מ', name: 'מם',   color: '#FDCB6E' },
  { letter: 'נ', name: 'נון',  color: '#E17055' },
  { letter: 'ס', name: 'סמך',  color: '#00CEC9' },
  { letter: 'ע', name: 'עין',  color: '#6C5CE7' },
  { letter: 'פ', name: 'פא',   color: '#FD7272' },
  { letter: 'צ', name: 'צדי',  color: '#2ECC71' },
  { letter: 'ק', name: 'קוף',  color: '#E74C3C' },
  { letter: 'ר', name: 'ריש',  color: '#3498DB' },
  { letter: 'ש', name: 'שין',  color: '#9B59B6' },
  { letter: 'ת', name: 'תו',   color: '#1ABC9C' },
];

// ===== הגדרות שלבים =====
const LEVELS = [
  { level: 1,  letters: ['א', 'ב'],                             speed: 0.7,  hitsNeeded: 8,  name: 'שלב א׳' },
  { level: 2,  letters: ['א', 'ב', 'ג'],                        speed: 0.8,  hitsNeeded: 9,  name: 'שלב ב׳' },
  { level: 3,  letters: ['א', 'ב', 'ג', 'ד'],                   speed: 0.9,  hitsNeeded: 10, name: 'שלב ג׳' },
  { level: 4,  letters: ['א', 'ב', 'ג', 'ד', 'ה'],              speed: 1.0,  hitsNeeded: 10, name: 'שלב ד׳' },
  { level: 5,  letters: ['א', 'ב', 'ג', 'ד', 'ה', 'ו'],         speed: 1.1,  hitsNeeded: 10, name: 'שלב ה׳' },
  { level: 6,  letters: ['ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח'],   speed: 1.2,  hitsNeeded: 12, name: 'שלב ו׳' },
  { level: 7,  letters: ['ה', 'ו', 'ז', 'ח', 'ט', 'י', 'כ'],   speed: 1.4,  hitsNeeded: 12, name: 'שלב ז׳' },
  { level: 8,  letters: ['ח', 'ט', 'י', 'כ', 'ל', 'מ', 'נ'],   speed: 1.5,  hitsNeeded: 12, name: 'שלב ח׳' },
  { level: 9,  letters: ['כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ'],   speed: 1.7,  hitsNeeded: 14, name: 'שלב ט׳' },
  { level: 10, letters: ['נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ר', 'ש', 'ת'], speed: 2.0, hitsNeeded: 15, name: 'שלב י׳ — אלוף!' },
];

// עזר: קבל נתוני אות לפי תו
function getLetterData(char) {
  return HEBREW_LETTERS.find(l => l.letter === char) || { letter: char, name: char, color: '#888' };
}
