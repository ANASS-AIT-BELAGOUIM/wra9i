/**
 * Moroccan License Plate Utility & Letter Mapping
 */

export const MOROCCAN_PLATE_LETTERS: Record<string, string> = {
  A: 'أ',
  B: 'ب',
  C: 'ج',
  D: 'د',
  E: 'هـ',
  F: 'ف',
  G: 'غ',
  H: 'ح',
  I: 'ط',
  J: 'ج',
  K: 'ك',
  L: 'ل',
  M: 'م',
  N: 'ن',
  O: 'ص',
  P: 'پ',
  Q: 'ق',
  R: 'ر',
  S: 'س',
  T: 'ط',
  U: 'س',
  V: 'ش',
  W: 'و',
  X: 'ش',
  Y: 'ي',
  Z: 'ز',
};

// Reverse map for Arabic -> Latin lookup
export const ARABIC_TO_LATIN_PLATE_LETTERS: Record<string, string> = {
  'أ': 'A',
  'ا': 'A',
  'إ': 'A',
  'آ': 'A',
  'ب': 'B',
  'ج': 'C',
  'د': 'D',
  'هـ': 'E',
  'ه': 'E',
  'ف': 'F',
  'غ': 'G',
  'ح': 'H',
  'ط': 'T',
  'ك': 'K',
  'ل': 'L',
  'م': 'M',
  'ن': 'N',
  'ص': 'O',
  'پ': 'P',
  'ق': 'Q',
  'ر': 'R',
  'س': 'S',
  'ش': 'X',
  'و': 'W',
  'ي': 'Y',
  'ز': 'Z',
};

export function getArabicPlateLetter(letter: string): string {
  if (!letter) return '';
  const trimmed = letter.trim();
  const upper = trimmed.toUpperCase();
  if (MOROCCAN_PLATE_LETTERS[upper]) {
    return MOROCCAN_PLATE_LETTERS[upper];
  }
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
    if (/^[A-Za-z]$/.test(rawLetter)) {
      letter = rawLetter.toUpperCase();
      arabicLetter = getArabicPlateLetter(letter);
    } else {
      arabicLetter = rawLetter;
      letter = getLatinPlateLetter(rawLetter);
    }
  }

  const province = (parts[2] || '').replace(/[^0-9]/g, '').slice(0, 3);

  return {
    number,
    letter,
    arabicLetter: arabicLetter || (letter ? getArabicPlateLetter(letter) : ''),
    province,
  };
}

export function formatLicensePlate(number: string, letter: string, province: string): string {
  if (!number && !letter && !province) return '';
  const arabic = getArabicPlateLetter(letter) || letter;
  return `${number} | ${arabic} | ${province}`;
}

export function isValidLicensePlate(value: string): boolean {
  const { number, letter, arabicLetter, province } = parseLicensePlate(value);
  const isNumberValid = number.length >= 1 && number.length <= 5;
  const isLetterValid = letter.length === 1 || arabicLetter.length >= 1;
  const isProvinceValid = province.length >= 1 && province.length <= 3;
  return isNumberValid && isLetterValid && isProvinceValid;
}
