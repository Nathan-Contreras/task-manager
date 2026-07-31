const Comment = require('../models/Comment');

const addComment = async (taskId, userId, text) => {
  const comment = await Comment.create({
    taskId,
    userId,
    text
  });
  return await comment.populate('userId', 'name email role');
};

const getCommentsByTask = async (taskId) => {
  return await Comment.find({ taskId })
    .populate('userId', 'name email role')
    .sort({ createdAt: -1 }); // hace que los mas recientes se sampleen primero, ojo pelao
};

module.exports = {
  addComment,
  getCommentsByTask
};