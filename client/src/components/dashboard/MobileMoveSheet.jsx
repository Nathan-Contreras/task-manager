const MobileMoveSheet = ({ task, onMove, onClose, columns }) => {
  return (
    <div className="mobile-move-sheet" role="dialog" aria-label="Mover tarea">
      <div className="mobile-move-sheet-header">
        <span>Mover tarea</span>
        <button type="button" onClick={onClose}>Cancelar</button>
      </div>
      <div className="mobile-move-sheet-title">{task.title}</div>
      <div className="mobile-move-options">
        {columns.map((column) => {
          const ColumnIcon = column.icon;
          return (
            <button
              type="button"
              className={`mobile-move-bubble mobile-move-${column.id.toLowerCase().replace(' ', '-')} ${task.status === column.id ? 'mobile-move-bubble-current' : ''}`}
              onClick={() => onMove(column.id)}
              key={column.id}
            >
              <ColumnIcon aria-hidden="true" />
              <span>{column.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MobileMoveSheet;
