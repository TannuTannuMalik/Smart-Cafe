const webpush = require('web-push');
const User    = require('../models/User');
const logger  = require('../utils/logger');

webpush.setVapidDetails(
  process.env.VAPID_EMAIL,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

// GET /api/push/vapid-public-key
const getVapidKey = (req, res) => {
  res.status(200).json({ publicKey: process.env.VAPID_PUBLIC_KEY });
};

// POST /api/push/subscribe
const subscribe = async (req, res, next) => {
  try {
    const { subscription } = req.body;
    if (!subscription?.endpoint) {
      return res.status(400).json({ message: 'Invalid subscription object.' });
    }
    await User.findByIdAndUpdate(req.user._id, { pushSubscription: subscription });
    logger.info(`Push subscription saved for user: ${req.user.email}`);
    res.status(201).json({ message: 'Push subscription saved.' });
  } catch (err) { next(err); }
};

// POST /api/push/notify  (test via Postman)
const notify = async (req, res, next) => {
  try {
    const { userId, title, body } = req.body;
    const user = await User.findById(userId);

    if (!user?.pushSubscription?.endpoint) {
      return res.status(404).json({ message: 'No push subscription found for this user.' });
    }

    const payload = JSON.stringify({
      title: title || 'Smart Cafe',
      body:  body  || 'Test notification',
      icon:  '/icon-192.png',
    });

    await webpush.sendNotification(user.pushSubscription, payload);
    logger.info(`Test push sent to user: ${user.email}`);
    res.status(200).json({ message: 'Notification sent.' });
  } catch (err) { next(err); }
};

module.exports = { getVapidKey, subscribe, notify };
