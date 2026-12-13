import fs from 'node:fs';
import path from 'node:path';

export type TestCase = {
  id: string;
  title: string;
  type: 'positive' | 'negative' | 'edge';
  requirement: string;
  requirementRef?: string;
  data: Record<string, unknown>;
  expected: Record<string, unknown>;
};

export function loadCases(fileName: string): TestCase[] {
  const filePath = path.join(process.cwd(), 'data', fileName);
  const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as { cases: TestCase[] };
  return parsed.cases;
}

/** Thay {unique} trong cả data và expected (kể cả object/array lồng nhau). */
export function withUnique<T>(value: T, unique: string): T {
  if (typeof value === 'string') {
    return value.split('{unique}').join(unique) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => withUnique(item, unique)) as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      out[key] = withUnique(item, unique);
    }
    return out as T;
  }
  return value;
}

export function uniqueToken(caseId: string): string {
  return `${Date.now().toString(36)}${caseId.toLowerCase()}${Math.random().toString(36).slice(2, 6)}`;
}
