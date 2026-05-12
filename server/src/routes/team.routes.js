const express = require('express');
const router = express.Router();
const teamController = require('../controllers/team.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/members', protect, teamController.getTeamMembers);
router.post('/invite', protect, teamController.inviteMember);
router.delete('/members/:id', protect, teamController.removeMember);

module.exports = router;
