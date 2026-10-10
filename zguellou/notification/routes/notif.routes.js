const express = require('express');
const notification = require('../controllers/notif.controller');
const admin = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth');
const limits = require('../middleware/rateLimit');

const router = express.Router();

// notifications
router.get('/notifications', authenticate, notification.listNotifications);
router.get('/notifications/unread-count', authenticate, notification.getUnreadCount);
router.post('/notifications/:id/read', authenticate, notification.markOneRead);
router.post('/notifications/read-all', authenticate, notification.markAllRead);

router.get('/admin/counts', authenticate, authorize('ADMIN', 'SUPERADMIN'), admin.getAdminCounts);

// announcement
router.post('/announcements', authenticate, authorize('ADMIN', 'SUPERADMIN'), limits.announcementLimit, notification.sendAnnouncement);



module.exports = router;