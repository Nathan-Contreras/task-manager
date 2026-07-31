const express = require('express');
const router = express.Router({ mergeParams: true });
const commentController = require('../controllers/comment.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/:id/comments', verifyToken, commentController.getCommentsByTask);
router.post('/:id/comments', verifyToken, commentController.addComment);

module.exports = router;