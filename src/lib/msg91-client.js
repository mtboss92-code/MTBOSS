/**
 * MSG91 OTP API client (server-side only).
 * Uses official v5 SendOTP / Verify / Retry / OTP report endpoints.
 * AuthKey must never leave the server. OTP codes must never be logged.
 *
 * Docs: https://docs.msg91.com/otp
 * Send:   POST https://control.msg91.com/api/v5/otp
 * Verify: GET  https://control.msg91.com/api/v5/otp/verify
 * Retry:  GET  https://control.msg91.com/api/v5/otp/retry
 * Report: GET  https://control.msg91.com/api/v5/report/logs/p/otp
 */

const DEFAULT_BASE_URL = 'https://control.msg91.com';
const REQUEST_TIMEOUT_MS = 15_000;

/** Canonical delivery lifecycle (separate from MSG91 API acceptance). */
export const OTP_DELIVERY_STATUS = Object.freeze({
  REQUEST_ACCEPTED: 'REQUEST_ACCEPTED',
  DELIVERED: 'DELIVERED',
  DELIVERY_FAILED: 'DELIVERY_FAILED',
  DELIVERY_PENDING: 'DELIVERY_PENDING',
  DELIVERY_UNKNOWN: 'DELIVERY_UNKNOWN',
});

const OTP_REPORT_FIELDS = [
  'requestId',
  'status',
  'failureReason',
  'statusCode',
  'telNum',
  'templateID',
  'deliveryDate',
  'deliveryTime',
  'requestDate',
  'senderId',
  'pauseReason',
  'DLT_TE_ID',
].join(',');

/**
 * @returns {{
 *   authKey: string,
 *   templateId: string,
 *   baseUrl: string,
 *   senderId: string | null,
 *   principalEntityId: string | null,
 * }}
 */
export function getMsg91Config() {
  const authKey = process.env.MSG91_AUTH_KEY?.trim();
  const templateId = process.env.MSG91_TEMPLATE_ID?.trim();
  const baseUrl = (process.env.MSG91_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/$/, '');
  const senderId = process.env.MSG91_SENDER_ID?.trim() || null;
  const principalEntityId = process.env.MSG91_PRINCIPAL_ENTITY_ID?.trim() || null;

  if (!authKey) {
    throw new Error('MSG91_AUTH_KEY must be configured for OTP delivery.');
  }
  if (!templateId) {
    throw new Error('MSG91_TEMPLATE_ID must be configured for OTP delivery.');
  }

  return { authKey, templateId, baseUrl, senderId, principalEntityId };
}

/**
 * Auth-only config for report/logs endpoints (template not required).
 */
export function getMsg91AuthConfig() {
  const authKey = process.env.MSG91_AUTH_KEY?.trim();
  const baseUrl = (process.env.MSG91_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/$/, '');
  if (!authKey) {
    throw new Error('MSG91_AUTH_KEY must be configured for OTP delivery reports.');
  }
  return { authKey, baseUrl };
}

/**
 * Convert E.164 (+91XXXXXXXXXX) to MSG91 international digits (91XXXXXXXXXX).
 * @param {string} e164Phone
 */
export function toMsg91Mobile(e164Phone) {
  const digits = String(e164Phone ?? '').replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits;
  }
  throw new Error('Invalid phone number for MSG91. Use E.164 format (+91XXXXXXXXXX).');
}

/**
 * Mask a mobile for logs: 91******3210 (never full MSISDN).
 * @param {string | null | undefined} mobile
 */
export function maskMobile(mobile) {
  const digits = String(mobile ?? '').replace(/\D/g, '');
  if (digits.length < 6) return '******';
  const prefix = digits.slice(0, Math.min(2, digits.length - 4));
  const suffix = digits.slice(-4);
  return `${prefix}${'*'.repeat(Math.max(4, digits.length - prefix.length - 4))}${suffix}`;
}

/**
 * Map MSG91 report / webhook status into canonical delivery status.
 * @param {unknown} rawStatus
 * @param {unknown} failureReason
 */
export function mapMsg91DeliveryStatus(rawStatus, failureReason = null) {
  const status = String(rawStatus ?? '').trim().toLowerCase();
  const reason = String(failureReason ?? '').trim();

  if (!status && !reason) return OTP_DELIVERY_STATUS.DELIVERY_UNKNOWN;

  if (
    status === '1' ||
    status === 'delivered' ||
    status === 'success' ||
    status.includes('deliver')
  ) {
    return OTP_DELIVERY_STATUS.DELIVERED;
  }

  if (
    status === '2' ||
    status === 'failed' ||
    status === 'fail' ||
    status === 'undelivered' ||
    status.includes('fail') ||
    status.includes('reject') ||
    Boolean(reason)
  ) {
    // Pending-like statuses should not flip to failed just because pauseReason exists.
    if (status.includes('pend') || status.includes('process') || status.includes('submit')) {
      return OTP_DELIVERY_STATUS.DELIVERY_PENDING;
    }
    return OTP_DELIVERY_STATUS.DELIVERY_FAILED;
  }

  if (status.includes('pend') || status.includes('process') || status.includes('submit') || status === '0') {
    return OTP_DELIVERY_STATUS.DELIVERY_PENDING;
  }

  return OTP_DELIVERY_STATUS.DELIVERY_UNKNOWN;
}

/**
 * Classify failureReason / pauseReason for ops (does not change auth flow).
 * @param {string | null | undefined} failureReason
 * @param {string | null | undefined} pauseReason
 */
export function classifyDeliveryFailure(failureReason, pauseReason = null) {
  const text = `${failureReason || ''} ${pauseReason || ''}`.toLowerCase();
  if (!text.trim()) return null;
  if (text.includes('flood') || text.includes('too many') || text.includes('rate')) return 'destination_flooding';
  if (text.includes('absent') || text.includes('not reachable') || text.includes('unreachable')) {
    return 'absent_subscriber';
  }
  if (text.includes('dnd') || text.includes('do not disturb') || text.includes('preference')) return 'dnd_filtering';
  if (text.includes('dlt') || text.includes('template') || text.includes('sender id') || text.includes('peid')) {
    return 'dlt_rejection';
  }
  if (text.includes('operator') || text.includes('carrier') || text.includes('telecom')) return 'operator_rejection';
  if (text.includes('suppress') || text.includes('block') || text.includes('blacklist')) {
    return 'temporary_suppression';
  }
  return 'other_msg91_failure';
}

/**
 * @param {Response} response
 * @param {unknown} body
 */
function isMsg91Success(response, body) {
  if (!response.ok && response.status !== 200) {
    if (response.status >= 400) return false;
  }
  if (!body || typeof body !== 'object') return false;
  const typed = /** @type {{ type?: string, code?: string|number }} */ (body);
  if (String(typed.code) === '201') return false;
  return String(typed.type || '').toLowerCase() === 'success';
}

/**
 * @param {string} pathWithQuery
 * @param {{ method?: string, body?: Record<string, unknown> | null, authOnly?: boolean }} options
 */
async function msg91Request(pathWithQuery, { method = 'GET', body = null, authOnly = false } = {}) {
  const { authKey, baseUrl } = authOnly ? getMsg91AuthConfig() : getMsg91Config();
  const url = `${baseUrl}${pathWithQuery.startsWith('/') ? pathWithQuery : `/${pathWithQuery}`}`;

  const headers = {
    Accept: 'application/json',
    authkey: authKey,
  };

  /** @type {RequestInit} */
  const init = {
    method,
    headers,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  };

  if (body && method !== 'GET' && method !== 'HEAD') {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, init);
  } catch (err) {
    const message = String(err?.name || '').includes('Timeout')
      ? 'MSG91 request timed out. Please try again.'
      : 'MSG91 service is unavailable. Please try again.';
    const wrapped = new Error(message);
    wrapped.status = 502;
    wrapped.code = 'MSG91_NETWORK';
    throw wrapped;
  }

  let payload = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { type: 'error', message: text.slice(0, 200) };
    }
  } else {
    payload = { type: 'error', message: 'Empty response from MSG91.' };
  }

  return { response, payload, ok: isMsg91Success(response, payload) };
}

/**
 * Structured OTP log helper — never logs OTP, AuthKey, or full mobile.
 * @param {string} event
 * @param {Record<string, unknown>} fields
 */
function ensureMasked(value) {
  const raw = String(value ?? '');
  if (!raw) return raw;
  // Already masked (contains *) — do not re-mask (that strips non-digits and corrupts output).
  if (raw.includes('*')) return raw;
  return maskMobile(raw);
}

export function logMsg91OtpEvent(event, fields = {}) {
  const safe = { ...fields };
  delete safe.otp;
  delete safe.code;
  delete safe.authKey;
  delete safe.authkey;
  delete safe.AuthKey;
  if (safe.mobile) safe.mobile = ensureMasked(safe.mobile);
  if (safe.telNum) safe.telNum = ensureMasked(safe.telNum);
  if (safe.to) safe.to = ensureMasked(safe.to);
  console.info(`[msg91-otp] ${event}`, safe);
}

/**
 * @param {unknown} raw
 * @returns {string | null}
 */
export function sanitizeAndroidAppHash(raw) {
  const hash = String(raw ?? '').trim();
  // Google SMS Retriever app hashes are typically 11-char base64-like tokens.
  if (!/^[A-Za-z0-9+/]{8,16}$/.test(hash)) return null;
  return hash;
}

function pickRequestId(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const p = /** @type {Record<string, unknown>} */ (payload);
  const id = p.request_id || p.requestId || p.message;
  return id != null ? String(id) : null;
}

function normalizeReportRow(row, fallbackRequestId = null) {
  if (!row || typeof row !== 'object') return null;
  const r = /** @type {Record<string, unknown>} */ (row);
  const requestId = String(r.requestId || r.request_id || fallbackRequestId || '').trim() || null;
  const rawStatus = r.status ?? r.Status ?? null;
  const failureReason = r.failureReason || r.failure_reason || r.pauseReason || null;
  const pauseReason = r.pauseReason || r.pause_reason || null;
  const deliveryStatus = mapMsg91DeliveryStatus(rawStatus, failureReason);
  const telNum = r.telNum || r.mobile || null;
  const deliveryDate = r.deliveryDate || r.delivery_date || null;
  const deliveryTime = r.deliveryTime || r.delivery_time || null;
  const deliveredAt =
    deliveryDate && deliveryTime
      ? `${deliveryDate} ${deliveryTime}`.trim()
      : deliveryTime || deliveryDate || r.sentDateTime || null;

  return {
    requestId,
    status: deliveryStatus,
    rawStatus: rawStatus != null ? String(rawStatus) : null,
    failureReason: failureReason != null ? String(failureReason) : null,
    pauseReason: pauseReason != null ? String(pauseReason) : null,
    statusCode: r.statusCode != null ? String(r.statusCode) : r.status_code != null ? String(r.status_code) : null,
    mobileMasked: maskMobile(telNum),
    templateId: r.templateID || r.templateId || r.flowID || null,
    senderId: r.senderId || null,
    dltTeId: r.DLT_TE_ID || r.dlt_te_id || null,
    deliveredAt: deliveredAt != null ? String(deliveredAt) : null,
    requestDate: r.requestDate || r.request_date || null,
    failureClass: classifyDeliveryFailure(
      failureReason != null ? String(failureReason) : null,
      pauseReason != null ? String(pauseReason) : null,
    ),
  };
}

/**
 * Fetch OTP delivery report(s) from MSG91.
 * @param {{ requestId?: string, startDate?: string, endDate?: string, limit?: number }} [query]
 */
export async function msg91GetOtpDeliveryReport(query = {}) {
  const params = new URLSearchParams();
  params.set('fields', OTP_REPORT_FIELDS);
  if (query.requestId) params.set('requestId', String(query.requestId));
  if (query.startDate) params.set('startDate', String(query.startDate));
  if (query.endDate) params.set('endDate', String(query.endDate));
  if (query.limit) params.set('limit', String(query.limit));

  // When only requestId is supplied, constrain to last 3 days (MSG91 limit).
  if (query.requestId && !query.startDate) {
    const end = new Date();
    const start = new Date(end.getTime() - 2 * 24 * 60 * 60 * 1000);
    params.set('startDate', start.toISOString().slice(0, 10));
    params.set('endDate', end.toISOString().slice(0, 10));
  }

  const { response, payload } = await msg91Request(`/api/v5/report/logs/p/otp?${params.toString()}`, {
    method: 'GET',
    authOnly: true,
  });

  const rows = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : payload && typeof payload === 'object' && Array.isArray(/** @type {any} */ (payload).records)
        ? /** @type {any} */ (payload).records
        : [];

  const reports = rows
    .map((row) => normalizeReportRow(row, query.requestId || null))
    .filter(Boolean);

  const primary = query.requestId
    ? reports.find((r) => r.requestId === query.requestId) || reports[0] || null
    : reports[0] || null;

  logMsg91OtpEvent('delivery_report_fetched', {
    httpStatus: response.status,
    requestId: query.requestId || null,
    rowCount: reports.length,
    deliveryStatus: primary?.status || OTP_DELIVERY_STATUS.DELIVERY_UNKNOWN,
    failureReason: primary?.failureReason || null,
    failureClass: primary?.failureClass || null,
    mobile: primary?.mobileMasked || null,
    templateId: primary?.templateId || null,
  });

  return {
    httpStatus: response.status,
    reports,
    report: primary,
    deliveryStatus: primary?.status || OTP_DELIVERY_STATUS.DELIVERY_UNKNOWN,
  };
}

/**
 * Poll MSG91 report a few times after SendOTP acceptance.
 * Never throws — temporary unavailability must not break OTP login.
 * @param {string} requestId
 * @param {{ waitMs?: number, attempts?: number }} [options]
 */
export async function msg91PollOtpDeliveryReport(requestId, options = {}) {
  if (!requestId) {
    return {
      deliveryStatus: OTP_DELIVERY_STATUS.DELIVERY_UNKNOWN,
      report: null,
    };
  }

  const waitMs = options.waitMs ?? 2500;
  const attempts = options.attempts ?? 2;

  for (let i = 0; i < attempts; i += 1) {
    if (i > 0 || waitMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, i === 0 ? waitMs : Math.min(waitMs, 2000)));
    }
    try {
      const result = await msg91GetOtpDeliveryReport({ requestId });
      if (
        result.report &&
        (result.deliveryStatus === OTP_DELIVERY_STATUS.DELIVERED ||
          result.deliveryStatus === OTP_DELIVERY_STATUS.DELIVERY_FAILED)
      ) {
        return {
          deliveryStatus: result.deliveryStatus,
          report: result.report,
          httpStatus: result.httpStatus,
        };
      }
      if (result.report) {
        return {
          deliveryStatus: result.deliveryStatus,
          report: result.report,
          httpStatus: result.httpStatus,
        };
      }
    } catch (err) {
      logMsg91OtpEvent('delivery_report_poll_error', {
        requestId,
        message: err?.message || 'report poll failed',
        attempt: i + 1,
      });
    }
  }

  return {
    deliveryStatus: OTP_DELIVERY_STATUS.DELIVERY_PENDING,
    report: null,
  };
}

/**
 * Normalize MSG91 OTP webhook JSON into a delivery report row.
 * @param {Record<string, unknown>} body
 */
export function parseMsg91OtpWebhookPayload(body) {
  if (!body || typeof body !== 'object') return null;
  const requestId = body.requestId || body.request_id || null;
  if (!requestId) return null;

  const rawStatus = body.status;
  const failureReason = body.failureReason || body.failure_reason || body.pauseReason || null;
  return normalizeReportRow(
    {
      requestId,
      status: rawStatus,
      failureReason,
      pauseReason: body.pauseReason,
      statusCode: body.statusCode,
      telNum: body.telNum,
      templateID: body.flowID || body.templateID,
      deliveryTime: body.deliveryTime,
      senderId: body.senderId,
      DLT_TE_ID: body.DLT_TE_ID,
      requestDate: body.requestedAt,
    },
    String(requestId),
  );
}

/**
 * Send OTP via MSG91 SendOTP v5.
 * Returns REQUEST_ACCEPTED on API success — not handset delivery.
 * @param {string} e164Phone
 * @param {{
 *   otpLength?: number,
 *   otpExpiryMinutes?: number,
 *   userIp?: string | null,
 *   androidAppHash?: string | null,
 *   templateVars?: Record<string, string>,
 *   fetchDeliveryReport?: boolean,
 * }} [options]
 */
export async function msg91SendOtp(e164Phone, options = {}) {
  const { templateId } = getMsg91Config();
  const mobile = toMsg91Mobile(e164Phone);
  const otpLength = options.otpLength ?? 6;
  const otpExpiryMinutes = options.otpExpiryMinutes ?? 5;

  const params = new URLSearchParams({
    mobile,
    template_id: templateId,
    otp_length: String(otpLength),
    otp_expiry: String(otpExpiryMinutes),
    unicode: '0',
    realTimeResponse: '1',
  });

  if (options.userIp && options.userIp !== 'unknown') {
    params.set('userip', String(options.userIp).slice(0, 64));
  }

  /** @type {Record<string, string>} */
  let requestBody = {};
  const rawVars = process.env.MSG91_TEMPLATE_VARS?.trim();
  if (rawVars) {
    try {
      const parsed = JSON.parse(rawVars);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        requestBody = { ...parsed };
      }
    } catch {
      console.error('[msg91] MSG91_TEMPLATE_VARS is not valid JSON; ignoring.');
    }
  }

  if (options.templateVars && typeof options.templateVars === 'object') {
    requestBody = { ...requestBody, ...options.templateVars };
  }

  const androidHash = sanitizeAndroidAppHash(options.androidAppHash);
  if (androidHash) {
    const hashVar = process.env.MSG91_ANDROID_HASH_VAR?.trim() || 'HASH';
    requestBody[hashVar] = androidHash;
  }

  const { response, payload, ok } = await msg91Request(`/api/v5/otp?${params.toString()}`, {
    method: 'POST',
    body: requestBody,
  });

  const requestId = pickRequestId(payload);

  if (!ok) {
    logMsg91OtpEvent('send_rejected', {
      mobile,
      httpStatus: response.status,
      templateId,
      requestId,
      apiType: payload?.type || null,
      apiMessage: payload?.message ? String(payload.message).slice(0, 160) : null,
      acceptanceStatus: null,
      deliveryStatus: OTP_DELIVERY_STATUS.DELIVERY_FAILED,
    });
    const userError = mapMsg91SendError(payload, response.status);
    const wrapped = new Error(userError.message);
    wrapped.status = userError.status;
    wrapped.code = payload?.code || 'MSG91_SEND_FAILED';
    throw wrapped;
  }

  logMsg91OtpEvent('send_accepted', {
    mobile,
    httpStatus: response.status,
    templateId,
    requestId,
    apiType: payload?.type || 'success',
    acceptanceStatus: OTP_DELIVERY_STATUS.REQUEST_ACCEPTED,
    deliveryStatus: OTP_DELIVERY_STATUS.DELIVERY_PENDING,
  });

  /** @type {{
   *   requestId: string | null,
   *   status: string,
   *   acceptanceStatus: string,
   *   deliveryStatus: string,
   *   to: string,
   *   templateId: string,
   *   httpStatus: number,
   *   report: object | null,
   *   failureReason: string | null,
   * }} */
  const result = {
    requestId,
    status: 'sent',
    acceptanceStatus: OTP_DELIVERY_STATUS.REQUEST_ACCEPTED,
    deliveryStatus: OTP_DELIVERY_STATUS.DELIVERY_PENDING,
    to: e164Phone,
    templateId,
    httpStatus: response.status,
    report: null,
    failureReason: null,
  };

  const shouldFetchReport = options.fetchDeliveryReport !== false;
  if (shouldFetchReport && requestId) {
    const polled = await msg91PollOtpDeliveryReport(requestId, {
      waitMs: Number(process.env.MSG91_REPORT_WAIT_MS || 2500),
      attempts: Number(process.env.MSG91_REPORT_POLL_ATTEMPTS || 2),
    });
    result.deliveryStatus = polled.deliveryStatus;
    result.report = polled.report;
    result.failureReason = polled.report?.failureReason || null;
    logMsg91OtpEvent('send_delivery_status', {
      mobile,
      requestId,
      templateId,
      httpStatus: response.status,
      acceptanceStatus: OTP_DELIVERY_STATUS.REQUEST_ACCEPTED,
      deliveryStatus: result.deliveryStatus,
      failureReason: result.failureReason,
      failureClass: polled.report?.failureClass || null,
      deliveredAt: polled.report?.deliveredAt || null,
    });
  }

  return result;
}

/**
 * Verify OTP via MSG91 Verify OTP v5.
 * @param {string} e164Phone
 * @param {string} otp
 */
export async function msg91VerifyOtp(e164Phone, otp) {
  const mobile = toMsg91Mobile(e164Phone);
  const params = new URLSearchParams({
    mobile,
    otp: String(otp).trim(),
  });

  const { response, payload, ok } = await msg91Request(`/api/v5/otp/verify?${params.toString()}`, {
    method: 'GET',
  });

  if (ok) {
    logMsg91OtpEvent('verify_ok', { mobile, httpStatus: response.status });
    return { ok: true };
  }

  logMsg91OtpEvent('verify_failed', {
    mobile,
    httpStatus: response.status,
    apiMessage: payload?.message ? String(payload.message).slice(0, 120) : null,
  });
  return mapMsg91VerifyError(payload, response.status);
}

/**
 * Resend the same OTP via MSG91 Retry API (text channel).
 * @param {string} e164Phone
 * @param {{ fetchDeliveryReport?: boolean }} [options]
 */
export async function msg91RetryOtp(e164Phone, options = {}) {
  const { templateId } = getMsg91Config();
  const mobile = toMsg91Mobile(e164Phone);
  const params = new URLSearchParams({
    mobile,
    retrytype: 'text',
  });

  const { response, payload, ok } = await msg91Request(`/api/v5/otp/retry?${params.toString()}`, {
    method: 'GET',
  });

  const requestId = pickRequestId(payload);

  if (!ok) {
    logMsg91OtpEvent('retry_rejected', {
      mobile,
      httpStatus: response.status,
      templateId,
      requestId,
      apiMessage: payload?.message ? String(payload.message).slice(0, 160) : null,
    });
    const userError = mapMsg91SendError(payload, response.status);
    const wrapped = new Error(userError.message);
    wrapped.status = userError.status;
    wrapped.code = payload?.code || 'MSG91_RETRY_FAILED';
    throw wrapped;
  }

  logMsg91OtpEvent('retry_accepted', {
    mobile,
    httpStatus: response.status,
    templateId,
    requestId,
    acceptanceStatus: OTP_DELIVERY_STATUS.REQUEST_ACCEPTED,
    deliveryStatus: OTP_DELIVERY_STATUS.DELIVERY_PENDING,
  });

  const result = {
    requestId,
    status: 'resent',
    acceptanceStatus: OTP_DELIVERY_STATUS.REQUEST_ACCEPTED,
    deliveryStatus: OTP_DELIVERY_STATUS.DELIVERY_PENDING,
    to: e164Phone,
    templateId,
    httpStatus: response.status,
    report: null,
    failureReason: null,
  };

  if (options.fetchDeliveryReport !== false && requestId) {
    const polled = await msg91PollOtpDeliveryReport(requestId);
    result.deliveryStatus = polled.deliveryStatus;
    result.report = polled.report;
    result.failureReason = polled.report?.failureReason || null;
  }

  return result;
}

function mapMsg91SendError(payload, httpStatus) {
  const message = String(payload?.message || '').toLowerCase();
  const code = String(payload?.code ?? '');

  if (httpStatus === 401 || code === '201' || message.includes('auth key') || message.includes('authkey')) {
    return {
      status: 502,
      message: 'SMS provider authentication failed. Check MSG91_AUTH_KEY configuration.',
    };
  }
  if (message.includes('template') || message.includes('flow id')) {
    return {
      status: 502,
      message: 'Invalid MSG91 template configuration. Check MSG91_TEMPLATE_ID and DLT mapping.',
    };
  }
  if (message.includes('dlt') || message.includes('sender') || message.includes('principal')) {
    return {
      status: 502,
      message: 'SMS delivery blocked by DLT/sender configuration. Verify sender ID and template mapping in MSG91.',
    };
  }
  if (
    message.includes('limit') ||
    message.includes('too many') ||
    message.includes('max') ||
    message.includes('exceed')
  ) {
    return {
      status: 429,
      message: 'Too many OTP requests. Please wait before trying again.',
    };
  }
  if (message.includes('mobile') || message.includes('number') || message.includes('invalid')) {
    return {
      status: 400,
      message: 'Invalid phone number. Use E.164 format (+91XXXXXXXXXX).',
    };
  }
  if (message.includes('ip') && message.includes('whitelist')) {
    return {
      status: 502,
      message: 'MSG91 AuthKey IP whitelist rejected this server. Add the server IP in MSG91 dashboard.',
    };
  }
  if (process.env.NODE_ENV !== 'production' && payload?.message) {
    return {
      status: httpStatus >= 400 && httpStatus < 500 ? 400 : 502,
      message: `Failed to send OTP: ${payload.message}`,
    };
  }
  return { status: 502, message: 'Failed to send OTP. Please try again.' };
}

function mapMsg91VerifyError(payload, httpStatus) {
  const message = String(payload?.message || '').toLowerCase();
  const code = String(payload?.code ?? '');

  if (httpStatus === 401 || code === '201' || message.includes('authkey') || message.includes('auth key')) {
    return {
      ok: false,
      status: 502,
      error: 'Unable to verify OTP. SMS provider authentication failed.',
    };
  }
  if (message.includes('expired')) {
    return { ok: false, status: 400, error: 'OTP has expired. Please request a new one.' };
  }
  if (
    message.includes('not match') ||
    message.includes('incorrect') ||
    message.includes('invalid otp') ||
    message.includes('otp not')
  ) {
    return { ok: false, status: 400, error: 'Incorrect OTP. Please check and try again.' };
  }
  if (message.includes('already') || message.includes('verified') || message.includes('used')) {
    return {
      ok: false,
      status: 400,
      error: 'This OTP has already been used. Please request a new one.',
    };
  }
  if (message.includes('max') || message.includes('attempt') || message.includes('limit')) {
    return {
      ok: false,
      status: 400,
      error: 'Maximum OTP attempts exceeded. Request a new OTP.',
    };
  }
  if (message.includes('no') && message.includes('otp')) {
    return { ok: false, status: 400, error: 'No valid OTP found. Please request a new one.' };
  }
  return { ok: false, status: 502, error: 'Unable to verify OTP. Please try again.' };
}
