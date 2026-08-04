const AnalyticsPanel = ({ analytics, loading }) => {
  if (loading || !analytics) {
    return <section className="analytics-panel analytics-loading">Calculando actividad...</section>;
  }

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
        {cards.map((card) => (
          <div className={`analytics-card analytics-${card.tone}`} key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
            <small>{card.value === 1 ? 'tarea' : 'tareas'} · promedio {card.detail}</small>
          </div>
        ))}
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

export default AnalyticsPanel;
