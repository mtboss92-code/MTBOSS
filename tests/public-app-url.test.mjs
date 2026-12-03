import test from 'node:test';
import assert from 'node:assert/strict';
import { getPublicAppOrigin } from '../src/lib/public-app-url.js';

function request(url, headers = {}) {
  const normalized = new Map(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]));
  return {
    url,
    headers: { get: (name) => normalized.get(name.toLowerCase()) || null },
  };
}

function withAppUrls(appUrl, publicUrl, callback) {
  const previousAppUrl = process.env.APP_URL;
  const previousPublicUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl === undefined) delete process.env.APP_URL;
  else process.env.APP_URL = appUrl;
  if (publicUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
  else process.env.NEXT_PUBLIC_APP_URL = publicUrl;

  try {
    callback();
  } finally {
    if (previousAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = previousAppUrl;
    if (previousPublicUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = previousPublicUrl;
  }
}

test('uses the public request host when deployed with a stale localhost setting', () => {
  withAppUrls(undefined, 'http://localhost:3000', () => {
    const req = request('http://127.0.0.1:3000/api/material-enquiries', {
      'x-forwarded-host': 'www.mtboss.in',
      'x-forwarded-proto': 'https',
    });
    assert.equal(getPublicAppOrigin(req), 'https://www.mtboss.in');
  });
});

test('keeps a configured public app URL authoritative', () => {
  withAppUrls('https://mtboss.in/', 'http://localhost:3000', () => {
    assert.equal(
      getPublicAppOrigin(request('https://preview.example.com/api/payu/callback')),
      'https://mtboss.in'
    );
  });
});

test('keeps localhost for genuine local development', () => {
  withAppUrls(undefined, 'http://localhost:3000', () => {
    assert.equal(
      getPublicAppOrigin(request('http://localhost:3000/api/material-enquiries')),
      'http://localhost:3000'
    );
  });
});
