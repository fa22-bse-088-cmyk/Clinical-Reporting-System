const Notification = require('../models/Notification');

exports.getForUser = async (req, res, next) => {
  try {
    const { userId } = req.query;
    const items = userId ? await Notification.find({ userId }).sort({ createdAt: -1 }) : await Notification.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) { next(err); }
};
