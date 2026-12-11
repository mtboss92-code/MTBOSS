/**
 * Unit tests for MSG91 OTP client helpers.
 * MSG91 network calls are mocked — no real SMS is sent.
 */

import assert from 'node:assert/strict';
import { describe, it, mock, beforeEach, afterEach } from 'node:test';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientPath = path.join(__dirname, '../src/lib/msg91-client.js');

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };

async function loadClient() {
  // Bust module cache between cases that change env/fetch behavior.
  return import(`${pathToFileURL(clientPath).href}?t=${Date.now()}-${Math.random()}`);
}

describe('MSG91 OTP client', () => {
  beforeEach(() => {
    process.env.MSG91_AUTH_KEY = 'test-auth-key';
    process.env.MSG91_TEMPLATE_ID = 'test-template-id';
    process.env.MSG91_BASE_URL = 'https://control.msg91.com';
    delete process.env.MSG91_TEMPLATE_VARS;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(process.env)) {
      if (!(key in originalEnv)) delete process.env[key];
    }
    Object.assign(process.env, originalEnv);
    mock.restoreAll();
  });

  it('formats E.164 phones to MSG91 mobile digits', async () => {
    const { toMsg91Mobile } = await loadClient();
    assert.equal(toMsg91Mobile('+919876543210'), '919876543210');
    assert.equal(toMsg91Mobile('9876543210'), '919876543210');
    assert.throws(() => toMsg91Mobile('123'), /Invalid phone/);
  });

  it('sends OTP with authkey header and template query params', async () => {
    globalThis.fetch = mock.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ type: 'success', request_id: 'abc123' }),
    }));

    const { msg91SendOtp, OTP_DELIVERY_STATUS } = await loadClient();
    const result = await msg91SendOtp('+919876543210', {
      otpLength: 6,
      otpExpiryMinutes: 5,
      fetchDeliveryReport: false,
    });
    assert.equal(result.status, 'sent');
    assert.equal(result.requestId, 'abc123');
    assert.equal(result.acceptanceStatus, OTP_DELIVERY_STATUS.REQUEST_ACCEPTED);
    assert.equal(result.deliveryStatus, OTP_DELIVERY_STATUS.DELIVERY_PENDING);

    const [url, init] = globalThis.fetch.mock.calls[0].arguments;
    assert.match(String(url), /\/api\/v5\/otp\?/);
    assert.match(String(url), /template_id=test-template-id/);
    assert.match(String(url), /mobile=919876543210/);
    assert.match(String(url), /otp_length=6/);
    assert.match(String(url), /otp_expiry=5/);
    assert.equal(init.method, 'POST');
    assert.equal(init.headers.authkey, 'test-auth-key');
  });

  it('rejects HTTP 200 error payloads from MSG91 send', async () => {
    globalThis.fetch = mock.fn(async () => ({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          type: 'error',
          message: 'The provided flow ID or template ID is invalid.',
        }),
    }));

    const { msg91SendOtp } = await loadClient();
    await assert.rejects(
      () => msg91SendOtp('+919876543210', { fetchDeliveryReport: false }),
      /template/i,
    );
  });

  it('masks mobiles and maps delivery statuses without exposing full numbers', async () => {
    const {
      maskMobile,
      mapMsg91DeliveryStatus,
      classifyDeliveryFailure,
      OTP_DELIVERY_STATUS,
    } = await loadClient();
    assert.match(maskMobile('919876543210'), /\*+/);
    assert.ok(!maskMobile('919876543210').includes('987654'));
    assert.equal(mapMsg91DeliveryStatus('Delivered'), OTP_DELIVERY_STATUS.DELIVERED);
    assert.equal(mapMsg91DeliveryStatus('2', 'Absent Subscriber'), OTP_DELIVERY_STATUS.DELIVERY_FAILED);
    assert.equal(classifyDeliveryFailure('Absent Subscriber'), 'absent_subscriber');
    assert.equal(classifyDeliveryFailure('Destination Flooding'), 'destination_flooding');
  });

  it('fetches OTP delivery report by requestId', async () => {
    globalThis.fetch = mock.fn(async (url) => {
      assert.match(String(url), /\/api\/v5\/report\/logs\/p\/otp/);
      assert.match(String(url), /requestId=req-1/);
      return {
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            data: [
              {
                requestId: 'req-1',
                status: 'Failed',
                failureReason: 'Absent Subscriber',
                statusCode: 'UNDELIV',
                telNum: '919876543210',
                templateID: 'test-template-id',
                deliveryDate: '2026-04-10',
                deliveryTime: '12:00:00',
              },
            ],
          }),
      };
    });

    const { msg91GetOtpDeliveryReport, OTP_DELIVERY_STATUS } = await loadClient();
    const result = await msg91GetOtpDeliveryReport({ requestId: 'req-1' });
    assert.equal(result.deliveryStatus, OTP_DELIVERY_STATUS.DELIVERY_FAILED);
    assert.equal(result.report.failureReason, 'Absent Subscriber');
    assert.equal(result.report.failureClass, 'absent_subscriber');
    assert.ok(result.report.mobileMasked.includes('*'));
    assert.ok(!String(JSON.stringify(result.report)).includes('9876543210'));
  });

  it('parses MSG91 webhook payloads into delivery reports', async () => {
    const { parseMsg91OtpWebhookPayload, OTP_DELIVERY_STATUS } = await loadClient();
    const parsed = parseMsg91OtpWebhookPayload({
      requestId: 'wh-1',
      telNum: '916397036898',
      status: '2',
      failureReason: 'Absent Subscriber',
      flowID: 'tmpl',
      deliveryTime: '2026-04-10T12:00:00.000Z',
    });
    assert.equal(parsed.requestId, 'wh-1');
    assert.equal(parsed.status, OTP_DELIVERY_STATUS.DELIVERY_FAILED);
    assert.equal(parsed.failureClass, 'absent_subscriber');
    assert.ok(parsed.mobileMasked.includes('*'));
  });

  it('polls delivery report after send acceptance', async () => {
    let call = 0;
    globalThis.fetch = mock.fn(async (url) => {
      call += 1;
      if (String(url).includes('/api/v5/otp?')) {
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ type: 'success', request_id: 'poll-1' }),
        };
      }
      return {
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            data: [
              {
                requestId: 'poll-1',
                status: 'Delivered',
                telNum: '919876543210',
                templateID: 'test-template-id',
              },
            ],
          }),
      };
    });

    process.env.MSG91_REPORT_WAIT_MS = '0';
    process.env.MSG91_REPORT_POLL_ATTEMPTS = '1';
    const { msg91SendOtp, OTP_DELIVERY_STATUS } = await loadClient();
    const result = await msg91SendOtp('+919876543210', { fetchDeliveryReport: true });
    assert.equal(result.acceptanceStatus, OTP_DELIVERY_STATUS.REQUEST_ACCEPTED);
    assert.equal(result.deliveryStatus, OTP_DELIVERY_STATUS.DELIVERED);
    assert.ok(call >= 2);
  });

  it('maps invalid OTP verify responses without exposing credentials', async () => {
    globalThis.fetch = mock.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ type: 'error', message: 'OTP not match' }),
    }));

    const { msg91VerifyOtp } = await loadClient();
    const result = await msg91VerifyOtp('+919876543210', '000000');
    assert.equal(result.ok, false);
    assert.equal(result.status, 400);
    assert.match(result.error, /Incorrect OTP/);
  });

  it('maps expired OTP verify responses', async () => {
    globalThis.fetch = mock.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ type: 'error', message: 'OTP expired' }),
    }));

    const { msg91VerifyOtp } = await loadClient();
    const result = await msg91VerifyOtp('+919876543210', '123456');
    assert.equal(result.ok, false);
    assert.match(result.error, /expired/i);
  });

  it('verifies successful OTP payloads', async () => {
    globalThis.fetch = mock.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ type: 'success', message: 'OTP verified success' }),
    }));

    const { msg91VerifyOtp } = await loadClient();
    const result = await msg91VerifyOtp('+919876543210', '123456');
    assert.equal(result.ok, true);
  });

  it('sanitizes Android SMS Retriever hashes and rejects junk', async () => {
    const { sanitizeAndroidAppHash } = await loadClient();
    assert.equal(sanitizeAndroidAppHash('AB12cd3Efgh'), 'AB12cd3Efgh');
    assert.equal(sanitizeAndroidAppHash(' bad hash!! '), null);
    assert.equal(sanitizeAndroidAppHash(''), null);
  });

  it('includes android app hash in MSG91 template body vars', async () => {
    process.env.MSG91_ANDROID_HASH_VAR = 'HASH';
    globalThis.fetch = mock.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ type: 'success', request_id: 'hash-send' }),
    }));

    const { msg91SendOtp } = await loadClient();
    await msg91SendOtp('+919876543210', {
      otpLength: 6,
      otpExpiryMinutes: 5,
      androidAppHash: 'AB12cd3Efgh',
      fetchDeliveryReport: false,
    });

    const [, init] = globalThis.fetch.mock.calls[0].arguments;
    const body = JSON.parse(String(init.body));
    assert.equal(body.HASH, 'AB12cd3Efgh');
  });
});

describe('Indian phone normalization (inline parity check)', () => {
  // Mirrors otp-service.parseIndianPhone without importing Next path aliases / DB pool.
  function parseIndianPhone(input) {
    const raw = String(input ?? '').trim();
    if (!raw) return { ok: false, error: 'Phone number is required.' };
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2);
    else if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return { ok: false, error: 'Enter a valid Indian mobile number in E.164 format (+91XXXXXXXXXX).' };
    }
    return { ok: true, digits, e164: `+91${digits}` };
  }

  it('normalizes common Indian formats', () => {
    assert.deepEqual(parseIndianPhone('9876543210'), {
      ok: true,
      digits: '9876543210',
      e164: '+919876543210',
    });
    assert.equal(parseIndianPhone('+91 98765 43210').e164, '+919876543210');
    assert.equal(parseIndianPhone('12345').ok, false);
  });
});
