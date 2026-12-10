import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const validationPath = path.join(__dirname, '../src/lib/validation.js');

describe('normalizePhone (Indian mobile)', () => {
  it('keeps a plain 10-digit mobile', async () => {
    const { normalizePhone, isValidIndianMobile } = await import(pathToFileURL(validationPath).href);
    assert.equal(normalizePhone('9876543210'), '9876543210');
    assert.equal(isValidIndianMobile('9876543210'), true);
  });

  it('strips +91 / 91 / leading 0 instead of truncating the prefix', async () => {
    const { normalizePhone, isValidIndianMobile } = await import(
      `${pathToFileURL(validationPath).href}?t=${Date.now()}`
    );
    assert.equal(normalizePhone('+919876543210'), '9876543210');
    assert.equal(normalizePhone('919876543210'), '9876543210');
    assert.equal(normalizePhone('09876543210'), '9876543210');
    assert.equal(normalizePhone('+91 98765 43210'), '9876543210');
    assert.equal(isValidIndianMobile('+919876543210'), true);
    // Previously buggy slice(0,10) produced 9198765432
    assert.notEqual(normalizePhone('+919876543210'), '9198765432');
  });

  it('rejects invalid numbers', async () => {
    const { isValidIndianMobile } = await import(`${pathToFileURL(validationPath).href}?t=${Date.now() + 1}`);
    assert.equal(isValidIndianMobile('12345'), false);
    assert.equal(isValidIndianMobile('5876543210'), false);
  });
});

void createRequire;
