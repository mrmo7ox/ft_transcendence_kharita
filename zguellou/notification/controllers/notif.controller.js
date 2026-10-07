const pool = require('../db');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');
const requestModel = require('../models/request.model');
const notifModel = require('../models/notif.model');
const { getIo } = require('../socket');
const crypto = require('crypto');

// -------- user submits a request --------
async function submitRequest(req, res) {
  const locale = getLocale(req);
  const userId = req.user.id;
  const { title, content } = req.body || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: getMessage('validation/title_required', locale) });
  }
  if (!content || typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ error: getMessage('validation/content_required', locale) });
  }

  const request = await requestModel.createRequest({
    userId, title: title.trim(), content: content.trim(),
  });

  getIo().to('admins').emit('request:new', {
    id: request.id,
    user_id: userId,
    title: request.title,
    content: request.content,
    created_at: request.created_at,
  });

  return res.status(201).json({ request });
}

// -------- admin: list unfulfilled --------
async function listUnfulfilled(req, res) {
  const rows = await requestModel.listUnfulfilled();
  res.json({ requests: rows });
}

// -------- admin: fulfill --------
async function fulfillRequest(req, res, next) {
  const locale = getLocale(req);
  const adminId = req.user.id;
  const { id } = req.params;
  const { status, admin_message } = req.body || {};

  if (status !== 'approved' && status !== 'rejected') {
    return res.status(400).json({ error: getMessage('validation/invalid_status', locale) });
  }
  if (!admin_message || !String(admin_message).trim()) {
    return res.status(400).json({ error: getMessage('validation/message_required', locale) });
  }

  const updated = await requestModel.fulfillRequest({
    requestId: id,
    adminId,
    status,
    adminMessage: String(admin_message).trim(),
  });

  if (!updated) {
    return res.status(409).json({ error: getMessage('notif/already_fulfilled', locale) });
  }

  // notification to the requesting user
  const replyNotif = await notifModel.createNotification({
    userId: updated.user_id,
    type: 'request_reply',
    title: status === 'approved'
      ? getMessage('notif/request_approved_title', 'en')
      : getMessage('notif/request_rejected_title', 'en'),
    content: updated.admin_message,
    payload: { request_id: updated.id, status: updated.status },
  });

  // every admin's list drops it (not just the one who clicked)
  getIo().to('admins').emit('request:fulfilled', { id: updated.id });

  // all the user's tabs get the reply
  getIo().to(`user:${updated.user_id}`).emit('notification:new', replyNotif);

  return res.json({ request: updated });
}

// -------- notifications --------
async function listNotifications(req, res) {
  const unreadOnly = req.query.unread === 'true';
  const notifications = await notifModel.listForUser(req.user.id, { unreadOnly });
  res.json({ notifications });
}

async function getUnreadCount(req, res) {
  const n = await notifModel.unreadCount(req.user.id);
  res.json({ count: n });
}

async function markOneRead(req, res) {
  const updated = await notifModel.markRead(req.user.id, req.params.id);
  if (!updated) return res.status(404).json({ error: 'not_found' });
  getIo().to(`user:${req.user.id}`).emit('notification:read', { id: req.params.id });
  res.json({ ok: true });
}

async function markAllRead(req, res) {
  await notifModel.markAllRead(req.user.id);
  getIo().to(`user:${req.user.id}`).emit('notification:all_read');
  res.json({ ok: true });
}

// -------- announcement --------
const ANNOUNCEMENT_TITLE_MAX = 255;
const ANNOUNCEMENT_CONTENT_MAX = 5000;

async function sendAnnouncement(req, res) {
  const locale = getLocale(req);
  const { title, content } = req.body || {};

  if (typeof title !== 'string' || typeof content !== 'string') {
    return res.status(400).json({ error: getMessage('validation/invalid_payload', locale) });
  }

  const cleanTitle = title.trim();
  const cleanContent = content.trim();

  if (!cleanTitle) {
    return res.status(400).json({ error: getMessage('validation/title_required', locale) });
  }
  if (!cleanContent) {
    return res.status(400).json({ error: getMessage('validation/content_required', locale) });
  }

  if (cleanTitle.length > ANNOUNCEMENT_TITLE_MAX) {
    return res.status(400).json({
      error: getMessage('validation/title_too_long', locale).replace(
        '{max}',
        String(ANNOUNCEMENT_TITLE_MAX)
      ),
    });
  }
  if (cleanContent.length > ANNOUNCEMENT_CONTENT_MAX) {
    return res.status(400).json({
      error: getMessage('validation/content_too_long', locale).replace(
        '{max}',
        String(ANNOUNCEMENT_CONTENT_MAX)
      ),
    });
  }

  const { count, createdAt } = await notifModel.createAnnouncementForAllUsers({
    title: cleanTitle,
    content: cleanContent,
  });

  getIo().emit('notification:new', {
    id: crypto.randomUUID(),
    type: 'announcement',
    title: cleanTitle,
    content: cleanContent,
    payload: {},
    read_at: null,
    created_at: createdAt.toISOString(),
  });

  res.status(201).json({ delivered_to: count });
}

module.exports = {
  submitRequest,
  listUnfulfilled,
  fulfillRequest,
  listNotifications,
  getUnreadCount,
  markOneRead,
  markAllRead,
  sendAnnouncement,
};