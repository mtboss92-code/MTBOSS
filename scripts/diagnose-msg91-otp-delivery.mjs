/**
 * Read-only MSG91 OTP delivery diagnosis (no SendOTP).
 * Usage:
 *   node scripts/diagnose-msg91-otp-delivery.mjs
 *   node scripts/diagnose-msg91-otp-delivery.mjs --a 91XXXXXXXXXX --b 91YYYYYYYYYY
 *
 * Never prints AuthKey, OTP, or full mobiles (masked only).
 */

import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function loadEnvFile() {
  const envPath = path.join(root, '.env');
  if (!fs.existsSync(envPath)) return;
  const text = fs.readFileSync(envPath, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function argValue(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return null;
}

function mask(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '');
  if (digits.length < 6) return '******';
  return `${digits.slice(0, 2)}${'*'.repeat(Math.max(4, digits.length - 6))}${digits.slice(-4)}`;
}

loadEnvFile();

const clientPath = path.join(root, 'src/lib/msg91-client.js');
const { msg91GetOtpDeliveryReport, maskMobile, classifyDeliveryFailure } = await import(
  pathToFileURL(clientPath).href
);

if (!process.env.MSG91_AUTH_KEY?.trim()) {
  console.error('MSG91_AUTH_KEY is not set. Cannot fetch delivery reports.');
  process.exit(1);
}

const end = new Date();
const start = new Date(end.getTime() - 2 * 24 * 60 * 60 * 1000);
const startDate = start.toISOString().slice(0, 10);
const endDate = end.toISOString().slice(0, 10);

const filterA = argValue('--a');
const filterB = argValue('--b');

console.log('Fetching MSG91 OTP reports', { startDate, endDate, limit: 100 });

const result = await msg91GetOtpDeliveryReport({
  startDate,
  endDate,
  limit: 100,
});

const reports = result.reports || [];
console.log(`Fetched ${reports.length} report row(s). HTTP ${result.httpStatus}`);

function summarize(label, matcher) {
  const rows = matcher
    ? reports.filter((r) => {
        const raw = `${r.mobileMasked || ''}`.replace(/\*/g, '');
        // Matcher is full international digits; compare last 4 + prefix when masked.
        const digits = String(matcher).replace(/\D/g, '');
        return (
          (r.mobileMasked && r.mobileMasked.endsWith(digits.slice(-4))) ||
          String(r.requestId || '').includes(digits.slice(-4))
        );
      })
    : reports.slice(0, 10);

  console.log(`\n=== ${label} ===`);
  if (!rows.length) {
    console.log('No matching rows in the last ~3 days of OTP logs.');
    return;
  }
  for (const row of rows.slice(0, 10)) {
    console.log({
      requestId: row.requestId,
      mobile: row.mobileMasked || mask(matcher),
      status: row.status,
      rawStatus: row.rawStatus,
      failureReason: row.failureReason,
      failureClass: row.failureClass || classifyDeliveryFailure(row.failureReason),
      statusCode: row.statusCode,
      templateId: row.templateId,
      deliveredAt: row.deliveredAt,
    });
  }
}

summarize('Recent sample (masked)', null);
if (filterA) summarize(`Number A ${maskMobile(filterA)}`, filterA);
if (filterB) summarize(`Number B ${maskMobile(filterB)}`, filterB);

console.log('\nNote: This script does not send OTP. Compare failureReason from MSG91 only.');
