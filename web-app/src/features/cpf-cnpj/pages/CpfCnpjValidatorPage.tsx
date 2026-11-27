import { useState, useCallback } from 'react';
import type { DocType } from '../types/cpf-cnpj.types';
import { useDocumentValidator } from '../hooks/useDocumentValidator';
import { ValidatorCard } from '../components/ValidatorCard';
import { ValidatorResult } from '../components/ValidatorResult';

interface ValidatorPanelProps {
  docType: DocType;
  onDocTypeChange: (type: DocType) => void;
}

function ValidatorPanel({ docType, onDocTypeChange }: ValidatorPanelProps) {
  const { value, result, isComplete, handleChange, clear } = useDocumentValidator(docType);

  return (
    <>
      <ValidatorCard
        docType={docType}
        value={value}
        result={result}
        isComplete={isComplete}
        onDocTypeChange={onDocTypeChange}
        onChange={handleChange}
        onClear={clear}
      />
      <ValidatorResult docType={docType} result={result} isComplete={isComplete} />
    </>
  );
}

export function CpfCnpjValidatorPage() {
  const [docType, setDocType] = useState<DocType>('cpf');

  const handleDocTypeChange = useCallback((type: DocType) => {
    setDocType(type);
  }, []);

  return (
    <section className="section generator-page">
      <div className="section__inner">
        <div className="section-divider">// validador-cpf-cnpj</div>

        {/* key remounts the panel, clearing the input when the type changes */}
        <ValidatorPanel key={docType} docType={docType} onDocTypeChange={handleDocTypeChange} />
      </div>
    </section>
  );
}
