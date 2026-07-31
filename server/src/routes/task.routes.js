const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// Todas las rutas de tareas requieren autenticación JWT
router.use(verifyToken);

// Endpoints del CRUD
router.get('/', taskController.getTasks);
router.post('/', taskController.createTask);
router.get('/analytics', taskController.getAnalytics);
router.get('/:id', taskController.getTaskById);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;