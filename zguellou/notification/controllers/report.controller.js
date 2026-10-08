const pool = require('../db');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');
const logger = require('../utils/logger');
const reportModel = require('../models/report.model');

const TITLE_MAX = 255;
const CONTENT_MAX = 5000;

async function submitReport(req, res) {
  const locale = getLocale(req);
  const { title, content, email } = req.body || {};

  if (typeof title !== 'string' || typeof content !== 'string') {
    return res.status(400).json({ error: getMessage('validation/invalid_payload', locale) });
  }
  const cleanTitle = title.trim();
  const cleanContent = content.trim();
  const cleanEmail = typeof email === 'string' ? email.trim() : '';

  if (!cleanTitle)
    return res.status(400).json({ error: getMessage('validation/title_required', locale) });
  if (cleanTitle.length > TITLE_MAX)
    return res.status(400).json({ error: getMessage('validation/title_too_long', locale).replace('{max}', TITLE_MAX) });
  if (!cleanContent)
    return res.status(400).json({ error: getMessage('validation/content_required', locale) });
  if (cleanContent.length > CONTENT_MAX)
    return res.status(400).json({ error: getMessage('validation/content_too_long', locale).replace('{max}', CONTENT_MAX) });

  const report = await reportModel.createReport({
    reporterUserId: req.user?.id || null,
    email: cleanEmail || null,
    title: cleanTitle,
    content: cleanContent,
  });

  logger.info(`Report ${report.id} submitted (reporter=${req.user?.id || 'anonymous'})`);

  return res.status(201).json({ report: { id: report.id } });
}

async function listReports(req, res) {
  const statusParam = req.query.status; // 'open' | 'fixed' | undefined
  let status;
  if (statusParam === 'open')
    status = ['new', 'in_progress'];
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

async function claimReport(req, res) {
  const locale = getLocale(req);
  const updated = await reportModel.claimReport({
    reportId: req.params.id,
    adminId: req.user.id,
  });
  if (!updated) {
    return res.status(409).json({ error: getMessage('report/already_claimed', locale) });
  }
  res.json({ report: updated });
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
  res.json({ report: updated });
}

async function closeReport(req, res) {
  const locale = getLocale(req);
  const { resolution_note } = req.body || {};
  const cleanNote =
    typeof resolution_note === 'string' && resolution_note.trim()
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

  res.json({ report: updated });
}

async function notifyEmail({ to, template, locale, data }) {
  const res = await fetch(`${process.env.AUTH_SERVICE_URL}/internal/send-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-internal-secret': process.env.AUTH_INTERNAL_SECRET,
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
  closeReport,
};