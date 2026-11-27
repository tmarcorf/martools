import type { ChangeEvent } from 'react';
import type { DocType, ValidationResult } from '../types/cpf-cnpj.types';

interface ValidatorCardProps {
  docType: DocType;
  value: string;
  result: ValidationResult;
  isComplete: boolean;
  onDocTypeChange: (type: DocType) => void;
  onChange: (value: string) => void;
  onClear: () => void;
}

const PLACEHOLDER: Record<DocType, string> = {
  cpf: '000.000.000-00',
  cnpj: '00.000.000/0000-00',
};

export function ValidatorCard({
  docType,
  value,
  result,
  isComplete,
  onDocTypeChange,
  onChange,
  onClear,
}: ValidatorCardProps) {
  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <div className="card generator-card animate-fade-in">
      {/* Prompt line */}
      <div className="hero__prompt">
        <div className="hero__prompt-line">
          <span className="hero__prompt-char">$</span>
          <span className="hero__prompt-text">
            validar {docType === 'cpf' ? '--cpf' : '--cnpj'}
          </span>
          <span className="hero__cursor" />
        </div>
      </div>

      {/* Tabs */}
      <div className="generator-card__tabs">
        <button
          type="button"
          className={`generator-card__tab ${docType === 'cpf' ? 'generator-card__tab--active' : ''}`}
          onClick={() => onDocTypeChange('cpf')}
        >
          CPF
        </button>
        <button
          type="button"
          className={`generator-card__tab ${docType === 'cnpj' ? 'generator-card__tab--active' : ''}`}
          onClick={() => onDocTypeChange('cnpj')}
        >
          CNPJ
        </button>
      </div>

      {/* Controls */}
      <div className="generator-card__controls">
        <div className="generator-card__field validator-card__field">
          <label className="generator-card__label" htmlFor="validator-input">
            {docType === 'cpf' ? 'CPF' : 'CNPJ'}
          </label>
          <input
            id="validator-input"
            className={`generator-card__input validator-card__input ${
              isComplete
                ? result.valid
                  ? 'validator-card__input--valid'
                  : 'validator-card__input--invalid'
                : ''
            }`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            placeholder={PLACEHOLDER[docType]}
            value={value}
            onChange={handleInput}
            aria-invalid={isComplete && !result.valid}
          />
        </div>

        <div className="generator-card__actions">
          <button
            type="button"
            className="generator-card__btn generator-card__btn--ghost"
            onClick={onClear}
            disabled={value.length === 0}
          >
            Limpar
          </button>
        </div>
      </div>
    </div>
  );
}
