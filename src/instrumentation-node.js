import { validatePayUEnv } from '@/lib/payu';

export async function registerPayUInstrumentation() {
  try {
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
  }
}
