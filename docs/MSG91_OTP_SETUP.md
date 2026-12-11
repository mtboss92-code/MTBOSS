# MSG91 OTP Setup (MT-Boss)

MT-Boss website and Expo mobile app both use the same backend OTP APIs. MSG91 credentials stay on the server only.

## Architecture

```
Website  → POST /api/auth/send-otp | verify-otp
Mobile   → POST /api/mobile/auth/send-otp | verify-otp
              ↓
         otp-service.js  (rate limits, phone parse, session handoff)
              ↓
         msg91-client.js → MSG91 SendOTP / Verify / Retry v5
              ↓
         otp-auth-session.js → existing JWT / cookies / roles
```

## Required environment variables

| Variable | Required | Notes |
|----------|----------|-------|
| `MSG91_AUTH_KEY` | Yes | Auth key from MSG91 dashboard |
| `MSG91_TEMPLATE_ID` | Yes | OTP template ID (must include `##OTP##`) |
| `MSG91_SENDER_ID` | Recommended | DLT-approved sender ID (usually bound to the OTP template in MSG91) |
| `MSG91_BASE_URL` | No | Default `https://control.msg91.com` |
| `MSG91_PRINCIPAL_ENTITY_ID` | No | Documented for ops; DLT PE ID is normally mapped in MSG91 panel |
| `MSG91_TEMPLATE_VARS` | No | JSON object of extra template variables if your template needs them |
| `MSG91_ANDROID_HASH_VAR` | No | Template variable name for Android SMS Retriever hash (default `HASH`) |
| `MSG91_RESEND_MODE` | No | `send` (default, new OTP) or `retry` (same OTP) |
| `MSG91_REPORT_WAIT_MS` | No | Delay before polling delivery report (default `2500`) |
| `MSG91_REPORT_POLL_ATTEMPTS` | No | Poll attempts after SendOTP accept (default `2`) |
| `MSG91_WEBHOOK_SECRET` | No | Shared secret for OTP delivery webhook header |
| `OTP_DEV_MODE` | No | `true` skips MSG91 and accepts fixed OTP `123456` |

## Delivery tracking (API accept ≠ handset delivery)

After MSG91 accepts SendOTP (`REQUEST_ACCEPTED`), the backend:

1. Logs a masked mobile + `requestId` + template id (never OTP / AuthKey / full MSISDN).
2. Polls `GET /api/v5/report/logs/p/otp?requestId=...` for `status` / `failureReason`.
3. Stores the result in `mobile_otp_delivery_reports`.
4. Returns `acceptanceStatus` + `deliveryStatus` on send-otp (verification is unchanged even if the report is still pending).

Statuses: `REQUEST_ACCEPTED`, `DELIVERED`, `DELIVERY_FAILED`, `DELIVERY_PENDING`, `DELIVERY_UNKNOWN`.

### Optional webhook

MSG91 supports OTP “On Report Received” webhooks. Point them to:

`POST /api/webhooks/msg91/otp-delivery`

Add custom header `x-mtboss-webhook-secret: <MSG91_WEBHOOK_SECRET>` in the MSG91 webhook UI.

### Diagnose recent reports (read-only)

```bash
node scripts/diagnose-msg91-otp-delivery.mjs --a 91XXXXXXXXXX --b 91YYYYYYYYYY
```

## MSG91 dashboard checklist

1. OTP → Templates: create/approve template with brand spelling **MT-Boss / MTBOSS** as registered on DLT.
2. Map the DLT-approved content template and sender ID to the MSG91 OTP template.
3. Copy the OTP **template ID** into `MSG91_TEMPLATE_ID`.
4. Copy the **Auth Key** into `MSG91_AUTH_KEY`.
5. If Auth Key IP security is enabled, whitelist your production server / Vercel egress IPs.
6. Complete MSG91 KYC so messages are not stuck in DEMO content mode.
7. For Android autofill (SMS Retriever), include a DLT-approved template variable for the app hash (default name `HASH`) on its **own last line**. Example body shape:

```text
Your MT-Boss OTP is ##OTP##.

##HASH##
```

The mobile app sends `android_app_hash` on `/api/mobile/auth/send-otp`. Debug builds show the hash on the OTP screen in `__DEV__`. Production/Play App Signing hashes differ from debug — capture the hash from the exact build under test.

## API contract (unchanged for clients)

### Send OTP

`POST /api/auth/send-otp` or `POST /api/mobile/auth/send-otp`

```json
{ "phone": "+919876543210" }
```

Mobile may also send:

```json
{ "phone": "+919876543210", "android_app_hash": "AB12cd3Efgh" }
```

Success includes `resend_after_seconds` (60) and `valid_for_minutes` (5).

### Verify OTP

`POST /api/auth/verify-otp` or `POST /api/mobile/auth/verify-otp`

```json
{ "phone": "+919876543210", "code": "123456", "role": "user" }
```

On success with `role`, existing session/JWT issuance runs unchanged.

## Real SMS test steps

1. Set `OTP_DEV_MODE=false` and fill MSG91 env vars on the server.
2. Restart the Next.js app.
3. Call send-otp with an authorized Indian test number.
4. Confirm SMS content matches the approved DLT template.
5. Verify with the correct OTP, then with a wrong OTP.
6. Wait for the 60s cooldown and resend.
7. Repeat from website login and mobile app login against the same API host.
