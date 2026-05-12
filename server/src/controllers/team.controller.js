const Team = require('../models/team.model');
const User = require('../models/user.model');
const Activity = require('../models/activity.model');

const getTeamMembers = async (req, res, next) => {
  try {
    const users = await User.find({}, 'name email role avatar createdAt');
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

const inviteMember = async (req, res, next) => {
  try {
    const { email, role } = req.body;
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already in the system' });
    }

    user = await User.create({
      name: email.split('@')[0],
      email,
      password: 'password123',
      role: role || 'Member'
    });

    Activity.create({
      userId: req.user.id,
      action: 'INVITED_MEMBER',
      details: `Invited ${email} as ${role}`
    }).catch(err => console.error(err));

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);

    Activity.create({
      userId: req.user.id,
      action: 'REMOVED_MEMBER',
      details: `Removed member with ID ${id}`
    }).catch(err => console.error(err));

    res.status(200).json({ message: 'Member removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTeamMembers, inviteMember, removeMember };
