const express = require('express');
const router = express.Router();
const teamController = require('../controllers/team.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.use(verifyToken);

router.get('/', teamController.listTeams);
router.post('/', teamController.createTeam);
router.get('/:id', teamController.getTeam);
router.post('/:id/invite', teamController.inviteMember);
router.put('/:id/members/role', teamController.updateMemberRole);

module.exports = router;
