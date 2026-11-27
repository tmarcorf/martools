import type { DocType } from '../types/cpf-cnpj.types';

/** Strips everything that is not a digit. */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/** Max digits per document type. */
export const DOC_LENGTH: Record<DocType, number> = { cpf: 11, cnpj: 14 };

/**
 * Weight tables used by the modulo-11 check-digit algorithm.
 * The weights always start at (length + 1) and descend to 2, wrapping back to 9
 * after 2 — which is why the tables below are what they are.
 */
const CNPJ_WEIGHTS_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const CNPJ_WEIGHTS_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Single source of truth for the modulo-11 check-digit rule.
 *
 *   sum = Σ digit_i * weight_i
 *   rest = sum % 11
 *   digit = rest < 2 ? 0 : 11 - rest
 *
 * CPF uses descending weights (10..2 then 11..2); CNPJ uses the fixed tables
 * above. Both reduce to the same rule, so both live here.
 */
function modulo11(digits: number[], weights: number[]): number {
  const sum = digits.reduce((acc, digit, i) => acc + digit * weights[i], 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

/** Descending weights: n, n-1, ..., 2 */
function descendingWeights(length: number): number[] {
  return Array.from({ length }, (_, i) => length + 1 - i);
}

/**
 * Computes the two check digits for a document base.
 * `base` must be the digits *without* the check digits (9 for CPF, 12 for CNPJ).
 * This is the only place the check-digit math lives: the generator uses it to
 * produce documents and the validator uses it to verify them.
 */
export function checkDigits(base: number[], type: DocType): [number, number] {
  if (type === 'cpf') {
    const dv1 = modulo11(base, descendingWeights(base.length));
    const dv2 = modulo11([...base, dv1], descendingWeights(base.length + 1));
    return [dv1, dv2];
  }

  const dv1 = modulo11(base, CNPJ_WEIGHTS_1);
  const dv2 = modulo11([...base, dv1], CNPJ_WEIGHTS_2);
  return [dv1, dv2];
}

/** Builds a complete raw document (digits only) from a bare base. */
export function withCheckDigits(base: number[], type: DocType): string {
  const [dv1, dv2] = checkDigits(base, type);
  return [...base, dv1, dv2].join('');
}

/** True when every digit is the same (111.111.111-11, 00.000.000/0000-00). */
export function isRepeatedSequence(raw: string): boolean {
  return /^(\d)\1+$/.test(raw);
}

/** Verifies the check digits of a complete, digits-only document. */
export function hasValidCheckDigits(raw: string, type: DocType): boolean {
  if (raw.length !== DOC_LENGTH[type]) return false;
  if (isRepeatedSequence(raw)) return false;

  const digits = raw.split('').map(Number);
  const baseLength = DOC_LENGTH[type] - 2;
  const [dv1, dv2] = checkDigits(digits.slice(0, baseLength), type);

  return digits[baseLength] === dv1 && digits[baseLength + 1] === dv2;
}

/**
 * Applies the mask progressively while the user types.
 * CPF:  000.000.000-00
 * CNPJ: 00.000.000/0000-00
 */
export function maskDocument(value: string, type: DocType): string {
  const digits = onlyDigits(value).slice(0, DOC_LENGTH[type]);

  if (type === 'cpf') {
    return digits
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
  }

  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, '$1.$2.$3/$4-$5');
}
