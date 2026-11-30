import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config({ path: '.env', quiet: true });

const host = String(process.env.SMTP_HOST || '').trim();
const port = Number.parseInt(process.env.SMTP_PORT || '587', 10);
const user = String(process.env.SMTP_USER || '').trim();
const pass = String(process.env.SMTP_PASS || '');

if (!host || !user || !pass || !Number.isInteger(port)) {
  console.error('SMTP_VERIFY_FAILED', {
    code: 'INCOMPLETE_CONFIG',
    host: Boolean(host), user: Boolean(user), pass: Boolean(pass), port: Number.isInteger(port),
  });
  process.exitCode = 1;
} else {
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    name: process.env.SMTP_HELO_NAME || 'mtboss.in',
    family: Number.parseInt(process.env.SMTP_IP_FAMILY || '4', 10),
    auth: { user, pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
  try {
    await transporter.verify();
    console.log('SMTP_VERIFY_OK');
  } catch (error) {
    const safeMessage = String(error?.message || '')
      .replaceAll(user, '[redacted-user]')
      .replaceAll(pass, '[redacted-password]')
      .slice(0, 240);
    console.error('SMTP_VERIFY_FAILED', {
      code: String(error?.code || 'UNKNOWN').slice(0, 40),
      command: String(error?.command || '').slice(0, 40),
      responseCode: Number(error?.responseCode || 0),
      message: safeMessage,
    });
    process.exitCode = 1;
  } finally {
    transporter.close();
  }
}
