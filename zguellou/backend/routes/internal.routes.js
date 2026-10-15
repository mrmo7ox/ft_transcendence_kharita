const express = require('express');
const cleanupRoutes = require('./internal/cleanup.routes');
const emailRoutes = require('./internal/email.routes');

const router = express.Router();

router.use('/cleanup', cleanupRoutes);
router.use('/email', emailRoutes);

module.exports = router;