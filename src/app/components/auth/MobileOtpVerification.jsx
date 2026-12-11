'use client';

import { useEffect, useState } from 'react';

export default function MobileOtpVerification({ phone, role, token, onVerified, onError }) {
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const verified = Boolean(token);

  useEffect(() => {
    onVerified?.('');
    setSent(false);
    setOtp('');
  }, [phone, onVerified]);

  const send = async () => {
    const mobile = String(phone || '').replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(mobile)) return onError?.('Enter a valid mobile number before requesting OTP.');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/send-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: `+91${mobile}` }) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Unable to send OTP.');
      setSent(true); setOtp(''); onVerified?.('');
    } catch (e) { onError?.(e.message || 'Unable to send OTP.'); }
    finally { setLoading(false); }
  };

  const verify = async () => {
    const mobile = String(phone || '').replace(/\D/g, '').slice(-10);
    if (!/^\d{6}$/.test(otp)) return onError?.('Enter the 6-digit mobile OTP.');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: `+91${mobile}`, code: otp, signup_role: role }) });
      const data = await res.json();
      if (!res.ok || !data.verified || !data.mobileSignupToken) throw new Error(data.error || 'OTP verification failed.');
      onVerified?.(data.mobileSignupToken);
    } catch (e) { onError?.(e.message || 'OTP verification failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ marginTop: 10, padding: 12, border: '1px solid #cbd5e1', borderRadius: 10 }}>
      {verified ? <strong style={{ color: '#15803d' }}>✓ Mobile number verified</strong> : (
        <>
          <button type="button" onClick={send} disabled={loading}>{loading ? 'Please wait…' : sent ? 'Resend mobile OTP' : 'Send mobile OTP'}</button>
          {sent && <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <input aria-label="Mobile OTP" inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6-digit OTP" />
            <button type="button" onClick={verify} disabled={loading}>Verify OTP</button>
          </div>}
        </>
      )}
    </div>
  );
}
