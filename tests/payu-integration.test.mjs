import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';

function sha512(value) {
  return crypto.createHash('sha512').update(value).digest('hex');
}

async function withPayUEnv(env, callback) {
  const previous = {
    PAYU_KEY: process.env.PAYU_KEY,
    PAYU_SALT: process.env.PAYU_SALT,
    PAYU_ENV: process.env.PAYU_ENV,
  };
  process.env.PAYU_KEY = env.key;
  process.env.PAYU_SALT = env.salt;
  if (env.environment === undefined) delete process.env.PAYU_ENV;
  else process.env.PAYU_ENV = env.environment;

  // Clear cached config between tests
  const payu = await import(`../src/lib/payu.js?test=${Date.now()}-${Math.random()}`);
  try {
    await callback(payu);
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test('createPayURequest uses production endpoint only when PAYU_ENV=production', async () => {
  await withPayUEnv({ key: 'merchantKey', salt: 'merchantSalt', environment: 'production' }, async (payu) => {
    const payment = payu.createPayURequest({
      txnid: 'TXN1',
      amount: 100,
      productinfo: 'Test',
      firstname: 'Asha',
      email: 'asha@example.com',
      phone: '9999999999',
      surl: 'https://example.com/ok',
      furl: 'https://example.com/fail',
    });
    assert.equal(payment.endpoint, 'https://secure.payu.in/_payment');
    assert.equal(payment.fields.currency, 'INR');
    assert.equal(payment.fields.amount, '100.00');
    assert.ok(payment.fields.hash);
  });
});

test('createPayURequest uses test endpoint otherwise', async () => {
  await withPayUEnv({ key: 'gtKFFx', salt: 'salt', environment: 'test' }, async (payu) => {
    const payment = payu.createPayURequest({
      txnid: 'TXN2',
      amount: 50.5,
      productinfo: 'Test',
      firstname: 'Ram',
      email: 'ram@example.com',
      phone: '9999999999',
      surl: 'https://example.com/ok',
      furl: 'https://example.com/fail',
    });
    assert.equal(payment.endpoint, 'https://test.payu.in/_payment');
    assert.equal(payment.fields.service_provider, 'payu_paisa');
  });
});

test('verifyPayUResponse accepts a valid reverse hash', async () => {
  await withPayUEnv({ key: 'merchantKey', salt: 'merchantSalt', environment: 'test' }, async (payu) => {
    const fields = {
      status: 'success',
      udf1: '1',
      udf2: 'REF',
      udf3: 'shop_order',
      udf4: '',
      udf5: '',
      email: 'a@b.com',
      firstname: 'A',
      productinfo: 'Item',
      amount: '10.00',
      txnid: 'TXN3',
      key: 'merchantKey',
    };
    const reverse = [
      'merchantSalt',
      fields.status,
      '', '', '', '', '',
      fields.udf5, fields.udf4, fields.udf3, fields.udf2, fields.udf1,
      fields.email, fields.firstname, fields.productinfo, fields.amount, fields.txnid,
      'merchantKey',
    ].join('|');
    fields.hash = sha512(reverse);
    assert.equal(payu.verifyPayUResponse(fields), true);
  });
});

test('verifyPayUResponse rejects invalid hash', async () => {
  await withPayUEnv({ key: 'merchantKey', salt: 'merchantSalt', environment: 'test' }, async (payu) => {
    assert.equal(payu.verifyPayUResponse({
      status: 'success',
      amount: '10.00',
      txnid: 'TXN4',
      hash: 'deadbeef',
      key: 'merchantKey',
    }), false);
  });
});

test('mapPayUUserMessage does not blindly trust Insufficient funds text', async () => {
  await withPayUEnv({ key: 'merchantKey', salt: 'merchantSalt', environment: 'test' }, async (payu) => {
    const generic = payu.mapPayUUserMessage({
      status: 'failure',
      error: 'E000',
      error_Message: 'Transaction Failed! Insufficient funds, Try again with other options',
      field9: 'Authentication failed at bank ACS',
      txnid: 'TXN5',
    }, { reference: 'TXN5' });
    assert.equal(generic.category, 'auth_failed');
    assert.match(generic.message, /OTP|3D Secure|authentication/i);

    const realNsf = payu.mapPayUUserMessage({
      status: 'failure',
      error: 'E1601',
      error_Message: 'Insufficient funds',
      field9: 'Not sufficient funds',
      txnid: 'TXN6',
    });
    assert.equal(realNsf.category, 'insufficient_funds');
    assert.match(realNsf.message, /Insufficient available balance/i);

    const limit = payu.mapPayUUserMessage({
      status: 'failure',
      error_Message: 'Transaction limit exceeded',
      field9: 'Daily limit exceeded',
    });
    assert.equal(limit.category, 'limit_exceeded');

    const onlineDisabled = payu.mapPayUUserMessage({
      status: 'failure',
      field9: 'Internet transaction not allowed / e-commerce disabled',
    });
    assert.equal(onlineDisabled.category, 'online_disabled');
  });
});

test('extractSafePayUFields omits sensitive keys', async () => {
  await withPayUEnv({ key: 'merchantKey', salt: 'merchantSalt', environment: 'test' }, async (payu) => {
    const safe = payu.extractSafePayUFields({
      txnid: 'TXN7',
      mihpayid: '403993',
      status: 'failure',
      unmappedstatus: 'failed',
      error: 'E308',
      error_Message: 'Authentication failed',
      field9: 'OTP failed',
      PG_TYPE: 'CC',
      bank_ref_num: 'BR123',
      amount: '199.00',
      cardnum: '4111111111111111',
      cvv: '123',
      salt: 'should-not-appear',
    });
    assert.equal(safe.txnid, 'TXN7');
    assert.equal(safe.error, 'E308');
    assert.equal(safe.cardnum, undefined);
    assert.equal(safe.cvv, undefined);
    assert.equal(safe.salt, undefined);
  });
});

test('production env rejects obvious test key mix', async () => {
  await withPayUEnv({ key: 'gtKFFx', salt: 'salt', environment: 'production' }, async (payu) => {
    assert.throws(() => payu.getPayUConfig(), /mix test and production/i);
  });
});
