import { describe, expect, it } from 'vitest';
import {
  DOC_LENGTH,
  checkDigits,
  hasValidCheckDigits,
  isRepeatedSequence,
  maskDocument,
  onlyDigits,
  withCheckDigits,
} from './document';
import { validateDocument } from '../hooks/useDocumentValidator';

describe('onlyDigits', () => {
  it('strips masks and junk', () => {
    expect(onlyDigits('111.444.777-35')).toBe('11144477735');
    expect(onlyDigits('11.222.333/0001-81')).toBe('11222333000181');
    expect(onlyDigits('abc')).toBe('');
  });
});

describe('checkDigits / withCheckDigits — CPF', () => {
  it('computes the known check digits', () => {
    const base = '111444777'.split('').map(Number);
    expect(checkDigits(base, 'cpf')).toEqual([3, 5]);
    expect(withCheckDigits(base, 'cpf')).toBe('11144477735');
  });

  it('computes another known CPF', () => {
    expect(withCheckDigits('529982247'.split('').map(Number), 'cpf')).toBe('52998224725');
  });
});

describe('checkDigits / withCheckDigits — CNPJ', () => {
  it('computes the known check digits', () => {
    const base = '112223330001'.split('').map(Number);
    expect(checkDigits(base, 'cnpj')).toEqual([8, 1]);
    expect(withCheckDigits(base, 'cnpj')).toBe('11222333000181');
  });
});

describe('isRepeatedSequence', () => {
  it('detects repeated digits', () => {
    expect(isRepeatedSequence('11111111111')).toBe(true);
    expect(isRepeatedSequence('00000000000000')).toBe(true);
    expect(isRepeatedSequence('11144477735')).toBe(false);
  });
});

describe('hasValidCheckDigits', () => {
  it('accepts valid documents', () => {
    expect(hasValidCheckDigits('11144477735', 'cpf')).toBe(true);
    expect(hasValidCheckDigits('11222333000181', 'cnpj')).toBe(true);
  });

  it('rejects wrong length, repeated digits and bad DV', () => {
    expect(hasValidCheckDigits('1114447773', 'cpf')).toBe(false);
    expect(hasValidCheckDigits('11111111111', 'cpf')).toBe(false);
    expect(hasValidCheckDigits('12345678900', 'cpf')).toBe(false);
    expect(hasValidCheckDigits('11222333000182', 'cnpj')).toBe(false);
  });
});

describe('generation and validation never drift apart', () => {
  const randomBase = (length: number) =>
    Array.from({ length }, () => Math.floor(Math.random() * 10));

  it('every generated CPF validates', () => {
    for (let i = 0; i < 500; i++) {
      const raw = withCheckDigits(randomBase(9), 'cpf');
      expect(hasValidCheckDigits(raw, 'cpf')).toBe(true);
      expect(validateDocument(raw, 'cpf').valid).toBe(true);
    }
  });

  it('every generated CNPJ validates', () => {
    for (let i = 0; i < 500; i++) {
      const raw = withCheckDigits([...randomBase(8), 0, 0, 0, 1], 'cnpj');
      expect(hasValidCheckDigits(raw, 'cnpj')).toBe(true);
      expect(validateDocument(raw, 'cnpj').valid).toBe(true);
    }
  });

  it('flipping any single digit breaks the document', () => {
    for (let i = 0; i < 50; i++) {
      const raw = withCheckDigits(randomBase(9), 'cpf');
      const pos = i % 11;
      const next = (Number(raw[pos]) + 1 + Math.floor(Math.random() * 9)) % 10;
      const tampered =
        raw.slice(0, pos) + String(next === Number(raw[pos]) ? (next + 1) % 10 : next) + raw.slice(pos + 1);
      expect(hasValidCheckDigits(tampered, 'cpf')).toBe(false);
    }
  });
});

describe('validateDocument — CPF', () => {
  it('accepts valid CPFs', () => {
    expect(validateDocument('111.444.777-35', 'cpf').valid).toBe(true);
    expect(validateDocument('529.982.247-25', 'cpf').valid).toBe(true);
  });

  it('rejects a bad check digit pair', () => {
    const r = validateDocument('123.456.789-00', 'cpf');
    expect(r.valid).toBe(false);
    expect(r.reason).toBe('dígitos verificadores inválidos');
  });

  it('rejects repeated digits', () => {
    expect(validateDocument('111.111.111-11', 'cpf').reason).toBe('todos os dígitos são iguais');
  });

  it('reports how many digits are missing', () => {
    expect(validateDocument('111.444.777-3', 'cpf').reason).toBe('faltam 1 dígito');
    expect(validateDocument('111.444.77', 'cpf').reason).toBe('faltam 3 dígitos');
  });

  it('reports overflow', () => {
    expect(validateDocument('111.444.777-350', 'cpf').reason).toBe('CPF tem 11 dígitos, recebido 12');
  });

  it('treats empty input as not-an-error', () => {
    const r = validateDocument('', 'cpf');
    expect(r.valid).toBe(false);
    expect(r.reason).toBeNull();
  });
});

describe('validateDocument — CNPJ', () => {
  it('accepts a valid CNPJ', () => {
    expect(validateDocument('11.222.333/0001-81', 'cnpj').valid).toBe(true);
  });

  it('rejects a bad check digit', () => {
    expect(validateDocument('11.222.333/0001-82', 'cnpj').reason).toBe(
      'dígitos verificadores inválidos',
    );
  });

  it('rejects zeros', () => {
    expect(validateDocument('00.000.000/0000-00', 'cnpj').reason).toBe(
      'todos os dígitos são iguais',
    );
  });

  it('reports missing digits', () => {
    expect(validateDocument('11.222.333/0001', 'cnpj').reason).toBe('faltam 2 dígitos');
  });
});

describe('maskDocument', () => {
  it('masks complete documents', () => {
    expect(maskDocument('12345678901', 'cpf')).toBe('123.456.789-01');
    expect(maskDocument('11222333000181', 'cnpj')).toBe('11.222.333/0001-81');
  });

  it('masks partially typed documents', () => {
    expect(maskDocument('1234', 'cpf')).toBe('123.4');
    expect(maskDocument('112223330001', 'cnpj')).toBe('11.222.333/0001');
  });

  it('drops digits beyond the limit', () => {
    expect(maskDocument('1234567890123', 'cpf')).toBe('123.456.789-01');
    expect(maskDocument('1122233300018199', 'cnpj')).toBe('11.222.333/0001-81');
  });

  it('keeps DOC_LENGTH in sync with the masks', () => {
    expect(DOC_LENGTH.cpf).toBe(11);
    expect(DOC_LENGTH.cnpj).toBe(14);
  });
});
