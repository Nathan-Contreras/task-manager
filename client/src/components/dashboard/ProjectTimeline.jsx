import { useEffect, useState } from 'react';
import API from '../../api/axios';
import './ProjectTimeline.css';

const dateLabel = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeZone: 'UTC' });
const compareMilestones = (a, b) => a.dueDate.localeCompare(b.dueDate) || a._id.localeCompare(b._id);

export default function ProjectTimeline() {
  const [projects, setProjects] = useState([]);
  const [activeId, setActiveId] = useState('');
  const [newProject, setNewProject] = useState({ name: '', goal: '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const active = projects.find((project) => project._id === activeId) || projects[0];

  useEffect(() => {
    const controller = new AbortController();
    API.get('/projects', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setProjects(data); })
      .catch(() => { if (!controller.signal.aborted) setError('No se pudieron cargar los proyectos.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  async function save(request, onSuccess) {
    setBusy(true);
    setError('');
    try {
      const { data } = await request();
      setProjects((previous) => previous.some((project) => project._id === data._id)
        ? previous.map((project) => project._id === data._id ? data : project)
        : [data, ...previous]);
      onSuccess?.(data);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo guardar el cambio. Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  function createProject(event) {
    event.preventDefault();
    void save(() => API.post('/projects', newProject), (project) => {
      setActiveId(project._id);
      setNewProject({ name: '', goal: '' });
    });
  }

  if (loading) return <p role="status">Cargando proyectos…</p>;
  if (error && !projects.length && error === 'No se pudieron cargar los proyectos.') {
    return <div><p role="alert">{error}</p><button type="button" onClick={() => {
      setError('');
      setLoading(true);
      setAttempt((value) => value + 1);
    }}>Reintentar</button></div>;
  }

  return (
    <section className="project-timeline" aria-labelledby="projects-heading" aria-busy={busy}>
      <h2 id="projects-heading">Línea de tiempo de proyectos</h2>
      {error && <p role="alert">{error}</p>}
      <form className="project-form" onSubmit={createProject}>
        <label>Nombre del proyecto<input required maxLength={120} value={newProject.name}
          onChange={(event) => setNewProject({ ...newProject, name: event.target.value })} /></label>
        <label>Meta (opcional)<input maxLength={500} value={newProject.goal}
          onChange={(event) => setNewProject({ ...newProject, goal: event.target.value })} /></label>
        <button type="submit" disabled={busy}>Crear proyecto</button>
      </form>
      {active ? (
        <>
          <label className="project-picker">Proyecto
            <select value={active._id} disabled={busy} onChange={(event) => setActiveId(event.target.value)}>
              {projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}
            </select>
          </label>
          <Milestones key={active._id} project={active} save={save} busy={busy} />
        </>
      ) : <p>Aún no tienes proyectos. Crea uno para agregar sus hitos.</p>}
    </section>
  );
}

function Milestones({ project, save, busy }) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const milestones = [...project.milestones].sort(compareMilestones);
  const completed = milestones.filter((milestone) => milestone.completedAt).length;
  const endpoint = '/projects/' + project._id + '/milestones';

  function add(event) {
    event.preventDefault();
    void save(() => API.post(endpoint, { title, dueDate }), () => {
      setTitle('');
      setDueDate('');
    });
  }

  return (
    <section aria-labelledby="milestones-heading">
      <h3 id="milestones-heading">{project.name}</h3>
      {project.goal && <p>{project.goal}</p>}
      <p role="status">{completed} de {milestones.length} hitos completados</p>
      <form className="project-form" onSubmit={add}>
        <label>Nombre del hito<input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <label>Fecha del hito<input type="date" required min="0001-01-01" max="9999-12-31" value={dueDate}
          onChange={(event) => setDueDate(event.target.value)} /></label>
        <button type="submit" disabled={busy}>Agregar hito</button>
      </form>
      {milestones.length ? (
        <ol className="project-milestones">
          {milestones.map((milestone) => {
            const path = endpoint + '/' + milestone._id;
            return (
              <li key={milestone._id}>
                <time dateTime={milestone.dueDate}>{dateLabel.format(new Date(milestone.dueDate + 'T00:00:00Z'))}</time>
                <label className="milestone-check">
                  <input type="checkbox" checked={Boolean(milestone.completedAt)} disabled={busy}
                    onChange={(event) => {
                      const completed = event.target.checked;
                      void save(() => API.patch(path, { completed }));
                    }} />
                  <span>{milestone.title}</span>
                </label>
                <button type="button" disabled={busy} aria-label={'Quitar hito: ' + milestone.title}
                  onClick={() => {
                    if (window.confirm('¿Quitar el hito «' + milestone.title + '»?')) void save(() => API.delete(path));
                  }}>Quitar</button>
              </li>
            );
          })}
        </ol>
      ) : <p>Agrega el primer hito para verlo en la línea de tiempo.</p>}
    </section>
  );
}
