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
  kind?: 'text' | 'textarea' | 'number' | 'date';
  rows?: number; // textarea height, default 5
  maxLength?: number; // longest accepted text (after trimming)
  options?: { value: string; label: string }[];
  // Set once when the item is created (e.g. an uploaded file's path): forms
  // show it but never edit it, and updates leave it as it is.
  readOnly?: boolean;
}

export type FieldValue = string | number | null;

// True for a real calendar date written as YYYY-MM-DD.
export const isIsoDate = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

export const localizedKey = (name: string, locale: Locale) => `${name}_${locale}`;

// `fields` as edited in one language: a localized field becomes the single
// (required) field of that locale.
export const localeFields = (fields: FieldDef[], locale: Locale): FieldDef[] =>
  fields.map((f) =>
    f.localized
      ? { ...f, name: localizedKey(f.name, locale), label: `${f.label} (${locale.toUpperCase()})`, localized: false, required: true }
      : f
  );

// Fields an update (PATCH) may change.
export const editableFields = (fields: FieldDef[]) => fields.filter((f) => !f.readOnly);

// The form keys of `fields`: <name>_<locale> for localized ones, <name> otherwise.
export const fieldKeys = (fields: FieldDef[]) =>
  fields.flatMap((f) => (f.localized ? LOCALES.map((l) => localizedKey(f.name, l)) : [f.name]));

// A row's values for `fields` as form strings (null becomes '').
export function toFormValues(fields: FieldDef[], row: Record<string, unknown>) {
  const out: Record<string, string> = {};
  for (const k of fieldKeys(fields)) out[k] = row[k] == null ? '' : String(row[k]);
  return out;
}

// Trims and type-converts the submitted values of `fields`, ignoring any other
// keys. `errors` lists every field that is empty or invalid. With `partial`
// (updates) a key that is missing means unchanged, while one that is present
// but empty is cleared (or an error if the field is required).
export function validateFields(input: Record<string, unknown>, fields: FieldDef[], partial = false) {
  const values: Record<string, FieldValue> = {};
  const errors: string[] = [];

  for (const f of fields) {
    if (f.localized) {
      for (const l of LOCALES) {
        const key = localizedKey(f.name, l);
        if (partial && input[key] === undefined) continue;
        const v = String(input[key] ?? '').trim();
        if (!v) errors.push(`${f.label} (${l.toUpperCase()})`);
        values[key] = v;
      }
      continue;
    }

    // An editor tab opened before a deploy does not know newer fields: leave
    // what is stored alone instead of clearing it.
    if ((partial || !f.required) && input[f.name] === undefined) continue;

    const raw = String(input[f.name] ?? '').trim();
    if (!raw) {
      if (f.required) errors.push(f.label);
      values[f.name] = f.kind === 'number' ? 0 : null;
      continue;
    }
    if (f.maxLength && raw.length > f.maxLength) {
      errors.push(f.label);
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
