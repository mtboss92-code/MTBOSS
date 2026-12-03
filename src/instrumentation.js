/**
 * Next.js instrumentation — validates critical payment env at startup.
 * Does not print secrets (salt/key values).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'edge') return;

  try {
    const { validatePayUEnv } = await import('@/lib/payu');
    const soft = process.env.NODE_ENV !== 'production';
    const config = validatePayUEnv({ soft: true });
    if (!config) {
      console.warn('[PayU] PAYU_KEY / PAYU_SALT not set — online payments will fail until configured.');
      return;
    }
    const appUrl = String(process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '');
    console.info(
      `[PayU] Configured for ${config.environment} endpoints (${config.paymentUrl.includes('test.payu') ? 'test' : 'production'} payment host).`
    );
    if (appUrl && !appUrl.includes('localhost')) {
      console.info(`[PayU] Configure PayU Dashboard webhook/s2s URL to: ${appUrl}/api/payu/webhook`);
    }
  } catch (error) {
    console.error('[PayU] Startup validation failed:', error?.message || error);
    if (process.env.NODE_ENV === 'production' && process.env.VERCEL === '1') {
      // Surface misconfiguration clearly in Vercel logs without crashing the whole process boot.
    }
  }
}
