require('dotenv')

const required = ['NOTIF_INTERNAL_SECRET', 'JWT_SECRET', 'DATABASE_URL'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length > 0) {
  console.error(`❌ Missing required env vars: ${missing.join(', ')}`);
  process.exit(1);
}

const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const logger = require('./utils/logger');
const { getMessage } = require('./errors/messages');
const getLocale = require('./utils/locale');
const { initSocket } = require('./socket');

const notifRoutes = require('./routes/notif.routes');
const reportRoutes = require('./routes/report.routes');
const internalRoutes = require('./internal.routes');
const { startCleanupJob } = require('./jobs/cleanup');

const app = express();
const server = http.createServer(app);
const PORT = process.env.NOTIF_PORT || 7001;

app.set('trust proxy', 1);
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

morgan.token('url-redacted', (req) =>
  (req.originalUrl || req.url).replace(/([?&])token=[^&]+/g, '$1token=[REDACTED]'));
app.use(morgan(':method :url-redacted :status :response-time ms - :remote-addr',
  { stream: { write: (m) => logger.info(m.trim()) } }));

app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, private');
  res.setHeader('Vary', 'Authorization, Origin');
  next();
});

// Socket.IO must be initialized BEFORE routes that use it
const io = initSocket(server);
app.set('io', io);

app.use('/api', notifRoutes);
app.use('/api', reportRoutes);
app.use('/internal', internalRoutes);

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', ts: new Date().toISOString() }));

app.use((err, req, res, next) => {
  logger.error(err.stack, { method: req.method, url: req.originalUrl });
  const locale = getLocale(req);
  res.status(500).json({ error: getMessage('internal_error', locale) });
});

server.listen(PORT, () => {
  logger.info(`Notif service running on port ${PORT}`);
  startCleanupJob();
});

module.exports = { app, server, io };