import { describe, expect, it } from 'vitest';
import { ValidationError } from '../errors';
import { createProfile, normalizeProfileName } from './profile';

describe('Profile', () => {
  it('normalizes whitespace in profile name', () => {
    expect(normalizeProfileName('  Ana   Maria  ')).toBe('Ana Maria');
    expect(createProfile('  Ana   Maria  ')).toEqual({ name: 'Ana Maria' });
  });

  it('rejects empty or too long names', () => {
    expect(() => createProfile('   ')).toThrow(ValidationError);
    expect(() => createProfile('a'.repeat(41))).toThrow(ValidationError);
  });
});
