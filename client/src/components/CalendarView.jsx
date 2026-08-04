import { ChevronLeft, ChevronRight, Plus, Video } from 'lucide-react';
import { useState } from 'react';

const WEEKDAYS = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];
const getDateKey = (date) => {
  if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}/)) return date.slice(0, 10);
  const value = new Date(date);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const CalendarView = ({ tasks, isAdmin, canCreateTasks, onCreateTask, onCreateMeeting, onOpenDetails }) => {
  const today = new Date();
  const [visibleMonth, setVisibleMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((firstDay + daysInMonth) / 7) * 7 }, (_, index) => index - firstDay + 1);
  const tasksByDay = tasks.reduce((groups, task) => {
    const dateKey = task.executionDateTime ? getDateKey(task.executionDateTime) : task.dueDate ? getDateKey(task.dueDate) : null;
    if (!dateKey) return groups;
    groups[dateKey] = [...(groups[dateKey] || []), task];
    return groups;
  }, {});
  const monthLabel = visibleMonth.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  const changeMonth = (offset) => setVisibleMonth(new Date(year, month + offset, 1));
  const goToToday = () => setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));

  return (
    <section className="calendar-panel">
      <div className="calendar-heading">
        <div>
          <p className="eyebrow">Fechas del equipo</p>
          <h2>Calendario de entregas</h2>
        </div>
        <div className="calendar-controls">
          <button type="button" onClick={goToToday} className="calendar-today">Hoy</button>
          <button type="button" onClick={() => changeMonth(-1)} className="calendar-nav" aria-label="Mes anterior"><ChevronLeft /></button>
          <strong>{monthLabel}</strong>
          <button type="button" onClick={() => changeMonth(1)} className="calendar-nav" aria-label="Mes siguiente"><ChevronRight /></button>
        </div>
      </div>

      <div className="calendar-weekdays">{WEEKDAYS.map((day) => <span key={day}>{day}</span>)}</div>
      <div className="calendar-grid">
        {cells.map((day, index) => {
          const isCurrentMonth = day > 0 && day <= daysInMonth;
          const dateKey = isCurrentMonth ? getDateKey(new Date(year, month, day)) : '';
          const dayTasks = tasksByDay[dateKey] || [];
          const isToday = dateKey === getDateKey(today);
          return (
            <div className={`calendar-day ${isCurrentMonth ? '' : 'calendar-day-muted'} ${isToday ? 'calendar-day-today' : ''}`} key={`${dateKey}-${index}`}>
              {isCurrentMonth && <span className="calendar-day-number">{day}</span>}
              <div className="calendar-day-tasks">
                {dayTasks.map((task) => (
                  <button type="button" className={`calendar-task calendar-task-${task.status === 'Finalizado' ? 'completed' : task.status === 'En Proceso' ? 'progress' : 'pending'}`} key={task._id} onClick={() => onOpenDetails(task)} title={task.title}>
                    {task.type === 'Reunion' && <Video aria-hidden="true" />}
                    <span>{task.title}</span>
                    {task.type === 'Reunion' && task.executionDateTime && (
                      <small>{new Date(task.executionDateTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</small>
                    )}
                  </button>
                ))}
              </div>
              {canCreateTasks && isCurrentMonth && (
                <div className="calendar-day-actions">
                  <button type="button" onClick={() => onCreateTask(dateKey)} title="Crear tarea"><Plus /></button>
                  <button type="button" onClick={() => onCreateMeeting(dateKey)} title="Pautar reunión"><Video /></button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CalendarView;
