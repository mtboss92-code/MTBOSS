/**
 * MSG91 OTP API client (server-side only).
 * Uses official v5 SendOTP / Verify / Retry endpoints.
 * AuthKey must never leave the server.
 *
 * Docs: https://docs.msg91.com/otp
 * Send:  POST https://control.msg91.com/api/v5/otp
 * Verify: GET https://control.msg91.com/api/v5/otp/verify
 * Retry:  GET https://control.msg91.com/api/v5/otp/retry
 */

const DEFAULT_BASE_URL = 'https://control.msg91.com';
const REQUEST_TIMEOUT_MS = 15_000;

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
 * @param {Response} response
 * @param {unknown} body
 */
function isMsg91Success(response, body) {
  if (!response.ok && response.status !== 200) {
    // MSG91 often returns 200 with type:error; non-2xx is still a failure.
    if (response.status >= 400) return false;
  }
  if (!body || typeof body !== 'object') return false;
  const typed = /** @type {{ type?: string, code?: string|number }} */ (body);
  if (String(typed.code) === '201') return false;
  return String(typed.type || '').toLowerCase() === 'success';
}

/**
 * @param {string} pathWithQuery
 * @param {{ method?: string, body?: Record<string, unknown> | null }} options
 */
async function msg91Request(pathWithQuery, { method = 'GET', body = null } = {}) {
  const { authKey, baseUrl } = getMsg91Config();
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
 * @param {unknown} raw
 * @returns {string | null}
 */
export function sanitizeAndroidAppHash(raw) {
  const hash = String(raw ?? '').trim();
  // Google SMS Retriever app hashes are typically 11-char base64-like tokens.
  if (!/^[A-Za-z0-9+/]{8,16}$/.test(hash)) return null;
  return hash;
}

/**
 * Send OTP via MSG91 SendOTP v5.
 * @param {string} e164Phone
 * @param {{
 *   otpLength?: number,
 *   otpExpiryMinutes?: number,
 *   userIp?: string | null,
 *   androidAppHash?: string | null,
 *   templateVars?: Record<string, string>,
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

  // Optional template variables (case-sensitive names matching MSG91 template).
  // Example: MSG91_TEMPLATE_VARS={"VAR1":"MT-Boss"}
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

  if (!ok) {
    const userError = mapMsg91SendError(payload, response.status);
    const wrapped = new Error(userError.message);
    wrapped.status = userError.status;
    wrapped.code = payload?.code || 'MSG91_SEND_FAILED';
    throw wrapped;
  }

  return {
    requestId: payload?.request_id || payload?.message || null,
    status: 'sent',
    to: e164Phone,
  };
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
    return { ok: true };
  }

  return mapMsg91VerifyError(payload, response.status);
}

/**
 * Resend the same OTP via MSG91 Retry API (text channel).
 * Prefer calling send again when a new OTP is desired; retry keeps the same code.
 * @param {string} e164Phone
 */
export async function msg91RetryOtp(e164Phone) {
  const mobile = toMsg91Mobile(e164Phone);
  const params = new URLSearchParams({
    mobile,
    retrytype: 'text',
  });

  const { response, payload, ok } = await msg91Request(`/api/v5/otp/retry?${params.toString()}`, {
    method: 'GET',
  });

  if (!ok) {
    const userError = mapMsg91SendError(payload, response.status);
    const wrapped = new Error(userError.message);
    wrapped.status = userError.status;
    wrapped.code = payload?.code || 'MSG91_RETRY_FAILED';
    throw wrapped;
  }

  return {
    requestId: payload?.request_id || payload?.message || null,
    status: 'resent',
    to: e164Phone,
  };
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
