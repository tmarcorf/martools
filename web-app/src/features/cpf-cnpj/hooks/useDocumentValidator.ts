import { useCallback, useMemo, useState } from 'react';
import type { DocType, ValidationResult } from '../types/cpf-cnpj.types';
import {
  DOC_LENGTH,
  hasValidCheckDigits,
  isRepeatedSequence,
  maskDocument,
  onlyDigits,
} from '../lib/document';

export { DOC_LENGTH, maskDocument, onlyDigits };

export function validateDocument(value: string, type: DocType): ValidationResult {
  const raw = onlyDigits(value);
  const expected = DOC_LENGTH[type];
  const label = type.toUpperCase();

  if (raw.length === 0) {
    return { raw, valid: false, reason: null, message: '' };
  }

  if (raw.length < expected) {
    const missing = expected - raw.length;
    return {
      raw,
      valid: false,
      reason: `faltam ${missing} dígito${missing > 1 ? 's' : ''}`,
      message: '',
    };
  }

  if (raw.length > expected) {
    return {
      raw,
      valid: false,
      reason: `${label} tem ${expected} dígitos, recebido ${raw.length}`,
      message: '',
    };
  }

  if (isRepeatedSequence(raw)) {
    return { raw, valid: false, reason: 'todos os dígitos são iguais', message: '' };
  }

  const valid = hasValidCheckDigits(raw, type);

  return {
    raw,
    valid,
    reason: valid ? null : 'dígitos verificadores inválidos',
    message: valid ? `${label} válido` : '',
  };
}

export function useDocumentValidator(type: DocType) {
  // `type` is part of the key at the call site, so switching type remounts the
  // hook with an empty value — no reset effect needed.
  const [value, setValue] = useState('');

  const masked = useMemo(() => maskDocument(value, type), [value, type]);
  const result = useMemo(() => validateDocument(value, type), [value, type]);
  const isComplete = result.raw.length === DOC_LENGTH[type];

  const handleChange = useCallback(
    (next: string) => {
      setValue(onlyDigits(next).slice(0, DOC_LENGTH[type]));
    },
    [type],
  );

  const clear = useCallback(() => setValue(''), []);

  return { value: masked, raw: result.raw, result, isComplete, handleChange, clear };
}
