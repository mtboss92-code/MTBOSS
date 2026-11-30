# MT-Boss email infrastructure and BIMI readiness audit

## Current delivery architecture

- SMTP delivery is implemented with Nodemailer in `src/lib/email.js`.
- Configuration is read only on the server from `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` (with legacy `EMAIL_*` fallbacks).
- The authenticated SMTP user remains the SMTP envelope sender, preserving the existing SPF behavior.
- The visible sender is now consistently `MT-Boss <SMTP_FROM>`; no SMTP provider or address has been changed.
- `NEXT_PUBLIC_APP_URL` is already configured and is used to form the public HTTPS logo URL: `/logo.png`.

## Email-sending locations

All locations below call `sendMail` from `src/lib/email.js` and therefore now use `sendBrandedEmail` automatically:

- Password reset OTP: `src/app/api/forgot-password/route.js`
- Vendor registration OTP: `src/app/api/vendor/signup-otp/route.js`
- Calculator quote OTP: `src/app/api/calculator-quote-otp/route.js`
- Service start and finish OTP: `src/app/api/bookings/[id]/start-otp/route.js`, `finish-otp/route.js`
- Vendor assignment notification: `src/app/api/bookings/[id]/accept/route.js`
- Agent credentials: `src/app/api/agents/route.js`
- Franchise credentials and approval: `src/app/api/franchises/route.js`
- Professional inquiries and applications: `src/app/api/professional-enquiries/route.js`, `professional-services/route.js`
- Customer, order, payment, return, review, and inquiry notifications: `src/lib/customer-communications.js`
- Party payment receipts: `src/lib/party-payment-receipts.js`
- Enquiry-accepted notification: `src/lib/email.js`

## Branding behavior

`sendBrandedEmail()` provides the shared table-based shell, centered MT-Boss header/logo, footer, branded sender name, and a plain-text fallback. Existing email body content, recipients, CC/BCC behavior, OTP generation, hashing, expiry, reset-token rules, and API response formats are intentionally unchanged.

## BIMI readiness: manual work still required

The sending domain must be taken from the real `SMTP_FROM` value. It must be checked in the DNS provider dashboard or with the SMTP provider for:

1. SPF authorizing the current SMTP infrastructure.
2. DKIM enabled by the SMTP provider and aligned with the visible From domain (preferred).
3. DMARC alignment passing and, only after all valid senders are verified, a DMARC enforcement policy of `p=quarantine` or `p=reject`.
4. A square official-logo SVG Tiny PS asset hosted publicly over HTTPS as `mtboss-bimi.svg` with `image/svg+xml`.
5. A valid VMC/CMC certificate, if required by the inbox providers being targeted.

Do not publish a BIMI DNS record until the SVG URL and certificate URL are real. The final record will be:

`default._bimi.<sending-domain> TXT "v=BIMI1; l=https://<domain>/email-assets/mtboss-bimi.svg; a=https://<domain>/email-assets/mtboss-vmc.pem"`

The `a=` value must be omitted only when intentionally deploying a logo-only BIMI record and after confirming target-provider policy. Inbox logo display is controlled by each mailbox provider and is not guaranteed.
