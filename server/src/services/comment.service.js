const Comment = require('../models/Comment');

const Task = require('../models/Task');

const canAccessTask = async (taskId, user) => {
  if (user.role === 'Admin') return true;
  const task = await Task.findById(taskId).select('assignedTo createdBy');
  if (!task) return false;
  return [task.assignedTo?.toString(), task.createdBy?.toString()].includes(user.id.toString());
};

const addComment = async (taskId, userId, text) => {
  const comment = await Comment.create({
    task: taskId,
    user: userId,
    text
  });
  return await comment.populate('user', 'name email role');
};

const getCommentsByTask = async (taskId) => {
  return await Comment.find({ task: taskId })
    .populate('user', 'name email role')
    .sort({ createdAt: 1 });
};

module.exports = {
  addComment,
  getCommentsByTask,
  canAccessTask,
};