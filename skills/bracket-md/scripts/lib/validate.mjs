// Validate a bracket document. Zero dependencies: this mirrors schema/bracket-md.schema.json,
// and test/engine.test.mjs keeps the two in step. The lists (entrants, rounds, results)
// are checked in model.mjs, because their rules depend on each other.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, ORIENTATIONS } from './papers.mjs';
import { charCount } from './text.mjs';
import { FORMATS, buildModel } from './model.mjs';

export const LIMITS = { event: 90, kicker: 40, subtitle: 140, date: 60, venue: 80, footer: 140 };
export const REQUIRED = ['event', 'entrants'];
export const LAYOUTS = ['auto', 'one-sided', 'two-sided'];
const FIELDS = [
  '$schema', 'event', 'kicker', 'subtitle', 'date', 'venue', 'footer', 'format', 'entrants', 'rounds', 'results', 'points',
  'thirdPlace', 'layout', 'blank', 'theme', 'paper', 'orientation', 'lang',
];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

/**
 * Check a document. Returns { errors, warnings, model }; errors block rendering.
 * Options: { blank } turns on blank mode, as the --blank flag does.
 */
export function validate(doc, { blank = false } = {}) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one map of fields, such as "event:" and "entrants:"'], warnings, model: null };
  }
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (typeof doc.event !== 'string' || doc.event.trim() === '') errors.push('"event" is required: the name of the tournament');
  for (const key of ['$schema', 'kicker', 'subtitle', 'date', 'venue', 'footer', 'format', 'layout', 'theme', 'paper', 'orientation', 'lang']) {
    if (doc[key] !== undefined && doc[key] !== null && typeof doc[key] !== 'string') {
      // A bare date such as 2026-03-14 reads as text; a bare number does not.
      errors.push(`"${key}" must be text; put quotes around it`);
    }
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  for (const key of ['thirdPlace', 'blank']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'boolean') errors.push(`"${key}" must be true or false`);
  }
  const enums = [
    ['format', FORMATS], ['theme', THEME_IDS], ['paper', PAPER_IDS], ['orientation', ORIENTATIONS], ['layout', LAYOUTS],
  ];
  for (const [key, list] of enums) {
    if (typeof doc[key] === 'string' && !list.includes(doc[key])) errors.push(`"${key}" is "${doc[key]}"; use one of: ${list.join(', ')}`);
  }
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "ko" or "ar"`);

  let model = null;
  if (doc.format === undefined || FORMATS.includes(doc.format)) {
    const built = buildModel(doc, { blank });
    errors.push(...built.errors);
    warnings.push(...built.warnings);
    model = built.model;
  }
  return { errors, warnings, model: errors.length ? null : model };
}
