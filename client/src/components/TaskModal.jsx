import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createTask, updateTask } from '../redux/slices/taskSlice';
import { CalendarDays, FileText, Flag, Layers3, UserRound, X } from 'lucide-react';

const getInitialFormData = (task, initialDueDate, initialType) => ({
  title: task?.title || '',
  description: task?.description || '',
  priority: task?.priority || 'Media',
  type: task?.type || initialType || 'Tarea',
  assignedTo: task?.assignedTo?._id || task?.assignedTo || '',
  dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : initialDueDate || new Date().toISOString().split('T')[0],
  executionDateTime: task?.executionDateTime ? new Date(task.executionDateTime).toISOString().slice(0, 16) : '',
});

const TaskModal = ({ isOpen, onClose, taskToEdit, initialDueDate, initialType }) => {
  const dispatch = useDispatch();
  const { user, members } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState(getInitialFormData(taskToEdit, initialDueDate, initialType));
  const isEditing = Boolean(taskToEdit);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formData.title.trim()) return;

    const taskData = {
      ...formData,
      assignedTo: formData.assignedTo || null,
      executionDateTime: formData.type === 'Reunion' && formData.executionDateTime ? new Date(formData.executionDateTime).toISOString() : null,
    };

    if (isEditing) {
      dispatch(updateTask({ id: taskToEdit._id, taskData }));
    } else {
      dispatch(createTask(taskData));
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">{isEditing ? 'Editar nota' : 'Nueva nota'}</p>
            <h2 id="task-modal-title">{isEditing ? 'Refina los detalles' : 'Dale forma a una idea'}</h2>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Cerrar">
            <X aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          <label className="form-field form-field-wide">
            <span><FileText aria-hidden="true" /> Título</span>
            <input name="title" type="text" required value={formData.title} onChange={handleChange} placeholder="Ej. Diseñar la nueva experiencia" autoFocus />
          </label>

          <label className="form-field form-field-wide">
            <span><Layers3 aria-hidden="true" /> Comentario</span>
            <textarea name="description" rows="4" value={formData.description} onChange={handleChange} placeholder="Añade el contexto que tu equipo necesita..." />
          </label>

          <div className="form-grid">
            <label className="form-field">
              <span><Flag aria-hidden="true" /> Prioridad</span>
              <select name="priority" value={formData.priority} onChange={handleChange}>
                <option value="Baja">Baja</option>
                <option value="Media">Media</option>
                <option value="Alta">Alta</option>
              </select>
            </label>

            <label className="form-field">
              <span><Layers3 aria-hidden="true" /> Tipo</span>
              <select name="type" value={formData.type} onChange={handleChange}>
                <option value="Tarea">Tarea</option>
                <option value="Reunion">Reunión</option>
                <option value="Bug">Bug</option>
              </select>
            </label>

            {user?.role === 'Admin' && (
              <label className="form-field">
                <span><UserRound aria-hidden="true" /> Asignar a</span>
                <select name="assignedTo" value={formData.assignedTo} onChange={handleChange}>
                  <option value="">Sin asignar</option>
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>{member.name}</option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <label className="form-field form-field-wide">
            <span><CalendarDays aria-hidden="true" /> Fecha de vencimiento</span>
            <input name="dueDate" type="date" required value={formData.dueDate} onChange={handleChange} />
          </label>

          {formData.type === 'Reunion' && (
            <label className="form-field form-field-wide">
              <span><CalendarDays aria-hidden="true" /> Fecha y hora de ejecución</span>
              <input name="executionDateTime" type="datetime-local" value={formData.executionDateTime} onChange={handleChange} required />
            </label>
          )}

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="modal-cancel">Cancelar</button>
            <button type="submit" className="modal-submit">{isEditing ? 'Guardar cambios' : 'Crear nota'}</button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default TaskModal;
