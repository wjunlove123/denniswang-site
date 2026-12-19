import type { SheetSectionId } from '@/data/site';

const VALID_SHEET_IDS = new Set<SheetSectionId>([
  'services',
  'practice',
  'opensource',
  'notes',
  'contact',
]);

const SHEET_HASH_RE = /^#sheet\/([a-z]+)$/;

export function isValidSheetId(value: string): value is SheetSectionId {
  return VALID_SHEET_IDS.has(value as SheetSectionId);
}

export function parseSheetHash(hash: string): SheetSectionId | null {
  const match = SHEET_HASH_RE.exec(hash);
  if (!match) return null;
  const candidate = match[1];
  return isValidSheetId(candidate) ? candidate : null;
}

export function toSheetHash(id: SheetSectionId): string {
  return `#sheet/${id}`;
}
