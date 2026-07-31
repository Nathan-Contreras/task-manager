import { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import API from '../api/axios';

const formatCommentDate = (date) => new Date(date).toLocaleString('es-ES', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

const TaskDetailsModal = ({ task, onClose }) => {
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadComments = async () => {
      try {
        const response = await API.get(`/tasks/${task._id}/comments`);
        if (isMounted) setComments(response.data);
      } catch (error) {
        toast.error(error.response?.data?.message || 'No se pudo cargar el historial');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadComments();
    return () => { isMounted = false; };
  }, [task._id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = commentText.trim();
    if (!text) return;

    setSending(true);
    try {
      const response = await API.post(`/tasks/${task._id}/comments`, { text });
      setComments((current) => [...current, response.data]);
      setCommentText('');
      toast.success('Nota añadida al historial');
    } catch (error) {
      toast.error(error.response?.data?.message || 'No se pudo añadir la nota');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="task-modal task-details-modal" role="dialog" aria-modal="true" aria-labelledby="task-details-title">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">Historial de progreso</p>
            <h2 id="task-details-title">{task.title}</h2>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Cerrar detalle">
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="task-detail-summary">
          <span className={`priority-badge priority-${(task.priority || 'Media').toLowerCase()}`}>{task.priority || 'Media'}</span>
          <span className="detail-status">{task.status === 'Finalizado' ? 'Finalizada' : task.status}</span>
          <span>{task.assignedTo?.name || 'Sin asignar'}</span>
        </div>

        {task.description && <p className="detail-description">{task.description}</p>}

        <div className="comments-history">
          {loading && <p className="comments-empty">Cargando historial...</p>}
          {!loading && comments.length === 0 && <p className="comments-empty">Todavía no hay notas. Sé el primero en registrar un avance.</p>}
          {comments.map((comment) => (
            <article className="comment-item" key={comment._id}>
              <div className="comment-avatar">{comment.user?.name?.charAt(0).toUpperCase() || 'U'}</div>
              <div className="comment-body">
                <div className="comment-meta"><strong>{comment.user?.name || 'Usuario'}</strong><time>{formatCommentDate(comment.createdAt)}</time></div>
                <p>{comment.text}</p>
              </div>
            </article>
          ))}
        </div>

        <form className="comment-form" onSubmit={handleSubmit}>
          <textarea value={commentText} onChange={(event) => setCommentText(event.target.value)} rows="3" placeholder="Escribe una nota sobre el progreso..." aria-label="Nueva nota de progreso" />
          <button type="submit" className="comment-submit" disabled={sending || !commentText.trim()}>
            <Send aria-hidden="true" />
            <span>{sending ? 'Guardando...' : 'Añadir nota'}</span>
          </button>
        </form>
      </section>
    </div>
  );
};

export default TaskDetailsModal;
