import type { TransactionType } from '../types/finance';

export interface QuickTransactionTemplate {
  id: string;
  label: string;
  type: TransactionType;
  title: string;
  amount: number;
  categoryName: string;
  accountId: string;
  note: string;
  createdAt: number;
}

const MAX_TEMPLATES = 12;

function getStorageKey(ownerId?: string): string {
  const safe = (ownerId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'guest';
  return `anamsel_quick_templates_${safe}`;
}

export function loadQuickTemplates(ownerId?: string): QuickTransactionTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(getStorageKey(ownerId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is QuickTransactionTemplate =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.amount === 'number' &&
          Number.isFinite(item.amount) &&
          item.amount > 0 &&
          (item.type === 'pemasukan' || item.type === 'pengeluaran')
      )
      .slice(0, MAX_TEMPLATES);
  } catch {
    return [];
  }
}

export function saveQuickTemplates(
  templates: QuickTransactionTemplate[],
  ownerId?: string
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getStorageKey(ownerId),
      JSON.stringify(templates.slice(0, MAX_TEMPLATES))
    );
  } catch {
    // ignore storage quota errors
  }
}

export function addQuickTemplate(
  input: Omit<QuickTransactionTemplate, 'id' | 'createdAt'>,
  ownerId?: string
): QuickTransactionTemplate[] {
  const existing = loadQuickTemplates(ownerId);
  const nextItem: QuickTransactionTemplate = {
    ...input,
    id: `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
  };
  const deduped = existing.filter(
    (t) =>
      !(
        t.type === nextItem.type &&
        t.title.trim().toLowerCase() === nextItem.title.trim().toLowerCase() &&
        t.amount === nextItem.amount
      )
  );
  const updated = [nextItem, ...deduped].slice(0, MAX_TEMPLATES);
  saveQuickTemplates(updated, ownerId);
  return updated;
}

export function removeQuickTemplate(id: string, ownerId?: string): QuickTransactionTemplate[] {
  const existing = loadQuickTemplates(ownerId);
  const updated = existing.filter((t) => t.id !== id);
  saveQuickTemplates(updated, ownerId);
  return updated;
}
