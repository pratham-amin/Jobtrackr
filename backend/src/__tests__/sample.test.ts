
import { describe, test, expect } from '@jest/globals';

describe('JobTrackr Automated Testing', () => {
  test('should confirm that Jest is working', () => {
    expect(1 + 1).toBe(2);
  });

  test('should correctly identify a valid email', () => {
    const email = 'test@example.com';

    expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });
});
