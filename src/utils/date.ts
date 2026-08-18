import type { DocumentStatus } from '@/types/models';
import { doesDocumentTypeRequireExpiration } from './documentData';

export const EXPIRATION_WARNING_DAYS = 30;

export function formatDate(value?: string): string {
  if (!value || value === 'N/A') return 'Non applicable';
  const [year, month, day] = value.split('-');
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export function toLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function daysUntil(value: string): number {
  const target = new Date(`${value}T23:59:59`);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / 86_400_000);
}

export function getDocumentStatus(
  expirationDate?: string,
  documentType?: string,
  thresholdDays: number = EXPIRATION_WARNING_DAYS,
): DocumentStatus {
  if (documentType && !doesDocumentTypeRequireExpiration(documentType)) {
    return 'upToDate';
  }
  if (!expirationDate || expirationDate === 'N/A') {
    return 'upToDate';
  }
  const remainingDays = daysUntil(expirationDate);
  if (remainingDays < 0) return 'expired';
  if (remainingDays <= thresholdDays) return 'expiringSoon';
  return 'upToDate';
}

export function isValidDateOrder(start: string, end?: string): boolean {
  return !end || new Date(end).getTime() > new Date(start).getTime();
}
