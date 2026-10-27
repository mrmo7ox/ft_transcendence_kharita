const { Server } = require('socket.io');
const { verifyAccessToken } = require('./utils/tokens');

let io = null;

function initSocket(server) {
  io = new Server(server, {
    cors: { origin: process.env.FRONTEND_URL, credentials: true },
    pingInterval: 25000,
    pingTimeout: 20000,
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) 
      return next(new Error('unauthorized'));

    const decoded = verifyAccessToken(token);
    if (!decoded) 
      return next(new Error('unauthorized'));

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
  });
}

function getIo() {
  if (!io) 
    throw new Error('Socket.IO not initialized');
  return io;
}

function disconnectUserSockets(userId) {
  getIo().in(`user:${userId}`).disconnectSockets(true);
}

module.exports = { initSocket, getIo, disconnectUserSockets };