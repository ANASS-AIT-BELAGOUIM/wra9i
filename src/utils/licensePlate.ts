/**
 * Moroccan License Plate Utility & Letter Mapping
 */

export const MOROCCAN_PLATE_LETTERS: Record<string, string> = {
  A: 'ا',
  B: 'ب',
  C: 'ج',
  D: 'د',
  E: 'هـ',
  F: 'و',
  G: 'ز',
  H: 'ح',
  I: 'ط',
  J: 'ي',
  K: 'ك',
  L: 'ل',
  M: 'م',
  N: 'ن',
  O: 'ص',
  P: 'ض',
  Q: 'ع',
  R: 'ف',
  S: 'ق',
  T: 'ر',
  U: 'س',
  V: 'ش',
  W: 'ت',
  X: 'ث',
  Y: 'خ',
  Z: 'ذ',
};

// Reverse map for Arabic -> Latin lookup
export const ARABIC_TO_LATIN_PLATE_LETTERS: Record<string, string> = Object.entries(
  MOROCCAN_PLATE_LETTERS,
).reduce(
  (acc, [latin, arabic]) => {
    acc[arabic] = latin;
    if (arabic === 'هـ') acc['ه'] = latin;
    if (arabic === 'ا') {
      acc['أ'] = latin;
      acc['إ'] = latin;
      acc['آ'] = latin;
    }
    return acc;
  },
  {} as Record<string, string>,
);

export function getArabicPlateLetter(letter: string): string {
  if (!letter) return '';
  const trimmed = letter.trim();
  const upper = trimmed.toUpperCase();
  if (MOROCCAN_PLATE_LETTERS[upper]) {
    return MOROCCAN_PLATE_LETTERS[upper];
  }
  // If already an Arabic letter, return it
  if (ARABIC_TO_LATIN_PLATE_LETTERS[trimmed]) {
    return trimmed;
  }
  return upper;
}

export function getLatinPlateLetter(letter: string): string {
  if (!letter) return '';
  const trimmed = letter.trim();
  const upper = trimmed.toUpperCase();
  if (MOROCCAN_PLATE_LETTERS[upper]) {
    return upper;
  }
  if (ARABIC_TO_LATIN_PLATE_LETTERS[trimmed]) {
    return ARABIC_TO_LATIN_PLATE_LETTERS[trimmed];
  }
  return upper;
}

export type ParsedPlate = {
  number: string;
  letter: string;
  arabicLetter: string;
  province: string;
};

export function parseLicensePlate(value: string): ParsedPlate {
  const raw = value || '';
  const parts = raw.split(/\s*[\-\|]\s*/);
  const number = (parts[0] || '').replace(/[^0-9]/g, '').slice(0, 5);
  
  const rawLetter = (parts[1] || '').trim();
  let letter = '';
  let arabicLetter = '';

  if (rawLetter) {
    letter = getLatinPlateLetter(rawLetter).slice(0, 1);
    arabicLetter = getArabicPlateLetter(letter);
  }

  const province = (parts[2] || '').replace(/[^0-9]/g, '').slice(0, 2);

  return {
    number,
    letter,
    arabicLetter,
    province,
  };
}

export function formatLicensePlate(number: string, letter: string, province: string): string {
  if (!number && !letter && !province) return '';
  return `${number} | ${letter} | ${province}`;
}

export function isValidLicensePlate(value: string): boolean {
  const { number, letter, province } = parseLicensePlate(value);
  return number.length === 5 && letter.length === 1 && province.length === 2;
}
