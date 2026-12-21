# Agent follow-up reminders

Follow-ups become due at 09:00 Asia/Kolkata on their saved date. The cron endpoint creates durable Activity Track notifications and sends one email to the lead's primary responsible agent (`agent_id`). Pending overdue leads remain visible until completed or rescheduled. Reading a notification never completes a follow-up.

## Deployment

1. Deploy the code with the normal build (`npm run build` runs the registered migration). Existing databases can also initialize the additive schema on the first agent-leads request.
2. Set a strong `CRON_SECRET` in the hosting environment. The job rejects missing/incorrect bearer credentials; it does not trust caller-supplied cron headers.
3. Configure `APP_URL` or `NEXT_PUBLIC_APP_URL` with the public HTTPS site origin and the existing SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`). Never put secrets in public environment variables.
4. `vercel.json` schedules `/api/cron/agent-follow-ups` daily at 03:30 UTC (09:00 IST). Vercel Hobby only allows daily cron jobs and may invoke a daily job at any time within its scheduled hour. If your Vercel plan supports more frequent jobs, or on another host, you may schedule this endpoint every five minutes with `Authorization: Bearer <CRON_SECRET>`. Configure only one scheduler.

The 03:30 UTC run targets 09:00 IST. On Vercel Hobby, the daily run can be delayed within that hour. Actual delivery also depends on SMTP latency. A lead created or edited by its agent after today's cutoff dispatches through Next.js `after()`. Offline agents do not need to log in for delivery. Dashboard data refreshes every 20 seconds while visible.

## Delivery and lifecycle

- Dashboard notifications are inserted separately from SMTP delivery, so email failures cannot hide them. Unique keys prevent duplicate dashboard notifications for the same follow-up version.
- Email failures (including missing SMTP configuration) retry after 15 minutes on a later scheduler run. Successful deliveries are recorded separately. Workers lock and recheck the current lead/version before sending; overlapping runs skip locked rows.
- Each run has a bounded processing window. Remaining emails continue on the next run; monitor backlog and increase worker capacity for larger volumes.
- Date changes, reassignment, completion, closure, and deletion cancel pending delivery and remove obsolete follow-up notifications. Reopening/rescheduling creates a new version.
- Completion requires notes. Rescheduling uses the existing lead edit form and its notes field. Only the primary responsible agent can update the lead; existing shared-lead visibility rules remain in place.
- Like typical SMTP delivery, a crash after SMTP acceptance but before the database commit can result in a duplicate email on retry. The SMTP transport has no transactional idempotency guarantee.

## Verification

Run `node --test --test-isolation=none tests/agent-follow-ups.test.mjs`. Tests use isolated mock database/SMTP adapters and do not send emails. Before enabling production delivery, verify with a test agent: due lead, read versus completed, rescheduled date, closed/deleted lead, SMTP outage/retry, and logged-out email deep link. Live database migration and SMTP delivery require deployment verification.
