const express = require('express');
const report = require('../controllers/report.controller');
const { authenticate, authorize, optionalAuthenticate } = require('../middleware/auth');
const limits = require('../middleware/rateLimit');
const { submitReportSchema } = require('../middleware/validationSchemas');
const validate = require('../middleware/validate');

const router = express.Router();

// public
router.post('/reports', limits.reportSubmitLimit, optionalAuthenticate, submitReportSchema, validate, report.submitReport );

// admin
router.get('/reports', authenticate, authorize('ADMIN', 'SUPERADMIN'), report.listReports);
router.get('/reports/count', authenticate, authorize('ADMIN', 'SUPERADMIN'), report.getCount);
router.post('/reports/:id/claim', authenticate, authorize('ADMIN', 'SUPERADMIN'), report.claimReport);
router.post('/reports/:id/release', authenticate, authorize('ADMIN', 'SUPERADMIN'), report.releaseReport);
router.post('/reports/:id/close', authenticate, authorize('ADMIN', 'SUPERADMIN'), report.closeReport);
router.delete('/reports/:id', authenticate, authorize('ADMIN', 'SUPERADMIN'), report.deleteReport);

module.exports = router;