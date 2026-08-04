const teamService = require('../services/team.service');

const createTeam = async (req, res) => {
  try {
    const team = await teamService.createTeam(req.user.id, req.body);
    res.status(201).json(team);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const listTeams = async (req, res) => {
  try {
    const teams = await teamService.listTeams(req.user.id);
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTeam = async (req, res) => {
  try {
    const team = await teamService.getTeamById(req.params.id, req.user.id);
    res.json(team);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const inviteMember = async (req, res) => {
  try {
    const team = await teamService.inviteMember(req.params.id, req.user.id, req.body.email, req.body.role);
    res.json(team);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateMemberRole = async (req, res) => {
  try {
    const team = await teamService.updateMemberRole(req.params.id, req.user.id, req.body.userId, req.body.role);
    res.json(team);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { createTeam, listTeams, getTeam, inviteMember, updateMemberRole };
