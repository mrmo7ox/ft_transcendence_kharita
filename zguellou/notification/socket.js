const { Server } = require('socket.io');
const { verifyAccessToken } = require('./utils/tokens');

let io = null;

function initSocket(server) {
  io = new Server(server, {
    cors: { origin: process.env.FRONTEND_URL, credentials: true },
    pingInterval: 25000,
    pingTimeout: 20000,
  });

  // --- handshake auth ---
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('unauthorized'));

    const decoded = verifyAccessToken(token);
    if (!decoded) return next(new Error('unauthorized'));

    socket.data.userId = decoded.id;
    socket.data.role = decoded.role;
    next();
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.data.userId}`);

    if (socket.data.role === 'ADMIN' || socket.data.role === 'SUPERADMIN') {
      socket.join('admins');
    } else {
      socket.join('users');
    }

    // Re-auth on token refresh. Cheap: JWT verify only, no DB.
    socket.on('auth:refresh', (newToken, cb) => {
      const decoded = verifyAccessToken(newToken);
      if (!decoded || decoded.id !== socket.data.userId) {
        return typeof cb === 'function' && cb({ ok: false });
      }
      socket.data.role = decoded.role;

      // Role could theoretically change; keep room membership honest
      const isAdmin = decoded.role === 'ADMIN' || decoded.role === 'SUPERADMIN';
      if (isAdmin) {
        socket.join('admins');
        socket.leave('users');
      } else {
        socket.join('users');
        socket.leave('admins');
      }
      if (typeof cb === 'function') cb({ ok: true });
    });

    socket.on('disconnect', () => { /* optional log */ });
  });

  return io;
}

function getIo() {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
}

function disconnectUserSockets(userId) {
  getIo().in(`user:${userId}`).disconnectSockets(true);
}

module.exports = { initSocket, getIo, disconnectUserSockets };