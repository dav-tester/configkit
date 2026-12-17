export interface LoadOptions {
  /** base object merged first (defaults) */
  base?: Record<string, unknown>;
  /** JSON file to read; missing file is ignored unless allowMissingFile is false */
  file?: string | null;
  /** prefix stripped from environment variable names (default '') */
  envPrefix?: string;
  /** environment source (defaults to process.env) */
  environment?: Record<string, string | undefined>;
  /** convert 'true'/'false'/'null'/numbers/JSON strings (default true) */
  coerce?: boolean;
  allowMissingFile?: boolean;
}

export declare function load(options?: LoadOptions): Record<string, unknown>;
export declare function merge(
  base: Record<string, unknown>,
  next: Record<string, unknown>,
): Record<string, unknown>;
export declare function fromEnv(
  prefix?: string,
  env?: Record<string, string | undefined>,
): Record<string, unknown>;
export declare function get<T = unknown>(
  obj: Record<string, unknown>,
  dotted: string,
  fallback?: T,
): T;
export declare function set(
  obj: Record<string, unknown>,
  dotted: string,
  value: unknown,
): Record<string, unknown>;
export declare function getDefaults(): LoadOptions;
