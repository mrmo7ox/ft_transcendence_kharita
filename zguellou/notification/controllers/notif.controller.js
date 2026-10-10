const pool = require('../db');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');
const notifModel = require('../models/notif.model');
const { getIo } = require('../socket');
const crypto = require('crypto');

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

  getIo().to('users').emit('notification:new', {
    id: crypto.randomUUID(),
    type: 'announcement',
    title: cleanTitle,
    content: cleanContent,
    read_at: null,
    created_at: createdAt.toISOString(),
  });

  res.status(201).json({ delivered_to: count });
}

module.exports = {
  listNotifications,
  getUnreadCount,
  markOneRead,
  markAllRead,
  sendAnnouncement,
};