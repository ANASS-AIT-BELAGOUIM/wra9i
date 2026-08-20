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

import type { PlateFormat } from '@/types/models';

export type ParsedPlate = {
  number: string;
  letter: string;
  arabicLetter: string;
  province: string;
  format: PlateFormat;
};

export function parseLicensePlate(value: string, format?: PlateFormat): ParsedPlate {
  const raw = (value || '').trim();
  
  // Format 1: Cyclomoteur without Arabic letter (Format: [Numéro] | [Province], e.g. "123456 | 12")
  if (format === 'cyclomoteur') {
    const parts = raw.split(/\s*[\-\|]\s*/);
    if (parts.length >= 2) {
      const number = (parts[0] || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase();
      const province = (parts[1] || '').replace(/[^0-9]/g, '').slice(0, 2);
      return {
        number,
        letter: '',
        arabicLetter: '',
        province,
        format: 'cyclomoteur',
      };
    }
    const number = (parts[0] || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase();
    return {
      number,
      letter: '',
      arabicLetter: '',
      province: '',
      format: 'cyclomoteur',
    };
  }

  // Auto-detect 2-part plate without letter as cyclomoteur if no format provided
  if (!format) {
    const parts = raw.split(/\s*[\-\|]\s*/);
    if (parts.length === 2 && /^[a-zA-Z0-9]+$/.test(parts[0]) && /^\d+$/.test(parts[1])) {
      return {
        number: parts[0].slice(0, 6).toUpperCase(),
        letter: '',
        arabicLetter: '',
        province: parts[1].slice(0, 2),
        format: 'cyclomoteur',
      };
    }
  }

  // Format 2: Standard Moroccan Plate (Format: [Numéro] | [Lettre] | [Province], e.g. "123456 | أ | 36")
  const parts = raw.split(/\s*[\-\|]\s*/);
  const number = (parts[0] || '').replace(/[^0-9]/g, '').slice(0, 6);
  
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

  const province = (parts[2] || '').replace(/[^0-9]/g, '').slice(0, 2);

  return {
    number,
    letter,
    arabicLetter: arabicLetter || (letter ? getArabicPlateLetter(letter) : ''),
    province,
    format: format ?? 'standard',
  };
}

export function formatLicensePlate(
  number: string,
  letter?: string | null,
  province?: string | null,
  format?: PlateFormat,
): string {
  if (format === 'cyclomoteur') {
    if (number && province) {
      return `${number.trim().toUpperCase()} | ${province.trim()}`;
    }
    if (number) return number.trim().toUpperCase();
    if (province) return province.trim();
    return '';
  }

  if (!number && !letter && !province) return '';
  if (!letter && !province) return number.trim();

  const arabic = letter ? (getArabicPlateLetter(letter) || letter) : '';
  return `${number} | ${arabic} | ${province ?? ''}`;
}

export function isValidLicensePlate(value: string, format?: PlateFormat): boolean {
  if (!value || !value.trim()) return false;
  const parsed = parseLicensePlate(value, format);

  if (format === 'cyclomoteur' || parsed.format === 'cyclomoteur') {
    const isNumberValid = parsed.number.length >= 1 && parsed.number.length <= 6;
    const isProvinceValid = parsed.province.length >= 1 && parsed.province.length <= 2;
    return isNumberValid && isProvinceValid;
  }

  const isNumberValid = parsed.number.length >= 1 && parsed.number.length <= 6;
  const isLetterValid = parsed.letter.length === 1 || parsed.arabicLetter.length >= 1;
  const isProvinceValid = parsed.province.length >= 1 && parsed.province.length <= 2;
  return isNumberValid && isLetterValid && isProvinceValid;
}

