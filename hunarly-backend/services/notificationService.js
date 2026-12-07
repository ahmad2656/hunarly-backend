const Notification = require("../models/Notification");
const { getIO } = require("../sockets");

const notify = async (userId, type, message, link) => {
  const notification = await Notification.create({
    user: userId,
    type,
    message,
    link,
  });

  const io = getIO();
  if (io) io.to(`user:${userId}`).emit(type, notification);

  return notification;
};

module.exports = { notify };