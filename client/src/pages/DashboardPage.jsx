import { useCallback, useEffect, useState } from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { setSearchTerm, updateTask } from '../redux/slices/taskSlice';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import TaskDetailsModal from '../components/TaskDetailsModal';
import CalendarView from '../components/CalendarView';
import AppFooter from '../components/AppFooter';
import { Plus, Search, Clock, PlayCircle, CheckCircle2, BarChart3, CalendarDays, ChevronDown, LayoutDashboard, ListChecks, UserCircle } from 'lucide-react';
import useTaskData from '../hooks/useTaskData';
import useTaskFilters from '../hooks/useTaskFilters';
import useTaskDragAndDrop from '../hooks/useTaskDragAndDrop';
import { logout } from '../redux/slices/authSlice';
import MobileProfilePanel from '../components/dashboard/MobileProfilePanel';
import MobileMoveSheet from '../components/dashboard/MobileMoveSheet';
import AnalyticsPanel from '../components/dashboard/AnalyticsPanel';
import ProjectTimeline from '../components/dashboard/ProjectTimeline';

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
  const [taskToMove, setTaskToMove] = useState(null);

  useEffect(() => {
    if (!isCelebrating) return undefined;

    const celebrationTimer = setTimeout(() => setIsCelebrating(false), 1500);
    return () => clearTimeout(celebrationTimer);
  }, [isCelebrating]);

  const celebrateCompletion = useCallback(() => setIsCelebrating(true), []);
  const handleDragEnd = useTaskDragAndDrop(dispatch, celebrateCompletion, () => {});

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

  const handleMoveTask = (task) => setTaskToMove(task);
  const handleMoveToStatus = (status) => {
    if (!taskToMove) return;
    if (status !== taskToMove.status) {
      dispatch(updateTask({ id: taskToMove._id, taskData: { status } }));
      if (status === 'Finalizado') celebrateCompletion();
    }
    setTaskToMove(null);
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

  const canCreateTasks = user?.role !== 'dev' && user?.role !== 'personal';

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
            <h1>{viewMode === 'projects' ? 'Proyectos' : 'Tablero de tareas'}</h1>
          </div>
          <p className="dashboard-hint">
            {viewMode === 'projects' ? 'Organiza tus metas y fechas en una sola vista.' : 'Arrastra las notas entre columnas para cambiar su estado dinámicamente.'}
          </p>
        </div>

        <div className={`toolbar-row ${viewMode === 'profile' ? 'toolbar-row-hidden-mobile' : ''}`}>
          {viewMode !== 'projects' && <div className="dashboard-toolbar">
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
                {members.map((member) => {
                  const memberId = typeof member === 'string' ? member : member._id || member.id;
                  const memberName = typeof member === 'string' ? member : member.name || 'Sin asignar';
                  return <option key={memberId} value={memberId}>{memberName}</option>;
                })}
              </select>
            )}
          </div>
          <span className="toolbar-divider" aria-hidden="true" />
          {canCreateTasks && (
            <button
              onClick={handleCreateTask}
              className="new-task-button"
            >
              <Plus aria-hidden="true" />
              <span>Nueva tarea</span>
            </button>
          )}
          </div>}
          <div className="view-menu-wrap">
            <button type="button" onClick={() => setIsViewMenuOpen((open) => !open)} className="analytics-toggle" aria-expanded={isViewMenuOpen}>
              {viewMode === 'board' ? <LayoutDashboard aria-hidden="true" /> : viewMode === 'analytics' ? <BarChart3 aria-hidden="true" /> : viewMode === 'projects' ? <ListChecks aria-hidden="true" /> : <CalendarDays aria-hidden="true" />}
              <span>{viewMode === 'board' ? 'Tablero' : viewMode === 'analytics' ? 'Analítica' : viewMode === 'projects' ? 'Proyectos' : 'Calendario'}</span>
              <ChevronDown className="view-menu-chevron" aria-hidden="true" />
            </button>
            {isViewMenuOpen && (
              <div className="view-menu" role="menu">
                <button type="button" onClick={() => selectView('board')} className={viewMode === 'board' ? 'view-menu-active' : ''} role="menuitem"><LayoutDashboard /> Tablero</button>
                <button type="button" onClick={() => selectView('analytics')} className={viewMode === 'analytics' ? 'view-menu-active' : ''} role="menuitem"><BarChart3 /> Analítica</button>
                <button type="button" onClick={() => selectView('calendar')} className={viewMode === 'calendar' ? 'view-menu-active' : ''} role="menuitem"><CalendarDays /> Calendario</button>
                <button type="button" onClick={() => selectView('projects')} className={viewMode === 'projects' ? 'view-menu-active' : ''} role="menuitem"><ListChecks /> Proyectos</button>
              </div>
            )}
          </div>
        </div>

        {viewMode === 'projects' ? (
          <ProjectTimeline />
        ) : viewMode === 'analytics' ? (
          <AnalyticsPanel analytics={analytics} loading={analyticsLoading} />
        ) : viewMode === 'calendar' ? (
          <CalendarView tasks={filteredTasks} isAdmin={user?.role === 'Admin'} canCreateTasks={canCreateTasks} onCreateTask={(date) => handleCreateTask(date, 'Tarea')} onCreateMeeting={(date) => handleCreateTask(date, 'Reunion')} onOpenDetails={setTaskToInspect} />
        ) : viewMode === 'profile' ? (
          <MobileProfilePanel user={user} onLogout={() => dispatch(logout())} />
        ) : <DragDropContext onDragEnd={handleDragEnd}>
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
                          <TaskCard key={task._id} task={task} index={index} onEdit={handleEditTask} onOpenDetails={setTaskToInspect} onMoveTask={handleMoveTask} />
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
        key={`${isModalOpen}-${taskToEdit?._id || 'new'}-${initialDueDate}-${initialType}`}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        taskToEdit={taskToEdit}
        initialDueDate={initialDueDate}
        initialType={initialType}
      />
      {taskToInspect && <TaskDetailsModal task={taskToInspect} onClose={() => setTaskToInspect(null)} />}
      {taskToMove && <MobileMoveSheet task={taskToMove} onMove={handleMoveToStatus} onClose={() => setTaskToMove(null)} columns={COLUMNS} />}
      <AppFooter />
      <nav className="mobile-tab-bar" aria-label="Navegación móvil">
        <button type="button" className={viewMode === 'board' ? 'mobile-tab-active' : ''} onClick={() => selectMobileView('board')}><LayoutDashboard /><span>Tablero</span></button>
        <button type="button" className={viewMode === 'calendar' ? 'mobile-tab-active' : ''} onClick={() => selectMobileView('calendar')}><CalendarDays /><span>Calendario</span></button>
        <button type="button" className={viewMode === 'analytics' ? 'mobile-tab-active' : ''} onClick={() => selectMobileView('analytics')}><BarChart3 /><span>Analítica</span></button>
        <button type="button" className={viewMode === 'projects' ? 'mobile-tab-active' : ''} onClick={() => selectMobileView('projects')}><ListChecks /><span>Proyectos</span></button>
        <button type="button" className={viewMode === 'profile' ? 'mobile-tab-active' : ''} onClick={() => selectMobileView('profile')}><UserCircle /><span>Perfil</span></button>
      </nav>
    </div>
  );
};

export default DashboardPage;