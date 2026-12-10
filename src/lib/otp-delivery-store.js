/**
 * Persist MSG91 OTP delivery reports (poll + webhook) for diagnosis.
 * Never stores OTP codes or AuthKeys. Mobiles are stored masked only.
 */

import pool from '@/lib/db';
import { createInitializationGuard } from '@/lib/api-utils';
import { OTP_DELIVERY_STATUS, maskMobile } from '@/lib/msg91-client';

export const ensureOtpDeliveryReportSchema = createInitializationGuard(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.mobile_otp_delivery_reports (
      id SERIAL PRIMARY KEY,
      request_id VARCHAR(128) NOT NULL,
      mobile_masked VARCHAR(32),
      template_id VARCHAR(64),
      acceptance_status VARCHAR(32) NOT NULL DEFAULT 'REQUEST_ACCEPTED',
      delivery_status VARCHAR(32) NOT NULL DEFAULT 'DELIVERY_PENDING',
      failure_reason TEXT,
      failure_class VARCHAR(64),
      status_code VARCHAR(64),
      raw_status VARCHAR(64),
      delivered_at TEXT,
      source VARCHAR(32) NOT NULL DEFAULT 'poll',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT mobile_otp_delivery_reports_request_id_key UNIQUE (request_id)
    )
  `);
  await pool.query(
    `CREATE INDEX IF NOT EXISTS idx_mobile_otp_delivery_reports_updated
       ON public.mobile_otp_delivery_reports (updated_at DESC)`,
  );
}, 24 * 60 * 60 * 1000, 'otp_delivery_reports_schema');

/**
 * Upsert a delivery report by request_id (idempotent for webhooks).
 * @param {{
 *   requestId: string,
 *   mobileMasked?: string | null,
 *   templateId?: string | null,
 *   acceptanceStatus?: string,
 *   deliveryStatus?: string,
 *   failureReason?: string | null,
 *   failureClass?: string | null,
 *   statusCode?: string | null,
 *   rawStatus?: string | null,
 *   deliveredAt?: string | null,
 *   source?: string,
 * }} report
 */
export async function upsertOtpDeliveryReport(report) {
  if (!report?.requestId) return null;
  await ensureOtpDeliveryReportSchema();

  const acceptanceStatus = report.acceptanceStatus || OTP_DELIVERY_STATUS.REQUEST_ACCEPTED;
  const deliveryStatus = report.deliveryStatus || OTP_DELIVERY_STATUS.DELIVERY_UNKNOWN;

  // Prefer explicit masked value when already masked (contains *).
  const masked =
    report.mobileMasked && String(report.mobileMasked).includes('*')
      ? String(report.mobileMasked)
      : report.mobileMasked
        ? maskMobile(report.mobileMasked)
        : null;

  const result = await pool.query(
    `INSERT INTO mobile_otp_delivery_reports (
        request_id, mobile_masked, template_id, acceptance_status, delivery_status,
        failure_reason, failure_class, status_code, raw_status, delivered_at, source
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      ON CONFLICT (request_id) DO UPDATE SET
        mobile_masked = COALESCE(EXCLUDED.mobile_masked, mobile_otp_delivery_reports.mobile_masked),
        template_id = COALESCE(EXCLUDED.template_id, mobile_otp_delivery_reports.template_id),
        acceptance_status = EXCLUDED.acceptance_status,
        delivery_status = EXCLUDED.delivery_status,
        failure_reason = COALESCE(EXCLUDED.failure_reason, mobile_otp_delivery_reports.failure_reason),
        failure_class = COALESCE(EXCLUDED.failure_class, mobile_otp_delivery_reports.failure_class),
        status_code = COALESCE(EXCLUDED.status_code, mobile_otp_delivery_reports.status_code),
        raw_status = COALESCE(EXCLUDED.raw_status, mobile_otp_delivery_reports.raw_status),
        delivered_at = COALESCE(EXCLUDED.delivered_at, mobile_otp_delivery_reports.delivered_at),
        source = EXCLUDED.source,
        updated_at = NOW()
      RETURNING id, request_id, delivery_status, updated_at,
                (xmax = 0) AS inserted`,
    [
      String(report.requestId).slice(0, 128),
      masked,
      report.templateId || null,
      acceptanceStatus,
      deliveryStatus,
      report.failureReason || null,
      report.failureClass || null,
      report.statusCode || null,
      report.rawStatus || null,
      report.deliveredAt || null,
      report.source || 'poll',
    ],
  );

  return result.rows[0] || null;
}

/**
 * @param {string} requestId
 */
export async function getOtpDeliveryReportByRequestId(requestId) {
  if (!requestId) return null;
  await ensureOtpDeliveryReportSchema();
  const result = await pool.query(
    `SELECT * FROM mobile_otp_delivery_reports WHERE request_id = $1 LIMIT 1`,
    [String(requestId)],
  );
  return result.rows[0] || null;
}
