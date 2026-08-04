const Team = require('../models/Team');
const User = require('../models/User');

const createTeam = async (ownerId, teamData) => {
  const team = await Team.create({
    ...teamData,
    owner: ownerId,
    admins: [ownerId],
    members: [ownerId],
  });

  return team.populate('owner admins members', 'name email role');
};

const listTeams = async (userId) => {
  return Team.find({ members: userId })
    .populate('owner admins members', 'name email role')
    .sort({ createdAt: -1 });
};

const getTeamById = async (teamId, userId) => {
  const team = await Team.findById(teamId).populate('owner admins members', 'name email role');
  if (!team || !team.members.some((memberId) => memberId._id?.toString() === userId.toString())) {
    throw new Error('No tienes acceso a este equipo');
  }
  return team;
};

const inviteMember = async (teamId, inviterId, targetEmail, role) => {
  const team = await Team.findById(teamId);
  if (!team) throw new Error('Equipo no encontrado');
  if (!team.admins.some((adminId) => adminId.toString() === inviterId.toString())) {
    throw new Error('Solo un administrador puede invitar miembros');
  }

  const targetUser = await User.findOne({ email: targetEmail });
  if (!targetUser) throw new Error('Usuario no encontrado');
  if (team.members.some((memberId) => memberId.toString() === targetUser._id.toString())) {
    throw new Error('El usuario ya pertenece al equipo');
  }

  team.members.push(targetUser._id);
  if (role === 'admin') {
    team.admins.push(targetUser._id);
  }
  await team.save();

  return team.populate('owner admins members', 'name email role');
};

const updateMemberRole = async (teamId, requesterId, targetUserId, role) => {
  const team = await Team.findById(teamId);
  if (!team) throw new Error('Equipo no encontrado');
  const isAdmin = team.admins.some((adminId) => adminId.toString() === requesterId.toString());
  if (!isAdmin) throw new Error('Solo un administrador puede cambiar roles');

  if (role === 'admin') {
    if (!team.admins.some((adminId) => adminId.toString() === targetUserId.toString())) {
      team.admins.push(targetUserId);
    }
  } else {
    team.admins = team.admins.filter((adminId) => adminId.toString() !== targetUserId.toString());
  }

  await team.save();
  return team.populate('owner admins members', 'name email role');
};

module.exports = {
  createTeam,
  listTeams,
  getTeamById,
  inviteMember,
  updateMemberRole,
};
