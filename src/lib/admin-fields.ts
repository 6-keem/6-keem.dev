// Field definitions and validation shared by admin API routes (server) and
// admin edit forms (client). Keep this file free of server-only imports.
import type { Locale } from '@/config/types';

export const LOCALES: Locale[] = ['ko', 'en', 'jp'];

// Error code an admin API returns when a delete needs a fresh sign-in.
export const REAUTH_REQUIRED = 'REAUTH_REQUIRED';

export interface FieldDef {
  name: string;
  label: string;
  // Stored as <name>_ko, <name>_en, <name>_jp; every language is required.
  localized?: boolean;
  required?: boolean;
  kind?: 'text' | 'textarea' | 'number';
  rows?: number; // textarea height, default 5
  options?: { value: string; label: string }[];
}

export type FieldValue = string | number | null;

export const localizedKey = (name: string, locale: Locale) => `${name}_${locale}`;

// Trims and type-converts the submitted values of `fields`, ignoring any other
// keys. `errors` lists every field that is empty or invalid.
export function validateFields(input: Record<string, unknown>, fields: FieldDef[]) {
  const values: Record<string, FieldValue> = {};
  const errors: string[] = [];

  for (const f of fields) {
    if (f.localized) {
      for (const l of LOCALES) {
        const key = localizedKey(f.name, l);
        const v = String(input[key] ?? '').trim();
        if (!v) errors.push(`${f.label} (${l.toUpperCase()})`);
        values[key] = v;
      }
      continue;
    }

    const raw = String(input[f.name] ?? '').trim();
    if (!raw) {
      if (f.required) errors.push(f.label);
      values[f.name] = f.kind === 'number' ? 0 : null;
      continue;
    }
    if (f.options && !f.options.some((o) => o.value === raw)) {
      errors.push(f.label);
      continue;
    }
    if (f.kind === 'number') {
      const n = Number(raw);
      if (!Number.isInteger(n)) errors.push(f.label);
      values[f.name] = n;
      continue;
    }
    values[f.name] = raw;
  }

  return { values, errors };
}
