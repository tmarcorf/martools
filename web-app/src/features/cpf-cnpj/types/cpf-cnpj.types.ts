export type DocType = 'cpf' | 'cnpj';

export interface GenerationOptions {
  type: DocType;
  formatted: boolean;
}

export interface GeneratedDocument {
  id: string;
  raw: string;
  formatted: string;
  type: DocType;
  generatedAt: Date;
}

export interface ValidationResult {
  /** Raw digits (mask stripped) */
  raw: string;
  /** Whether the document passes the check-digit validation */
  valid: boolean;
  /** Why it failed — null when valid */
  reason: string | null;
  /** Short success message */
  message: string;
}

/** Re-exported so both features share the same type */
export type { DocType as ValidatorDocType };
