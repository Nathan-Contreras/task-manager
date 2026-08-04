export const normalizeAssigneeId = (value) => {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    return value._id || value.id || null;
  }
  return null;
};

export const matchesAssignee = (task, selectedAssignee) => {
  if (!selectedAssignee || selectedAssignee === 'Todos') return true;

  const taskAssigneeId = normalizeAssigneeId(task.assignedTo);
  return taskAssigneeId === selectedAssignee;
};

export const getAssigneeDisplayName = (assignee) => {
  if (!assignee) return 'Sin asignar';
  if (typeof assignee === 'string') return assignee;
  return assignee.name || 'Sin asignar';
};
