const pool = require('../db');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');
const logger = require('../utils/logger');
const reportModel = require('../models/report.model');
const { broadcastToAdmins } = require('../utils/broadcast');

async function submitReport(req, res) {
  const user_agent = req.headers['user-agent'] || null;
  const { title, content, email, category, source_url } = req.body || {};

  const cleanSourceUrl = typeof source_url === 'string' ? source_url.slice(0, 2048) : null;
  const cleanUserAgent = typeof user_agent === 'string' ? user_agent.slice(0, 512) : null;

  let contactEmail = null;
  if (req.user?.id) {
    const { rows } = await pool.query(
      'SELECT email FROM users WHERE id = $1',
      [req.user.id]
    );
    contactEmail = rows[0]?.email || null;
  } else if (typeof email === 'string' && email.trim()) {
    contactEmail = email.trim();
  }

  const report = await reportModel.createReport({
    reporterUserId: req.user?.id || null,
    email: contactEmail,
    title: title,
    content: content,
    category: category,
    sourceUrl: cleanSourceUrl,
    userAgent: cleanUserAgent,
  });

  logger.info(`Report ${report.id} submitted (reporter=${req.user?.id || 'anonymous'})`);

  broadcastToAdmins('report:new', { id: report.id });

  return res.status(201).json({ report: { id: report.id } });
}

async function listReports(req, res) {
  const statusParam = req.query.status;
  let status;
  if (statusParam === 'all') 
    status = undefined;
  else if (statusParam === 'new') 
    status = ['new'];
  else if (statusParam === 'in_progress') 
    status = ['in_progress'];
  else if (statusParam === 'fixed') 
    status = ['fixed'];
  else 
    status = ['new', 'in_progress'];

  const reports = await reportModel.listReports({ status });
  res.json({ reports });
}

async function getCount(req, res) {
  const count = await reportModel.openCount();
  res.json({ count });
}

async function getReportWithNames(id) {
  const { rows } = await pool.query(
    `SELECT r.*,
            u.first_name AS reporter_first_name,
            u.last_name  AS reporter_last_name,
            a.first_name AS admin_first_name,
            a.last_name  AS admin_last_name
     FROM reports r
     LEFT JOIN users u ON u.id = r.reporter_user_id
     LEFT JOIN users a ON a.id = r.assigned_admin_id
     WHERE r.id = $1`,
    [id]
  );
  return rows[0] || null;
}

async function claimReport(req, res) {
  const locale = getLocale(req);
  const updated = await reportModel.claimReport({
    reportId: req.params.id,
    adminId: req.user.id,
  });
  if (!updated) {
    return res.status(409).json({ error: getMessage('report/already_claimed', locale) });
  }
  const full = await getReportWithNames(updated.id);
  broadcastToAdmins('report:reviewed', { id: updated.id });
  res.json({ report: full });
}

async function releaseReport(req, res) {
  const locale = getLocale(req);
  const updated = await reportModel.releaseReport({
    reportId: req.params.id,
    adminId: req.user.id,
  });
  if (!updated) {
    return res.status(409).json({ error: getMessage('report/not_yours_to_release', locale) });
  }
  broadcastToAdmins('report:reviewed', { id: updated.id });
  res.json({ report: updated });
}

async function closeReport(req, res) {
  const locale = getLocale(req);
  const { resolution_note } = req.body || {};
  const cleanNote = typeof resolution_note === 'string' && resolution_note.trim()
      ? resolution_note.trim()
      : 'Thanks for your report - this has been resolved.';

  const updated = await reportModel.closeReport({
    reportId: req.params.id,
    adminId: req.user.id,
    resolutionNote: cleanNote,
  });
  if (!updated) {
    return res.status(409).json({ error: getMessage('report/not_yours_to_close', locale) });
  }

  if (updated.email) {
    notifyEmail({
      to: updated.email,
      template: 'report_fixed',
      locale: 'en',
      data: {
        reportTitle: updated.title,
        note: cleanNote,
      },
    }).catch((e) =>
      logger.error(`Failed to send report-closed email for ${updated.id}: ${e.message}`)
    );
  }
  broadcastToAdmins('report:reviewed', { id: updated.id });
  res.json({ report: updated });
}

async function deleteReport(req, res) {
  const locale = getLocale(req);
  const ok = await reportModel.deleteReport(req.params.id);
  if (!ok) {
    return res.status(404).json({ error: getMessage('report/not_found', locale) });
  }
  broadcastToAdmins('report:reviewed', { id: req.params.id });
  res.json({ ok: true });
}

async function notifyEmail({ to, template, locale, data }) {
  const res = await fetch(`${process.env.AUTH_SERVICE_URL}/internal/email/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-internal-secret': process.env.EMAIL_INTERNAL_SECRET,
    },
    body: JSON.stringify({ to, template, locale, data }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`auth send-email returned ${res.status}`);
  }
}

module.exports = {
  submitReport,
  listReports,
  getCount,
  claimReport,
  releaseReport,
  deleteReport,
  closeReport,
};