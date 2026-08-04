const Task = require('../models/Task');

const getEffectiveAssignedTo = (taskData, userId, role) => {
  const shouldAutoAssign = ['dev', 'personal'].includes((role || '').toLowerCase());
  if (!shouldAutoAssign) {
    return taskData.assignedTo || undefined;
  }

  return userId;
};

const getVisibleTaskQuery = (userId, role) => {
  if (role === 'Admin') {
    return {};
  }

  return {
    $or: [{ assignedTo: userId }, { createdBy: userId }],
  };
};

const getTasksByUser = async (userId, role) => {
  const query = getVisibleTaskQuery(userId, role);

  return await Task.find(query)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });
};

const getTaskById = async (taskId) => {
  return await Task.findById(taskId)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email');
};

const createTask = async (taskData, userId, role) => {
  const assignedTo = getEffectiveAssignedTo(taskData, userId, role);
  const newTask = new Task({ ...taskData, assignedTo, createdBy: userId });
  return await newTask.save();
};

const updateTask = async (taskId, taskData) => {
  const update = { ...taskData };
  if (update.status === 'Finalizada') update.status = 'Finalizado';
  const currentTask = await Task.findById(taskId).select('createdAt startedAt completedAt');

  if (update.status === 'En Proceso' && currentTask && !currentTask.startedAt) {
    update.startedAt = new Date();
  }
  if (update.status === 'Finalizado' && currentTask && !currentTask.completedAt) {
    update.completedAt = new Date();
    if (!currentTask.startedAt) update.startedAt = currentTask.createdAt;
  }

  return await Task.findByIdAndUpdate(taskId, update, {
    new: true,
    runValidators: true
  })
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email');
};

const deleteTask = async (taskId) => {
  return await Task.findByIdAndDelete(taskId);
};

const getAnalyticsByUser = async (userId, role) => {
  const scopedQuery = getVisibleTaskQuery(userId, role);
  const tasks = await Task.find(scopedQuery).select('status createdAt startedAt completedAt');
  const pending = tasks.filter((task) => task.status === 'Pendiente');
  const inProgress = tasks.filter((task) => task.status === 'En Proceso');
  const completed = tasks.filter((task) => task.status === 'Finalizado' || task.completedAt);
  const started = tasks.filter((task) => task.startedAt);
  const average = (values) => values.length
    ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
    : 0;
  const timeLabel = (minutes) => minutes < 60 ? `${minutes} min` : `${(minutes / 60).toFixed(1)} h`;
  const timeToStart = average(started.map((task) => (task.startedAt - task.createdAt) / 60000));
  const completionTime = average(completed
    .filter((task) => task.startedAt && task.completedAt)
    .map((task) => (task.completedAt - task.startedAt) / 60000));
  const totalTime = average(completed
    .filter((task) => task.completedAt)
    .map((task) => (task.completedAt - task.createdAt) / 60000));
  const pendingAge = average(pending.map((task) => (Date.now() - task.createdAt) / 60000));
  const inProgressAge = average(inProgress.map((task) => (Date.now() - task.createdAt) / 60000));

  return {
    counts: {
      pending: pending.length,
      inProgress: inProgress.length,
      completed: completed.length,
    },
    averageAgeLabels: {
      pending: timeLabel(pendingAge),
      inProgress: timeLabel(inProgressAge),
      completed: timeLabel(totalTime),
    },
    averageTimeToStartLabel: timeLabel(timeToStart),
    averageCompletionTimeLabel: timeLabel(completionTime),
    averageTotalTimeLabel: timeLabel(totalTime),
  };
};

module.exports = {
  getTasksByUser,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getAnalyticsByUser,
  getEffectiveAssignedTo,
  getVisibleTaskQuery,
};
