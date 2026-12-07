// Email utility — configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM in .env
// Falls back to console.log if not configured.

export function isSmtpConfigured() {
    const host = process.env.SMTP_HOST || process.env.EMAIL_HOST;
    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD;
    return Boolean(host && user && pass);
}

export function validateSmtpConfiguration() {
    const host = String(process.env.SMTP_HOST || process.env.EMAIL_HOST || '').trim();
    const port = Number.parseInt(process.env.SMTP_PORT || '587', 10);
    const user = String(process.env.SMTP_USER || process.env.EMAIL_USER || '').trim();
    const pass = String(process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD || '');
    const from = String(process.env.SMTP_FROM || process.env.EMAIL_FROM || user).trim();
    const valid = Boolean(host && user && pass && from && Number.isInteger(port) && port > 0 && port <= 65535);
    return { valid, host, port, user, from };
}

async function sendSmtpMail({ to, subject, html, text, replyTo, attachments, from: brandedFrom }) {
    const host = process.env.SMTP_HOST || process.env.EMAIL_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD;
    const from = brandedFrom || process.env.SMTP_FROM || process.env.EMAIL_FROM || user || 'noreply@MTBOSS.in';
    const configuredReplyTo = replyTo || process.env.SMTP_REPLY_TO || user;

    if (!isSmtpConfigured()) {
        console.log(`[EMAIL — not configured] To: ${to} | Subject: ${subject}`);
        return null;
    }

    const nodemailer = (await
        import ('nodemailer')).default;
    const ports = [port];
    if (/gmail\.com$/i.test(host) && port === 587) ports.push(465);
    if (/gmail\.com$/i.test(host) && port === 465) ports.push(587);

    let lastError;
    for (const candidatePort of ports) {
        const transporter = nodemailer.createTransport({
            host,
            port: candidatePort,
            secure: candidatePort === 465,
            requireTLS: candidatePort !== 465,
            name: process.env.SMTP_HELO_NAME || 'mtboss.in',
            // Prefer IPv4 for Gmail SMTP. Some local/hosting networks advertise an
            // IPv6 route that accepts DNS resolution but intermittently times out.
            family: Number.parseInt(process.env.SMTP_IP_FAMILY || '4', 10),
            auth: { user, pass },
            connectionTimeout: 15000,
            greetingTimeout: 15000,
            socketTimeout: 20000,
        });

        try {
            const info = await transporter.sendMail({
                from,
                to,
                subject,
                text,
                html,
                attachments,
                replyTo: configuredReplyTo,
                // Keep the SMTP envelope aligned with the authenticated sender. This
                // avoids SPF failures when SMTP_FROM is a display name or alias.
                envelope: { from: user, to },
            });
            if (!info.accepted?.length || info.rejected?.length) {
                throw new Error(`SMTP did not accept the recipient (${info.response || 'no response'})`);
            }
            console.log(`[EMAIL sent] To: ${to} | Subject: ${subject} | Message-ID: ${info.messageId} | Port: ${candidatePort}`);
            transporter.close();
            return info;
        } catch (error) {
            transporter.close();
            lastError = error;
            const retryable = ['ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'ECONNRESET', 'EHOSTUNREACH'].includes(error.code);
            if (!retryable || candidatePort === ports.at(-1)) break;
            console.warn(`[EMAIL retry] SMTP port ${candidatePort} failed (${error.code}); trying alternate Gmail port.`);
        }
    }

    console.warn(`[EMAIL failed] ${lastError?.message || 'Unknown SMTP error'}`);
    throw lastError || new Error('Email delivery failed');
}

const BRAND_NAME = 'MTBoss';

function getAssetBaseUrl() {
    return (process.env.EMAIL_ASSET_BASE_URL || process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || '').replace(/\/$/, '');
}

function getBodyContent(html = '') {
    const match = String(html).trim().match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    return match ? match[1] : html;
}

function createPlainText(html = '') {
    return String(html).replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>|<\/div>|<\/li>|<\/h[1-6]>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/\n{3,}/g, '\n\n').trim();
}

/** A table-based, client-compatible wrapper shared by every MTBoss email. */
export function createBrandedEmail({ content, preheader = '' }) {
    const logo = `<img src="cid:mtboss-official-logo" width="150" alt="MTBoss" style="display:block;width:150px;max-width:100%;height:auto;margin:0 auto;border:0;outline:none;text-decoration:none;" />`;
    return `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head><body style="margin:0;padding:0;background:#f3f4f6;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#f3f4f6;border-collapse:collapse;"><tr><td align="center" style="padding:28px 12px;"><table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-collapse:collapse;"><tr><td align="center" style="padding:28px 28px 20px;border-bottom:1px solid #e5e7eb;">${logo}<div style="margin-top:10px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;letter-spacing:.4px;color:#111827;">MTBoss</div></td></tr><tr><td style="padding:28px;font-family:Arial,Helvetica,sans-serif;color:#374151;font-size:15px;line-height:1.6;">${getBodyContent(content)}</td></tr><tr><td align="center" style="padding:18px 28px;background:#f9fafb;border-top:1px solid #e5e7eb;font-family:Arial,Helvetica,sans-serif;color:#6b7280;font-size:12px;line-height:1.5;">© ${new Date().getFullYear()} MTBoss. Please do not reply with passwords or one-time codes.</td></tr></table></td></tr></table></body></html>`;
}

function emailAddress(value) {
    const match = String(value || '').match(/<([^>]+)>/);
    return (match ? match[1] : value || '').trim();
}

/** Central delivery function. Existing callers retain their current parameters and business rules. */
export async function sendBrandedEmail({ to, subject, html, text, replyTo, attachments, preheader }) {
    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const rawHtml = html || `<p>${String(text || '').replace(/\n/g, '<br />')}</p>`;
    const path = (await
        import ('node:path')).default;
    return sendSmtpMail({
        to,
        subject,
        text: text || createPlainText(rawHtml),
        html: createBrandedEmail({ content: rawHtml, preheader: preheader || subject }),
        attachments: [
            ...(attachments || []),
            {
                filename: 'mtboss-logo.png',
                path: path.join(process.cwd(), 'public', 'logo.png'),
                cid: 'mtboss-official-logo',
                contentDisposition: 'inline',
            },
        ],
        replyTo,
        from: `${BRAND_NAME} <${emailAddress(process.env.SMTP_FROM || process.env.EMAIL_FROM || user)}>`,
    });
}

// All existing calls now receive the branded layout without API changes.
export const sendMail = sendBrandedEmail;

export async function sendEnquiryAcceptedEmail({ to, userName, shopName, categoryName, phone }) {
    await sendMail({
        to,
        subject: `Your ${categoryName} enquiry has been accepted — MTBOSS`,
        html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#fff;border-radius:8px;">
        <h2 style="color:#111;margin-bottom:8px;">Great news, ${userName}! 🎉</h2>
        <p style="color:#555;line-height:1.6;">
          Your enquiry for <strong>${categoryName}</strong> has been accepted by
          <strong>${shopName}</strong>.
        </p>
        <p style="color:#555;line-height:1.6;">
          The supplier will contact you shortly on <strong>${phone}</strong> to discuss
          delivery details, pricing, and schedule.
        </p>
        <div style="background:#f5f5f5;border-radius:6px;padding:16px;margin:20px 0;">
          <p style="margin:0;font-size:13px;color:#333;font-weight:600;">What happens next?</p>
          <ol style="margin:8px 0 0;padding-left:20px;color:#555;font-size:13px;line-height:1.8;">
            <li>Supplier calls you to confirm quantity &amp; delivery address</li>
            <li>Materials are dispatched to your location</li>
            <li>You confirm receipt of materials</li>
          </ol>
        </div>
        <p style="color:#999;font-size:12px;margin-top:24px;">
          — MTBOSSMaterial Marketplace
        </p>
      </div>
    `,
    });
}
