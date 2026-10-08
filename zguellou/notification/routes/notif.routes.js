const express = require('express');
const notification = require('../controllers/notif.controller');
const { authenticate, authorize } = require('../middleware/auth');
const limits = require('../middleware/rateLimit');

const router = express.Router();

// requests
router.post('/requests', authenticate, limits.submitRequestLimit, notification.submitRequest);
router.get('/requests/unfulfilled', authenticate, authorize('ADMIN', 'SUPERADMIN'), notification.listUnfulfilled);
router.post('/requests/:id/fulfill', authenticate, authorize('ADMIN', 'SUPERADMIN'), limits.fulfillLimit, notification.fulfillRequest);

// notifications
router.get('/notifications', authenticate, notification.listNotifications);
router.get('/notifications/unread-count', authenticate, notification.getUnreadCount);
router.post('/notifications/:id/read', authenticate, notification.markOneRead);
router.post('/notifications/read-all', authenticate, notification.markAllRead);

// announcement
router.post('/announcements', authenticate, authorize('ADMIN', 'SUPERADMIN'), limits.announcementLimit, notification.sendAnnouncement);



module.exports = router;