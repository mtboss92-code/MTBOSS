import crypto from 'crypto';

const REQUEST_UDF_FIELDS = ['udf1', 'udf2', 'udf3', 'udf4', 'udf5'];
const SAFE_RESPONSE_FIELDS = [
  'txnid',
  'mihpayid',
  'status',
  'unmappedstatus',
  'error',
  'error_Message',
  'error_message',
  'field9',
  'PG_TYPE',
  'mode',
  'bank_ref_num',
  'amount',
  'currency',
  'productinfo',
  'firstname',
  'email',
  'udf1',
  'udf2',
  'udf3',
  'udf4',
  'udf5',
  'key',
  'hash',
  'additionalCharges',
  'additional_charges',
];

const SENSITIVE_FIELD_PATTERN = /card|cvv|cvv2|otp|salt|password|pan|ccnum|ccexp/i;

let validatedConfig = null;

function sha512(value) {
  return crypto.createHash('sha512').update(value).digest('hex');
}

function assertEnvConsistency(environment, key) {
  const looksLikeTestKey = /^gtKF|test/i.test(key) || key.toLowerCase().includes('test');
  if (environment === 'production' && looksLikeTestKey) {
    throw new Error(
      'PayU misconfigured: PAYU_ENV=production but PAYU_KEY looks like a test key. Do not mix test and production credentials.'
    );
  }
}

/**
 * Validate PayU environment variables. Safe to call repeatedly; caches on success.
 * Throws in production when required vars are missing or inconsistent.
 */
export function validatePayUEnv({ soft = false } = {}) {
  if (validatedConfig) return validatedConfig;

  const key = process.env.PAYU_KEY?.trim();
  const salt = process.env.PAYU_SALT?.trim();
  const rawEnv = String(process.env.PAYU_ENV || '').trim().toLowerCase();
  const environment = rawEnv === 'production' || rawEnv === 'prod' ? 'production' : 'test';
  const missing = [];

  if (!key) missing.push('PAYU_KEY');
  if (!salt) missing.push('PAYU_SALT');

  if (missing.length) {
    const message = `PayU is not configured. Set ${missing.join(' and ')}.`;
    if (!soft && process.env.NODE_ENV === 'production') throw new Error(message);
    if (!soft) throw new Error(message);
    return null;
  }

  assertEnvConsistency(environment, key);

  validatedConfig = {
    key,
    salt,
    environment,
    paymentUrl: environment === 'production'
      ? 'https://secure.payu.in/_payment'
      : 'https://test.payu.in/_payment',
    infoUrl: environment === 'production'
      ? 'https://info.payu.in/merchant/postservice.php?form=2'
      : 'https://test.payu.in/merchant/postservice.php?form=2',
  };
  return validatedConfig;
}

export function getPayUConfig() {
  const config = validatePayUEnv({ soft: false });
  if (!config) throw new Error('PayU is not configured. Set PAYU_KEY and PAYU_SALT.');
  return config;
}

export function createPayURequest(fields) {
  const config = getPayUConfig();
  const normalized = {
    key: config.key,
    txnid: String(fields.txnid),
    amount: Number(fields.amount).toFixed(2),
    productinfo: String(fields.productinfo),
    firstname: String(fields.firstname),
    email: String(fields.email),
    phone: String(fields.phone),
    surl: String(fields.surl),
    furl: String(fields.furl),
    curl: String(fields.curl || fields.furl || fields.surl),
    currency: String(fields.currency || 'INR'),
    udf1: String(fields.udf1 || ''),
    udf2: String(fields.udf2 || ''),
    udf3: String(fields.udf3 || ''),
    udf4: String(fields.udf4 || ''),
    udf5: String(fields.udf5 || ''),
  };

  const hashParts = [
    normalized.key,
    normalized.txnid,
    normalized.amount,
    normalized.productinfo,
    normalized.firstname,
    normalized.email,
    ...REQUEST_UDF_FIELDS.map((name) => normalized[name]),
    '', '', '', '', '',
    config.salt,
  ];

  return {
    endpoint: config.paymentUrl,
    fields: {
      ...normalized,
      service_provider: config.environment === 'test' ? 'payu_paisa' : '',
      hash: sha512(hashParts.join('|')),
    },
  };
}

export function verifyPayUResponse(fields) {
  const { key, salt } = getPayUConfig();
  const reverseParts = [
    salt,
    String(fields.status || ''),
    '', '', '', '', '',
    String(fields.udf5 || ''),
    String(fields.udf4 || ''),
    String(fields.udf3 || ''),
    String(fields.udf2 || ''),
    String(fields.udf1 || ''),
    String(fields.email || ''),
    String(fields.firstname || ''),
    String(fields.productinfo || ''),
    String(fields.amount || ''),
    String(fields.txnid || ''),
    key,
  ];

  if (fields.additionalCharges || fields.additional_charges) {
    reverseParts.unshift(String(fields.additionalCharges || fields.additional_charges));
  }

  const expected = sha512(reverseParts.join('|'));
  const received = String(fields.hash || '').toLowerCase();
  if (!received || received.length !== expected.length) return false;

  return crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected));
}

/** Extract only safe PayU response fields for storage/logging. Never includes card/CVV/OTP/salt. */
export function extractSafePayUFields(fields = {}) {
  const safe = {};
  for (const name of SAFE_RESPONSE_FIELDS) {
    if (fields[name] === undefined || fields[name] === null || fields[name] === '') continue;
    if (SENSITIVE_FIELD_PATTERN.test(name)) continue;
    safe[name] = String(fields[name]);
  }
  // Normalize error message key
  if (!safe.error_Message && safe.error_message) {
    safe.error_Message = safe.error_message;
  }
  delete safe.error_message;
  delete safe.hash; // do not persist hash long-term in audit payloads that may be logged
  delete safe.key;
  return safe;
}

export function logSafePayUResponse(label, fields) {
  const safe = extractSafePayUFields(fields);
  console.info(`[PayU] ${label}`, {
    txnid: safe.txnid,
    mihpayid: safe.mihpayid,
    status: safe.status,
    unmappedstatus: safe.unmappedstatus,
    error: safe.error,
    error_Message: safe.error_Message,
    field9: safe.field9,
    PG_TYPE: safe.PG_TYPE,
    bank_ref_num: safe.bank_ref_num,
    amount: safe.amount,
    mode: safe.mode,
  });
  return safe;
}

function includesAny(text, needles) {
  const value = String(text || '').toLowerCase();
  return needles.some((needle) => value.includes(needle));
}

/**
 * Map PayU/bank response to a safe customer-facing message.
 * Never blindly trust error_Message ("Insufficient funds") without checking codes/field9.
 */
export function mapPayUUserMessage(fields = {}, { reference } = {}) {
  const error = String(fields.error || '').toUpperCase();
  const unmapped = String(fields.unmappedstatus || '').toLowerCase();
  const status = String(fields.status || '').toLowerCase();
  const field9 = String(fields.field9 || '');
  const gatewayMessage = String(fields.error_Message || fields.error_message || '');
  const blob = `${error} ${unmapped} ${status} ${field9} ${gatewayMessage}`.toLowerCase();
  const ref = reference || fields.txnid || fields.mihpayid || '';

  if (status === 'success' && unmapped !== 'failed') {
    return { code: 'success', message: null, category: 'success' };
  }

  if (includesAny(blob, ['insufficient fund', 'not sufficient', 'nsf', 'low balance', 'e1601', 'e501'])
    || error === 'E1601' || error === 'E501') {
    return {
      code: 'insufficient_funds',
      category: 'insufficient_funds',
      message: 'Insufficient available balance or limit.',
    };
  }

  if (includesAny(blob, [
    'online transaction disabled',
    'e-com',
    'ecommerce',
    'e commerce',
    'not enabled for online',
    'internet transaction not allowed',
    'domestic ecom',
    'card not enabled',
  ])) {
    return {
      code: 'online_disabled',
      category: 'online_disabled',
      message: 'Online/e-commerce transactions appear disabled on this card. Please enable online usage with your bank and try again.',
    };
  }

  if (includesAny(blob, [
    'limit exceed',
    'transaction limit',
    'exceeded the limit',
    'daily limit',
    'max limit',
    'amount limit',
  ])) {
    return {
      code: 'limit_exceeded',
      category: 'limit_exceeded',
      message: 'This card’s online transaction limit was exceeded. Please check the limit with your bank or try another method.',
    };
  }

  if (includesAny(blob, [
    '3ds',
    '3d secure',
    'authentication failed',
    'otp',
    'acs',
    'user cancelled',
    'canceled by user',
    'authentication not available',
    'unable to authenticate',
  ]) || error === 'E308' || error === 'E504') {
    return {
      code: 'auth_failed',
      category: 'auth_failed',
      message: 'Card authentication (OTP/3D Secure) was not completed. You can safely retry the payment.',
    };
  }

  if (includesAny(blob, [
    'bank declined',
    'declined by issuer',
    'do not honour',
    'do not honor',
    'issuer declined',
    'transaction declined',
    'refused by bank',
    'lost card',
    'stolen card',
    'restricted card',
  ]) || error === 'E201' || error === 'E205' || error === 'E207') {
    return {
      code: 'bank_decline',
      category: 'bank_decline',
      message: 'Your bank declined this transaction. Please contact the issuing bank or try another payment method.',
    };
  }

  if (unmapped === 'pending' || status === 'pending' || includesAny(blob, ['pending', 'in progress', 'awaited'])) {
    return {
      code: 'pending',
      category: 'pending',
      message: ref
        ? `Payment is still pending confirmation. Reference: ${ref}. Do not pay again until confirmation completes.`
        : 'Payment is still pending confirmation. Do not pay again until confirmation completes.',
    };
  }

  // Explicitly avoid showing raw gateway "Insufficient funds" when codes do not confirm it.
  if (includesAny(gatewayMessage, ['insufficient']) && !includesAny(blob, ['e1601', 'e501', 'nsf'])) {
    return {
      code: 'gateway_failure',
      category: 'unknown',
      message: ref
        ? `Payment could not be completed. Reference: ${ref}. Please try another method or contact support.`
        : 'Payment could not be completed. Please try another method or contact support.',
    };
  }

  return {
    code: 'gateway_failure',
    category: 'unknown',
    message: ref
      ? `Payment could not be completed. Reference: ${ref}. Please try another method or contact support.`
      : 'Payment could not be completed. Please try another method or contact support.',
  };
}

function createVerifyHash(key, command, var1, salt) {
  return sha512(`${key}|${command}|${var1}|${salt}`);
}

/**
 * Call PayU Verify Payment API. Never logs salt or card data.
 */
export async function verifyPayUPayment(txnid, { timeoutMs = 8000 } = {}) {
  const config = getPayUConfig();
  const command = 'verify_payment';
  const var1 = String(txnid || '').trim();
  if (!var1) throw new Error('txnid is required for PayU verify_payment');

  const body = new URLSearchParams({
    key: config.key,
    command,
    var1,
    hash: createVerifyHash(config.key, command, var1, config.salt),
  });

  const response = await fetch(config.infoUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`PayU verify_payment HTTP ${response.status}: ${text.slice(0, 200)}`);
  }

  const payload = await response.json();
  const details = payload?.transaction_details?.[var1]
    || payload?.transaction_details?.[var1.toUpperCase()]
    || null;

  const rawStatus = String(details?.status || details?.unmappedstatus || payload?.status || '').toLowerCase();
  const unmapped = String(details?.unmappedstatus || '').toLowerCase();
  const amount = details?.amt || details?.amount || details?.transaction_amount || null;

  let outcome = 'unknown';
  if (['success', 'captured'].includes(rawStatus) || unmapped === 'captured') {
    outcome = 'success';
  } else if (['failure', 'failed', 'bounced'].includes(rawStatus) || ['failed', 'bounced'].includes(unmapped)) {
    outcome = 'failed';
  } else if (['pending', 'in progress', 'initiated', 'auth'].includes(rawStatus) || unmapped === 'pending') {
    outcome = 'pending';
  }

  const safeDetails = extractSafePayUFields({
    txnid: var1,
    mihpayid: details?.mihpayid || details?.idp || '',
    status: details?.status || '',
    unmappedstatus: details?.unmappedstatus || '',
    error: details?.error_code || details?.error || '',
    error_Message: details?.error_Message || details?.field9 || '',
    field9: details?.field9 || '',
    PG_TYPE: details?.PG_TYPE || details?.pg_type || '',
    bank_ref_num: details?.bank_ref_num || details?.bank_ref_no || '',
    amount: amount != null ? String(amount) : '',
    mode: details?.mode || '',
  });

  logSafePayUResponse('verify_payment', safeDetails);

  return {
    ok: true,
    outcome,
    txnid: var1,
    amount: amount != null ? Number(amount).toFixed(2) : null,
    mihpayid: safeDetails.mihpayid || null,
    details: safeDetails,
    rawStatus,
    unmappedstatus: unmapped,
    message: mapPayUUserMessage(safeDetails, { reference: var1 }),
  };
}

/** Parse PayU webhook/callback body across common content types. */
export async function parsePayURequestBody(req) {
  const contentType = String(req.headers.get('content-type') || '').toLowerCase();

  if (contentType.includes('application/json')) {
    const json = await req.json();
    return Object.fromEntries(
      Object.entries(json || {}).map(([key, value]) => [key, value == null ? '' : String(value)])
    );
  }

  if (contentType.includes('multipart/form-data') || contentType.includes('application/x-www-form-urlencoded')) {
    const formData = await req.formData();
    return Object.fromEntries(formData.entries());
  }

  // Fallback: try formData first, then urlencoded text
  try {
    const formData = await req.formData();
    return Object.fromEntries(formData.entries());
  } catch {
    const text = await req.text();
    const params = new URLSearchParams(text);
    return Object.fromEntries(params.entries());
  }
}
