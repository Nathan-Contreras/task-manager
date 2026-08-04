import { Draggable } from '@hello-pangea/dnd';
import { useDispatch, useSelector } from 'react-redux';
import { deleteTask } from '../redux/slices/taskSlice';
import { X, Calendar, User, Edit2, MessageCircle, MoveRight } from 'lucide-react';

const TaskCard = ({ task, index, onEdit, onOpenDetails, onMoveTask }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const priority = task.priority || 'Media';

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirm('¿Eliminar esta nota?')) {
      dispatch(deleteTask(task._id));
    }
  };

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <article
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`task-card ${snapshot.isDragging ? 'task-card-dragging' : ''} ${
            ''
          }`}
        >
          {(user?.role === 'Admin' || user?._id === task.createdBy) && (
            <button
              onClick={handleDelete}
              className="delete-task-button"
              title="Borrar nota"
            >
              <X aria-hidden="true" />
            </button>
          )}

          {/* MODO EDICIÓN IN SITU jaja*/}
          <div>
              <div className="task-card-topline">
                <span className={`priority-badge priority-${priority.toLowerCase()}`}>
                  {priority}
                </span>

                <button
                  onClick={() => onEdit(task)}
                  className="edit-task-button"
                  title="Editar In Situ"
                >
                  <Edit2 aria-hidden="true" />
                </button>
              </div>

              <h4 className="task-title">
                {task.title}
              </h4>
              {task.description && (
                <p className="task-description">
                  {task.description}
                </p>
              )}

              <div className="task-footer">
                <div className="assignee">
                  <div className="mini-avatar">
                    {task.assignedTo?.name ? task.assignedTo.name.charAt(0).toUpperCase() : <User className="w-3 h-3" />}
                  </div>
                  <span>{task.assignedTo?.name || 'Sin asignar'}</span>
                </div>

                <div className="due-date">
                  <Calendar aria-hidden="true" />
                  <span>{new Date(task.dueDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}</span>
                </div>
              </div>
              {task.type === 'Reunion' && task.executionDateTime && (
                <div className="due-date" style={{ marginTop: '8px' }}>
                  <Calendar aria-hidden="true" />
                  <span>{new Date(task.executionDateTime).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}</span>
                </div>
              )}
              <div className="task-card-actions">
              </div>
              <div className="task-card-actions">
                <button
                  type="button"
                  onClick={() => onOpenDetails(task)}
                  className="comments-link"
                >
                  <MessageCircle aria-hidden="true" />
                  <span>Ver historial</span>
                </button>
                <button
                  type="button"
                  onClick={() => onMoveTask(task)}
                  className="mobile-move-task-button"
                >
                  <MoveRight aria-hidden="true" />
                  <span>Mover tarea</span>
                </button>
              </div>
            </div>
        </article>
      )}
    </Draggable>
  );
};

export default TaskCard;