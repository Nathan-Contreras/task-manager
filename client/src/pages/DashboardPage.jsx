import { useCallback, useEffect, useState } from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { setSearchTerm } from '../redux/slices/taskSlice';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import TaskDetailsModal from '../components/TaskDetailsModal';
import CalendarView from '../components/CalendarView';
import AppFooter from '../components/AppFooter';
import { Plus, Search, Clock, PlayCircle, CheckCircle2, BarChart3, CalendarDays, ChevronDown, LayoutDashboard, UserCircle, LogOut } from 'lucide-react';
import { logout } from '../redux/slices/authSlice';
import useTaskData from '../hooks/useTaskData';
import useTaskFilters from '../hooks/useTaskFilters';
import useTaskDragAndDrop from '../hooks/useTaskDragAndDrop';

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
const MOBILE_TARGET_IDS = {
  Pendiente: 'mobile-move-pending',
  'En Proceso': 'mobile-move-progress',
  Finalizado: 'mobile-move-done',
};

const DashboardPage = () => {
  const { dispatch, tasks, loading, searchTerm, analytics, analyticsLoading, user, members } = useTaskData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskToInspect, setTaskToInspect] = useState(null);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [viewMode, setViewMode] = useState('board');
  const [isViewMenuOpen, setIsViewMenuOpen] = useState(false);
  const [initialDueDate, setInitialDueDate] = useState('');
  const [initialType, setInitialType] = useState('Tarea');
  const [mobileColumn, setMobileColumn] = useState('Pendiente');
  const [mobileDragSource, setMobileDragSource] = useState(null);
  const [mobileDragTarget, setMobileDragTarget] = useState(null);

  useEffect(() => {
    if (!isCelebrating) return undefined;

    const celebrationTimer = setTimeout(() => setIsCelebrating(false), 1500);
    return () => clearTimeout(celebrationTimer);
  }, [isCelebrating]);

  const celebrateCompletion = useCallback(() => setIsCelebrating(true), []);
  const finishDrag = useCallback(() => {
    setMobileDragSource(null);
    setMobileDragTarget(null);
  }, []);
  const handleDragEnd = useTaskDragAndDrop(dispatch, celebrateCompletion, finishDrag);
  const handleDragStart = useCallback((result) => {
    setMobileDragSource(result.source.droppableId);
    setMobileDragTarget(null);
  }, []);
  const handleDragUpdate = useCallback((result) => {
    setMobileDragTarget(result.destination?.droppableId || null);
  }, []);

  const handleCreateTask = (dueDate = '', type = 'Tarea') => {
    setTaskToEdit(null);
    setInitialDueDate(dueDate);
    setInitialType(type);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTaskToEdit(null);
    setInitialDueDate('');
    setInitialType('Tarea');
  };

  const {
    filteredTasks,
    filterStatus,
    setFilterStatus,
    filterPriority,
    setFilterPriority,
    filterAssignee,
    setFilterAssignee,
  } = useTaskFilters(tasks, searchTerm, members);

  const selectView = (mode) => {
    setViewMode(mode);
    setIsViewMenuOpen(false);
  };

  const selectMobileView = (mode) => {
    if (mode === 'profile') {
      setViewMode('profile');
    } else {
      setViewMode(mode);
    }
  };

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

        <div className={`toolbar-row ${viewMode === 'profile' ? 'toolbar-row-hidden-mobile' : ''}`}>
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
          <div className="view-menu-wrap">
            <button type="button" onClick={() => setIsViewMenuOpen((open) => !open)} className="analytics-toggle" aria-expanded={isViewMenuOpen}>
              {viewMode === 'board' ? <LayoutDashboard aria-hidden="true" /> : viewMode === 'analytics' ? <BarChart3 aria-hidden="true" /> : <CalendarDays aria-hidden="true" />}
              <span>{viewMode === 'board' ? 'Tablero' : viewMode === 'analytics' ? 'Analítica' : 'Calendario'}</span>
              <ChevronDown className="view-menu-chevron" aria-hidden="true" />
            </button>
            {isViewMenuOpen && (
              <div className="view-menu" role="menu">
                <button type="button" onClick={() => selectView('board')} className={viewMode === 'board' ? 'view-menu-active' : ''} role="menuitem"><LayoutDashboard /> Tablero</button>
                <button type="button" onClick={() => selectView('analytics')} className={viewMode === 'analytics' ? 'view-menu-active' : ''} role="menuitem"><BarChart3 /> Analítica</button>
                <button type="button" onClick={() => selectView('calendar')} className={viewMode === 'calendar' ? 'view-menu-active' : ''} role="menuitem"><CalendarDays /> Calendario</button>
              </div>
            )}
          </div>
        </div>

        {viewMode === 'analytics' ? (
          <AnalyticsPanel analytics={analytics} loading={analyticsLoading} />
        ) : viewMode === 'calendar' ? (
          <CalendarView tasks={filteredTasks} isAdmin={user?.role === 'Admin'} onCreateTask={(date) => handleCreateTask(date, 'Tarea')} onCreateMeeting={(date) => handleCreateTask(date, 'Reunion')} onOpenDetails={setTaskToInspect} />
        ) : viewMode === 'profile' ? (
          <MobileProfilePanel user={user} onLogout={() => dispatch(logout())} />
        ) : <DragDropContext onDragStart={handleDragStart} onDragUpdate={handleDragUpdate} onDragEnd={handleDragEnd}>
          <div className="mobile-column-tabs" role="tablist" aria-label="Columnas de tareas">
            {COLUMNS.map((column) => (
              <button type="button" role="tab" aria-selected={mobileColumn === column.id} className={mobileColumn === column.id ? 'mobile-column-tab-active' : ''} key={column.id} onClick={() => setMobileColumn(column.id)}>
                {column.title}
              </button>
            ))}
          </div>
          <div className="kanban-grid">
            {COLUMNS.map((column) => {
              const ColumnIcon = column.icon;
              const columnTasks = filteredTasks.filter((t) => t.status === column.id);

              return (
                <div
                  key={column.id}
                  className={`kanban-column kanban-${column.id.toLowerCase().replace(' ', '-')} ${mobileColumn === column.id ? 'mobile-column-active' : ''}`}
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
                          <TaskCard key={task._id} task={task} index={index} onEdit={handleEditTask} onOpenDetails={setTaskToInspect} />
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
          <MobileMoveTray
            sourceStatus={mobileDragSource}
            activeTarget={mobileDragTarget}
            isActive={Boolean(mobileDragSource)}
          />
        </DragDropContext>}
      </main>

      <TaskModal
        key={`${isModalOpen}-${taskToEdit?._id || 'new'}-${initialDueDate}-${initialType}`}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        taskToEdit={taskToEdit}
        initialDueDate={initialDueDate}
        initialType={initialType}
      />
      {taskToInspect && <TaskDetailsModal task={taskToInspect} onClose={() => setTaskToInspect(null)} />}
      <AppFooter />
      <nav className="mobile-tab-bar" aria-label="Navegación móvil">
        <button type="button" className={viewMode === 'board' ? 'mobile-tab-active' : ''} onClick={() => selectMobileView('board')}><LayoutDashboard /><span>Tablero</span></button>
        <button type="button" className={viewMode === 'calendar' ? 'mobile-tab-active' : ''} onClick={() => selectMobileView('calendar')}><CalendarDays /><span>Calendario</span></button>
        <button type="button" className={viewMode === 'analytics' ? 'mobile-tab-active' : ''} onClick={() => selectMobileView('analytics')}><BarChart3 /><span>Analítica</span></button>
        <button type="button" className={viewMode === 'profile' ? 'mobile-tab-active' : ''} onClick={() => selectMobileView('profile')}><UserCircle /><span>Perfil</span></button>
      </nav>
    </div>
  );
};

const MobileProfilePanel = ({ user, onLogout }) => (
  <section className="profile-panel">
    <div className="profile-avatar">{user?.name?.charAt(0).toUpperCase() || 'U'}</div>
    <p className="eyebrow">Tu sesión</p>
    <h2>{user?.name || 'Usuario'}</h2>
    <p>{user?.role || 'Usuario'} · Task Manager VR</p>
    <button type="button" onClick={onLogout} className="profile-logout"><LogOut /> Cerrar sesión</button>
  </section>
);

const MobileMoveTray = ({ sourceStatus, activeTarget, isActive }) => {
  return (
    <div className={`mobile-move-tray ${isActive ? 'mobile-move-tray-active' : ''}`} aria-label="Destinos para mover la tarea">
      <div className="mobile-move-options">
        {COLUMNS.map((column) => {
          const ColumnIcon = column.icon;
          const droppableId = MOBILE_TARGET_IDS[column.id];
          return (
            <Droppable droppableId={droppableId} key={droppableId}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`mobile-move-bubble mobile-move-${column.id.toLowerCase().replace(' ', '-')} ${sourceStatus === column.id ? 'mobile-move-bubble-current' : ''} ${activeTarget === droppableId ? 'mobile-move-bubble-active' : ''}`}
                >
                  <ColumnIcon aria-hidden="true" />
                  <span>{column.title}</span>
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          );
        })}
      </div>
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