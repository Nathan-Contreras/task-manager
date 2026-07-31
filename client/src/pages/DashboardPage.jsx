import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { fetchTasks, updateTask, setSearchTerm, fetchAnalytics } from '../redux/slices/taskSlice';
import { fetchTeamMembers } from '../redux/slices/authSlice';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import AppFooter from '../components/AppFooter';
import { Plus, Search, Clock, PlayCircle, CheckCircle2, BarChart3 } from 'lucide-react';

const COLUMNS = [
  {
    id: 'Pendiente',
    title: 'Pendiente',
    icon: Clock,
    bgColor: 'bg-[#FFF8EF]/80',
    borderColor: 'border-amber-200/80',
    badgeColor: 'bg-amber-100 text-amber-800',
    accentDot: 'bg-amber-400',
  },
  {
    id: 'En Proceso',
    title: 'En Proceso',
    icon: PlayCircle,
    bgColor: 'bg-[#F2F5FF]/80',
    borderColor: 'border-indigo-200/80',
    badgeColor: 'bg-indigo-100 text-indigo-800',
    accentDot: 'bg-indigo-500',
  },
  {
    id: 'Finalizado',
    title: 'Finalizada',
    icon: CheckCircle2,
    bgColor: 'bg-[#F0FDF4]/80',
    borderColor: 'border-emerald-200/80',
    badgeColor: 'bg-emerald-100 text-emerald-800',
    accentDot: 'bg-emerald-500',
  },
];

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, index) => index);

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { items: tasks, loading, searchTerm, analytics, analyticsLoading } = useSelector((state) => state.tasks);
  const { user, members } = useSelector((state) => state.auth);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [filterPriority, setFilterPriority] = useState('Todas');
  const [filterAssignee, setFilterAssignee] = useState('Todos');
  const [viewMode, setViewMode] = useState('board');

  useEffect(() => {
    if (!isCelebrating) return undefined;

    const celebrationTimer = setTimeout(() => setIsCelebrating(false), 1500);
    return () => clearTimeout(celebrationTimer);
  }, [isCelebrating]);

  useEffect(() => {
    dispatch(fetchTasks());
    dispatch(fetchAnalytics());
    if (user?.role === 'Admin') dispatch(fetchTeamMembers());
  }, [dispatch, user?.role]);

  // Manejar el cambio de estado mediante arrastrar y soltar (Drag and Drop)
  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    if (destination.droppableId !== source.droppableId) {
      dispatch(updateTask({ id: draggableId, taskData: { status: destination.droppableId } }));
      if (destination.droppableId === 'Finalizado') {
        setIsCelebrating(true);
      }
    }
  };

  const handleCreateTask = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTaskToEdit(null);
  };

  const normalizedSearch = searchTerm.toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title?.toLowerCase().includes(normalizedSearch) ||
      task.description?.toLowerCase().includes(normalizedSearch);
    const matchesStatus = filterStatus === 'Todos' || task.status === filterStatus;
    const matchesPriority = filterPriority === 'Todas' || (task.priority || 'Media') === filterPriority;
    const matchesAssignee = filterAssignee === 'Todos' || task.assignedTo?._id === filterAssignee;
    return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
  });

  const toggleViewMode = () => setViewMode((currentMode) => currentMode === 'board' ? 'analytics' : 'board');

  return (
    <div className="dashboard-shell">
      <Navbar />

      {isCelebrating && (
        <div className="celebration-layer" aria-hidden="true">
          {CONFETTI_PIECES.map((piece) => (
            <span key={piece} className={`confetti-piece confetti-piece-${piece % 6}`} />
          ))}
        </div>
      )}

      <main className="dashboard-main">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">Espacio de trabajo</p>
            <h1>Tablero de tareas</h1>
          </div>
          <p className="dashboard-hint">
            Arrastra las notas entre columnas para cambiar su estado dinámicamente.
          </p>
        </div>

        <div className="toolbar-row">
          <div className="dashboard-toolbar">
            <div className="search-wrap">
              <Search className="search-icon" aria-hidden="true" />
              <input
                type="text"
                placeholder="Buscar tareas..."
                value={searchTerm}
                onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                className="search-input"
                aria-label="Buscar tareas"
              />
            </div>

          <div className="filter-controls">
            <select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)} aria-label="Filtrar por estado">
              <option value="Todos">Estados</option>
              {COLUMNS.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
            </select>
            <select value={filterPriority} onChange={(event) => setFilterPriority(event.target.value)} aria-label="Filtrar por prioridad">
              <option value="Todas">Prioridad</option>
              <option value="Alta">Alta</option>
              <option value="Media">Media</option>
              <option value="Baja">Baja</option>
            </select>
            {user?.role === 'Admin' && (
              <select value={filterAssignee} onChange={(event) => setFilterAssignee(event.target.value)} aria-label="Filtrar por responsable">
                <option value="Todos">Responsable</option>
                {members.map((member) => <option key={member._id} value={member._id}>{member.name}</option>)}
              </select>
            )}
          </div>
          <span className="toolbar-divider" aria-hidden="true" />
          <button
            onClick={handleCreateTask}
            className="new-task-button"
          >
            <Plus aria-hidden="true" />
            <span>Nueva tarea</span>
          </button>
          </div>
          <button type="button" onClick={toggleViewMode} className="analytics-toggle">
            <BarChart3 aria-hidden="true" />
            <span>{viewMode === 'board' ? 'Analítica' : 'Tablero'}</span>
          </button>
        </div>

        {viewMode === 'analytics' ? (
          <AnalyticsPanel analytics={analytics} loading={analyticsLoading} />
        ) : <DragDropContext onDragEnd={handleDragEnd}>
          <div className="kanban-grid">
            {COLUMNS.map((column) => {
              const ColumnIcon = column.icon;
              const columnTasks = filteredTasks.filter((t) => t.status === column.id);

              return (
                <div
                  key={column.id}
                  className={`kanban-column kanban-${column.id.toLowerCase().replace(' ', '-')}`}
                >
                  <div className="column-heading">
                    <div className="column-title">
                      <ColumnIcon aria-hidden="true" />
                      <h3>
                        {column.title}
                      </h3>
                    </div>
                    <span className="column-count">
                      {columnTasks.length}
                    </span>
                  </div>

                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`drop-zone ${snapshot.isDraggingOver ? 'drop-zone-active' : ''}`}
                      >
                        {columnTasks.length === 0 && !loading && (
                          <div className="empty-column">
                            Arrastra una nota aquí
                          </div>
                        )}

                        {columnTasks.map((task, index) => (
                          <TaskCard key={task._id} task={task} index={index} onEdit={handleEditTask} />
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>}
      </main>

      <TaskModal
        key={`${isModalOpen}-${taskToEdit?._id || 'new'}`}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        taskToEdit={taskToEdit}
      />
      <AppFooter />
    </div>
  );
};

const AnalyticsPanel = ({ analytics, loading }) => {
  if (loading || !analytics) return <section className="analytics-panel analytics-loading">Calculando actividad...</section>;

  const cards = [
    { label: 'Pendientes', value: analytics.counts.pending, detail: analytics.averageAgeLabels.pending, tone: 'pending' },
    { label: 'En proceso', value: analytics.counts.inProgress, detail: analytics.averageAgeLabels.inProgress, tone: 'progress' },
    { label: 'Completadas', value: analytics.counts.completed, detail: analytics.averageAgeLabels.completed, tone: 'completed' },
  ];
  const maxCount = Math.max(...cards.map((card) => card.value), 1);

  return (
    <section className="analytics-panel">
      <div className="analytics-heading">
        <div><p className="eyebrow">Lectura del equipo</p><h2>Ritmo de trabajo</h2></div>
        <p>Una vista rápida de la carga actual y el tiempo medio de elaboración.</p>
      </div>
      <div className="analytics-cards">
        {cards.map((card) => <div className={`analytics-card analytics-${card.tone}`} key={card.label}><span>{card.label}</span><strong>{card.value}</strong><small>{card.value === 1 ? 'tarea' : 'tareas'} · promedio {card.detail}</small></div>)}
      </div>
      <div className="analytics-chart" aria-label="Distribución de tareas por estado">
        <div className="analytics-chart-title">Distribución por estado</div>
        {cards.map((card) => (
          <div className="chart-row" key={card.label}>
            <span>{card.label}</span>
            <div className="chart-track"><i className={`chart-bar chart-bar-${card.tone}`} style={{ width: `${(card.value / maxCount) * 100}%` }} /></div>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>
      <div className="analytics-timing">
        <div><span>Tiempo medio hasta iniciar</span><strong>{analytics.averageTimeToStartLabel}</strong><small>desde la creación</small></div>
        <div><span>Tiempo medio de finalización</span><strong>{analytics.averageCompletionTimeLabel}</strong><small>desde el inicio</small></div>
        <div><span>Tiempo total medio</span><strong>{analytics.averageTotalTimeLabel}</strong><small>creación a cierre</small></div>
      </div>
    </section>
  );
};

export default DashboardPage;