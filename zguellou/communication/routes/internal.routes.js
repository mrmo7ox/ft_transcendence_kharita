const express = require('express');
const disconnectRoutes = require('./internal/disconnect.routes');
const notifyRoutes = require('./internal/notify.routes');
const broadcastRoutes = require('./internal/broadcast.routes')

const router = express.Router();

router.use('/disconnect', disconnectRoutes);
router.use('/notify', notifyRoutes);
router.use('/broadcast', broadcastRoutes);

module.exports = router;