import { getCaseStudy } from './case-studies';

const key = 'guangdang.saved-inspiration.v1';
type CaseStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function validSavedCases(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && Boolean(getCaseStudy(id))))];
}

export function readSavedCases(storage?: CaseStorage): string[] {
  try { return validSavedCases(JSON.parse(storage?.getItem(key) || '[]')); }
  catch { return []; }
}

export function writeSavedCases(ids: string[], storage?: CaseStorage): boolean {
  if (!storage) return false;
  try { storage.setItem(key, JSON.stringify(validSavedCases(ids))); return true; }
  catch { return false; }
}

export function toggleSavedCase(ids: string[], id: string): string[] {
  if (!getCaseStudy(id)) return validSavedCases(ids);
  return validSavedCases(ids.includes(id) ? ids.filter(saved => saved !== id) : [id, ...ids]);
}
