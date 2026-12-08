const express = require('express');
const { isObjectIdOrHexString } = require('mongoose');
const Project = require('../models/Project');
const { verifyToken } = require('../middlewares/auth.middleware');

const router = express.Router();
const clean = (value) => typeof value === 'string' ? value.trim() : '';
const scope = (req) => ({ _id: req.params.projectId, createdBy: req.user.id });
const notFound = (res) => res.status(404).json({ message: 'No se encontró el proyecto o el hito.' });
const validDate = (value) => {
    if (typeof value !== 'string' || value.startsWith('0000-') || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};
const updated = { new: true, runValidators: true };

router.use(verifyToken);
router.param('projectId', (req, res, next, id) => isObjectIdOrHexString(id) ? next() : notFound(res));
router.param('milestoneId', (req, res, next, id) => isObjectIdOrHexString(id) ? next() : notFound(res));

router.get('/', async (req, res) => {
    res.json(await Project.find({ createdBy: req.user.id }).sort({ createdAt: -1, _id: -1 }));
});

router.post('/', async (req, res) => {
    const { name, goal = '' } = req.body || {};
    if (!clean(name) || clean(name).length > 120 || typeof goal !== 'string' || clean(goal).length > 500) {
        return res.status(400).json({ message: 'Indica un nombre de hasta 120 caracteres y una meta de hasta 500.' });
    }
    const project = await Project.create({ name: clean(name), goal: clean(goal), createdBy: req.user.id });
    res.status(201).json(project);
});

router.post('/:projectId/milestones', async (req, res) => {
    const { title, dueDate } = req.body || {};
    if (!clean(title) || clean(title).length > 120 || !validDate(dueDate)) {
        return res.status(400).json({ message: 'Indica un nombre de hasta 120 caracteres y una fecha válida.' });
    }
    const project = await Project.findOneAndUpdate(scope(req), { $push: { milestones: { title: clean(title), dueDate } } }, updated);
    return project ? res.status(201).json(project) : notFound(res);
});

router.patch('/:projectId/milestones/:milestoneId', async (req, res) => {
    const { completed } = req.body || {};
    if (typeof completed !== 'boolean') return res.status(400).json({ message: 'Indica si el hito está completado.' });
    const query = { ...scope(req), 'milestones._id': req.params.milestoneId };
    const completion = completed ? new Date() : null;
    const project = await Project.findOneAndUpdate({
        ...scope(req),
        milestones: { $elemMatch: { _id: req.params.milestoneId, completedAt: completed ? null : { $ne: null } } }
    }, { $set: { 'milestones.$.completedAt': completion } }, updated);
    const result = project || await Project.findOne(query);
    return result ? res.json(result) : notFound(res);
});

router.delete('/:projectId/milestones/:milestoneId', async (req, res) => {
    const project = await Project.findOneAndUpdate(
        { ...scope(req), 'milestones._id': req.params.milestoneId },
        { $pull: { milestones: { _id: req.params.milestoneId } } },
        updated
    );
    return project ? res.json(project) : notFound(res);
});

router.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    console.error('Error en proyectos:', err.message);
    res.status(500).json({ message: 'No se pudo guardar o cargar el proyecto.' });
});

module.exports = router;
