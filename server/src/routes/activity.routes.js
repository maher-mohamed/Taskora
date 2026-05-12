const express = require('express');
const router = express.Router();
const Activity = require('../models/activity.model');
const { protect } = require('../middleware/auth.middleware');

router.get('/', protect, async (req, res, next) => {
  try {
    const activities = await Activity.find()
      .populate('userId', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(50);
    res.status(200).json(activities);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
