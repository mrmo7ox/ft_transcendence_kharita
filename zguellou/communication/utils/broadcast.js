const { getIo } = require('../socket');
const logger = require('./logger');

const ALLOWED_BROADCAST_EVENTS = [
  'university:new',
  'university:reviewed',
  'program:new',
  'program:reviewed',
  'report:new',
  'report:reviewed',
];

function broadcastToAdmins(event, payload) {
  if (!ALLOWED_BROADCAST_EVENTS.includes(event)) {
    throw new Error(`Invalid broadcast event: ${event}`);
  }
  getIo().to('admins').emit(event, payload);
  logger.info(`Broadcast ${event} -> admins (${JSON.stringify(payload)})`);
}

module.exports = { broadcastToAdmins, ALLOWED_BROADCAST_EVENTS };