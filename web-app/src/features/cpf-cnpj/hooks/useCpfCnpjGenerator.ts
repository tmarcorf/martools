import { useCallback, useEffect, useRef, useState } from 'react';
import type { GeneratedDocument, GenerationOptions } from '../types/cpf-cnpj.types';
import { withCheckDigits } from '../lib/document';

function generateDigits(count: number): number[] {
  return Array.from({ length: count }, () => Math.floor(Math.random() * 10));
}

/**
 * CPF: 9 random digits + 2 check digits.
 * CNPJ: 8 random base digits + 0001 (branch) + 2 check digits.
 * The check-digit math lives in lib/document.ts so generating and validating
 * can never drift apart.
 */
function generateRaw(type: 'cpf' | 'cnpj'): string {
  const base = type === 'cpf' ? generateDigits(9) : [...generateDigits(8), 0, 0, 0, 1];
  return withCheckDigits(base, type);
}

export function formatCpf(raw: string): string {
  return raw.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}

export function formatCnpj(raw: string): string {
  return raw.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

export function useCpfCnpjGenerator() {
  const [generatedDocs, setGeneratedDocs] = useState<GeneratedDocument[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const generate = useCallback((options: GenerationOptions) => {
    setIsGenerating(true);

    timeoutRef.current = setTimeout(() => {
      const raw = generateRaw(options.type);
      const formatted = options.type === 'cpf' ? formatCpf(raw) : formatCnpj(raw);

      const doc: GeneratedDocument = {
        id: `${options.type}-${Date.now()}`,
        raw,
        formatted,
        type: options.type,
        generatedAt: new Date(),
      };

      setGeneratedDocs([doc]);
      setIsGenerating(false);
    }, 120);
  }, []);

  return { generate, generatedDocs, isGenerating };
}
