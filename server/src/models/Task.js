const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    priority: { type: String, enum: ['Baja', 'Media', 'Alta'], default: 'Media' },
    type: { type: String, enum: ['Tarea', 'Reunion', 'Bug'], default: 'Tarea' },
    status: { type: String, enum: ['Pendiente', 'En Proceso', 'Finalizado'], default: 'Pendiente' }, // Tablero Kanban
    startedAt: { type: Date },
    completedAt: { type: Date },
    dueDate: { type: Date }, // Para el Calendario
    executionDateTime: { type: Date },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);