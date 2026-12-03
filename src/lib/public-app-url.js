function parseOrigin(value) {
  if (!value) return null;

  try {
    const url = new URL(String(value).trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.origin;
  } catch {
    return null;
  }
}

function isLocalOrigin(origin) {
  if (!origin) return false;

  try {
    const hostname = new URL(origin).hostname.toLowerCase();
    return hostname === 'localhost'
      || hostname === '127.0.0.1'
      || hostname === '::1'
      || hostname.endsWith('.localhost');
  } catch {
    return false;
  }
}

function requestOrigin(req) {
  const forwardedHost = req?.headers?.get?.('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || req?.headers?.get?.('host')?.split(',')[0]?.trim();
  const forwardedProto = req?.headers?.get?.('x-forwarded-proto')?.split(',')[0]?.trim();

  if (host) {
    const requestProtocol = parseOrigin(req?.url)?.split(':')[0];
    const protocol = forwardedProto === 'http' || forwardedProto === 'https'
      ? forwardedProto
      : requestProtocol || 'https';
    const forwardedOrigin = parseOrigin(`${protocol}://${host}`);
    if (forwardedOrigin) return forwardedOrigin;
  }

  return parseOrigin(req?.url);
}

/**
 * Resolve the browser-facing app origin used by third-party payment callbacks.
 *
 * A public APP_URL/NEXT_PUBLIC_APP_URL remains authoritative. When an old local
 * value is accidentally present in a deployed environment, the public request
 * host wins so hosted checkout can never send a production customer to localhost.
 */
export function getPublicAppOrigin(req) {
  const configured = parseOrigin(process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL);
  const requested = requestOrigin(req);

  if (configured && !isLocalOrigin(configured)) return configured;
  if (requested && !isLocalOrigin(requested)) return requested;
  return configured || requested;
}

