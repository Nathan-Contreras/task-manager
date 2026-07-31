const commentService = require('../services/comment.service');

const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { id: taskId } = req.params;
    const userId = req.user.id; // Del middleware verifyToken

    if (!(await commentService.canAccessTask(taskId, req.user))) {
      return res.status(403).json({ message: 'Solo el Admin o los usuarios involucrados pueden comentar' });
    }

    if (!text) {
      return res.status(400).json({ message: 'El texto del comentario es obligatorio' });
    }

    const newComment = await commentService.addComment(taskId, userId, text);
    res.status(201).json(newComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCommentsByTask = async (req, res) => {
  try {
    const { id: taskId } = req.params;
    if (!(await commentService.canAccessTask(taskId, req.user))) {
      return res.status(403).json({ message: 'No tienes acceso al historial de esta tarea' });
    }
    const comments = await commentService.getCommentsByTask(taskId);
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addComment,
  getCommentsByTask
};