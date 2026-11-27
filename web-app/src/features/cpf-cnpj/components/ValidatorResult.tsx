import type { DocType, ValidationResult } from '../types/cpf-cnpj.types';

interface ValidatorResultProps {
  docType: DocType;
  result: ValidationResult;
  isComplete: boolean;
}

export function ValidatorResult({ docType, result, isComplete }: ValidatorResultProps) {
  if (result.raw.length === 0) {
    return (
      <div className="result-display">
        <div className="result-display__empty">
          <span className="hero__prompt">
            <span className="hero__prompt-char">$</span> aguardando documento...
          </span>
        </div>
      </div>
    );
  }

  const isValid = isComplete && result.valid;

  return (
    <div className="result-display">
      <div className="result-display__items">
        <div
          className={`result-display__item validator-result__item ${
            isValid ? 'validator-result__item--valid' : 'validator-result__item--invalid'
          }`}
        >
          <div className="validator-result__content">
            <div className="validator-result__line">
              <span
                className={`validator-result__status ${
                  isValid ? 'validator-result__status--valid' : 'validator-result__status--invalid'
                }`}
              >
                {isValid ? 'válido' : 'inválido'}
              </span>
              <span className="result-display__badge">{docType.toUpperCase()}</span>
            </div>
            <span className="validator-result__message">
              {isValid ? result.message : result.reason}
            </span>
          </div>
          <span className="validator-result__digits">{result.raw}</span>
        </div>
      </div>
    </div>
  );
}
