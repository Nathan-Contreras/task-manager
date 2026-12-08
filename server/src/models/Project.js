const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
    title: { type: String, required: true, maxlength: 120 },
    dueDate: { type: String, required: true },
    completedAt: { type: Date, default: null }
});

const projectSchema = new mongoose.Schema({
    name: { type: String, required: true, maxlength: 120 },
    goal: { type: String, default: '', maxlength: 500 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    milestones: { type: [milestoneSchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
