import { useState } from 'react';
import { useCalendario } from '../hooks/useCalendario';
import { Icons } from '../icons';

type VistaCalendario = 'mes' | 'semana' | 'dia';

export function Calendario() {
  const {
    examenes, tareas, eliminarExamen, eliminarTarea, toggleTarea,
    agregarExamen, agregarTarea
  } = useCalendario();

  const [vista, setVista] = useState<VistaCalendario>('mes');
  const [fechaActual, setFechaActual] = useState(new Date());
  const [mostrarModalExamen, setMostrarModalExamen] = useState(false);
  const [mostrarModalTarea, setMostrarModalTarea] = useState(false);
  const [nuevoExamen, setNuevoExamen] = useState({ titulo: '', fecha: '', asignatura: '', tema: '' });
  const [nuevaTarea, setNuevaTarea] = useState({ titulo: '', fecha: '', prioridad: 'media' as 'alta' | 'media' | 'baja' });

  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const dayNamesFull = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const formatDate = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const getEventsForDate = (dateStr: string) => {
    return {
      examenes: examenes.filter(e => e.fecha.startsWith(dateStr)),
      tareas: tareas.filter(t => t.fecha.startsWith(dateStr)),
    };
  };

  // Monthly view
  const renderMonthView = () => {
    const firstDay = new Date(fechaActual.getFullYear(), fechaActual.getMonth(), 1).getDay();
    const daysInMonth = new Date(fechaActual.getFullYear(), fechaActual.getMonth() + 1, 0).getDate();
    const today = formatDate(new Date());

    return (
      <div className="calendar-grid glass-card">
        {dayNames.map(d => <div key={d} className="calendar-day-name">{d}</div>)}
        {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} className="calendar-day empty" />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${fechaActual.getFullYear()}-${String(fechaActual.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const events = getEventsForDate(dateStr);
          const isToday = dateStr === today;
          return (
            <div
              key={day}
              className={`calendar-day ${isToday ? 'today' : ''} ${events.examenes.length || events.tareas.length ? 'has-events' : ''}`}
              onClick={() => { setFechaActual(new Date(fechaActual.getFullYear(), fechaActual.getMonth(), day)); setVista('dia'); }}
            >
              <span className="day-number">{day}</span>
              <div className="day-events">
                {events.examenes.slice(0, 2).map(e => (
                  <span key={e.id} className="event-dot exam" title={e.tema || 'Examen'} />
                ))}
                {events.tareas.slice(0, 2).map(t => (
                  <span key={t.id} className={`event-dot task task-${t.prioridad}`} title={t.titulo} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Weekly view
  const renderWeekView = () => {
    const startOfWeek = getStartOfWeek(fechaActual);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    const today = formatDate(new Date());

    const hours = Array.from({ length: 16 }, (_, i) => i + 7); // 7:00 - 22:00

    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);
      return d;
    });

    return (
      <div className="week-view glass-card">
        <div className="week-header">
          <div className="week-time-col" />
          {weekDays.map((day, i) => {
            const dateStr = formatDate(day);
            const isToday = dateStr === today;
            return (
              <div key={i} className={`week-day-col ${isToday ? 'today' : ''}`}>
                <span className="week-day-name">{dayNames[day.getDay()]}</span>
                <span className="week-day-num">{day.getDate()}</span>
              </div>
            );
          })}
        </div>
        <div className="week-body">
          {hours.map(hour => (
            <div key={hour} className="week-row">
              <div className="week-time-label">{String(hour).padStart(2, '0')}:00</div>
              {weekDays.map((day, i) => {
                const dateStr = formatDate(day);
                const events = getEventsForDate(dateStr);
                const hourExams = events.examenes.filter(e => {
                  const examHour = parseInt(e.fecha.split(' ')[1]?.split(':')[0] || '0');
                  return examHour === hour;
                });
                const hourTasks = events.tareas.filter(t => {
                  const taskHour = parseInt(t.fecha.split(' ')[1]?.split(':')[0] || '0');
                  return taskHour === hour;
                });
                return (
                  <div key={i} className="week-cell">
                    {hourExams.map(e => (
                      <div key={e.id} className="week-event exam" title={e.tema || 'Examen'}>
                        {e.tema || 'Examen'}
                      </div>
                    ))}
                    {hourTasks.map(t => (
                      <div key={t.id} className={`week-event task task-${t.prioridad}`} title={t.titulo}>
                        {t.titulo}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Day view with time blocks
  const renderDayView = () => {
    const dateStr = formatDate(fechaActual);
    const events = getEventsForDate(dateStr);
    const hours = Array.from({ length: 16 }, (_, i) => i + 7); // 7:00 - 22:00

    const getEventsForHour = (hour: number) => {
      const hourStr = `${String(hour).padStart(2, '0')}`;
      return {
        examenes: events.examenes.filter(e => e.fecha.includes(` ${hourStr}:`)),
        tareas: events.tareas.filter(t => t.fecha.includes(` ${hourStr}:`)),
      };
    };

    const allDayExams = events.examenes.filter(e => !e.fecha.includes(' '));
    const allDayTasks = events.tareas.filter(t => !t.fecha.includes(' '));

    return (
      <div className="day-view glass-card">
        <div className="day-header">
          <h3>{dayNamesFull[fechaActual.getDay()]}, {fechaActual.getDate()} de {monthNames[fechaActual.getMonth()]}</h3>
        </div>

        {allDayExams.length > 0 && (
          <div className="day-all-events">
            <h4>Exámenes del día</h4>
            {allDayExams.map(e => (
              <div key={e.id} className="day-event exam">
                {Icons.target}
                <span>{e.tema || 'Examen'}</span>
                <button onClick={() => eliminarExamen(e.id)}>{Icons.x}</button>
              </div>
            ))}
          </div>
        )}

        {allDayTasks.length > 0 && (
          <div className="day-all-events">
            <h4>Tareas del día</h4>
            {allDayTasks.map(t => (
              <div key={t.id} className={`day-event task task-${t.prioridad} ${t.completada ? 'completed' : ''}`}>
                <button onClick={() => toggleTarea(t.id)} className="task-check">
                  {t.completada ? Icons.check : Icons.clipboard}
                </button>
                <span className={t.completada ? 'task-done' : ''}>{t.titulo}</span>
                <button onClick={() => eliminarTarea(t.id)}>{Icons.x}</button>
              </div>
            ))}
          </div>
        )}

        <div className="day-timeline">
          {hours.map(hour => {
            const hourEvents = getEventsForHour(hour);
            return (
              <div key={hour} className="day-time-block">
                <div className="day-time-label">{String(hour).padStart(2, '0')}:00</div>
                <div className="day-time-content">
                  {hourEvents.examenes.map(e => (
                    <div key={e.id} className="time-event exam">
                      {Icons.target}
                      <span>{e.tema || 'Examen'}</span>
                      <button onClick={() => eliminarExamen(e.id)}>{Icons.x}</button>
                    </div>
                  ))}
                  {hourEvents.tareas.map(t => (
                    <div key={t.id} className={`time-event task task-${t.prioridad} ${t.completada ? 'completed' : ''}`}>
                      <button onClick={() => toggleTarea(t.id)} className="task-check">
                        {t.completada ? Icons.check : Icons.clipboard}
                      </button>
                      <span className={t.completada ? 'task-done' : ''}>{t.titulo}</span>
                      <button onClick={() => eliminarTarea(t.id)}>{Icons.x}</button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const navigatePrev = () => {
    if (vista === 'mes') {
      setFechaActual(new Date(fechaActual.getFullYear(), fechaActual.getMonth() - 1, 1));
    } else if (vista === 'semana') {
      const d = new Date(fechaActual);
      d.setDate(d.getDate() - 7);
      setFechaActual(d);
    } else {
      const d = new Date(fechaActual);
      d.setDate(d.getDate() - 1);
      setFechaActual(d);
    }
  };

  const navigateNext = () => {
    if (vista === 'mes') {
      setFechaActual(new Date(fechaActual.getFullYear(), fechaActual.getMonth() + 1, 1));
    } else if (vista === 'semana') {
      const d = new Date(fechaActual);
      d.setDate(d.getDate() + 7);
      setFechaActual(d);
    } else {
      const d = new Date(fechaActual);
      d.setDate(d.getDate() + 1);
      setFechaActual(d);
    }
  };

  const handleAddExamen = () => {
    if (nuevoExamen.titulo && nuevoExamen.fecha) {
      agregarExamen(nuevoExamen.asignatura, nuevoExamen.fecha, nuevoExamen.tema);
      setNuevoExamen({ titulo: '', fecha: '', asignatura: '', tema: '' });
      setMostrarModalExamen(false);
    }
  };

  const handleAddTarea = () => {
    if (nuevaTarea.titulo && nuevaTarea.fecha) {
      agregarTarea(nuevaTarea.titulo, nuevaTarea.fecha, nuevaTarea.prioridad);
      setNuevaTarea({ titulo: '', fecha: '', prioridad: 'media' });
      setMostrarModalTarea(false);
    }
  };

  const headerLabel = vista === 'mes'
    ? `${monthNames[fechaActual.getMonth()]} ${fechaActual.getFullYear()}`
    : vista === 'semana'
    ? (() => {
        const start = getStartOfWeek(fechaActual);
        const end = new Date(start);
        end.setDate(end.getDate() + 6);
        return `${start.getDate()} ${monthNames[start.getMonth()].slice(0, 3)} - ${end.getDate()} ${monthNames[end.getMonth()].slice(0, 3)} ${end.getFullYear()}`;
      })()
    : `${fechaActual.getDate()} de ${monthNames[fechaActual.getMonth()]}`;

  return (
    <div className="calendario-page">
      <header className="page-header">
        <h1>Calendario</h1>
        <div className="calendar-actions">
          <button className="add-event-btn" onClick={() => setMostrarModalExamen(true)}>
            {Icons.target} Examen
          </button>
          <button className="add-event-btn" onClick={() => setMostrarModalTarea(true)}>
            {Icons.check} Tarea
          </button>
        </div>
      </header>

      <div className="calendar-toolbar">
        <div className="calendar-nav">
          <button onClick={navigatePrev}>{Icons.chevronLeft}</button>
          <h2>{headerLabel}</h2>
          <button onClick={navigateNext}>{Icons.chevronRight}</button>
          <button className="today-btn" onClick={() => setFechaActual(new Date())}>Hoy</button>
        </div>
        <div className="view-switcher">
          <button className={`view-btn ${vista === 'mes' ? 'active' : ''}`} onClick={() => setVista('mes')}>Mes</button>
          <button className={`view-btn ${vista === 'semana' ? 'active' : ''}`} onClick={() => setVista('semana')}>Semana</button>
          <button className={`view-btn ${vista === 'dia' ? 'active' : ''}`} onClick={() => setVista('dia')}>Día</button>
        </div>
      </div>

      {vista === 'mes' && renderMonthView()}
      {vista === 'semana' && renderWeekView()}
      {vista === 'dia' && renderDayView()}

      {/* Modal Examen */}
      {mostrarModalExamen && (
        <div className="modal-overlay" onClick={() => setMostrarModalExamen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Nuevo Examen</h3>
            <div className="modal-form">
              <input type="text" placeholder="Título" value={nuevoExamen.titulo} onChange={e => setNuevoExamen({ ...nuevoExamen, titulo: e.target.value })} />
              <input type="text" placeholder="Asignatura" value={nuevoExamen.asignatura} onChange={e => setNuevoExamen({ ...nuevoExamen, asignatura: e.target.value })} />
              <input type="text" placeholder="Tema (opcional)" value={nuevoExamen.tema} onChange={e => setNuevoExamen({ ...nuevoExamen, tema: e.target.value })} />
              <input type="datetime-local" value={nuevoExamen.fecha} onChange={e => setNuevoExamen({ ...nuevoExamen, fecha: e.target.value })} />
            </div>
            <div className="modal-actions">
              <button onClick={() => setMostrarModalExamen(false)}>Cancelar</button>
              <button className="primary" onClick={handleAddExamen}>Añadir</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tarea */}
      {mostrarModalTarea && (
        <div className="modal-overlay" onClick={() => setMostrarModalTarea(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Nueva Tarea</h3>
            <div className="modal-form">
              <input type="text" placeholder="Título" value={nuevaTarea.titulo} onChange={e => setNuevaTarea({ ...nuevaTarea, titulo: e.target.value })} />
              <input type="datetime-local" value={nuevaTarea.fecha} onChange={e => setNuevaTarea({ ...nuevaTarea, fecha: e.target.value })} />
              <select value={nuevaTarea.prioridad} onChange={e => setNuevaTarea({ ...nuevaTarea, prioridad: e.target.value as 'alta' | 'media' | 'baja' })}>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
            <div className="modal-actions">
              <button onClick={() => setMostrarModalTarea(false)}>Cancelar</button>
              <button className="primary" onClick={handleAddTarea}>Añadir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
