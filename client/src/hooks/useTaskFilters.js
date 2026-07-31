import { useMemo, useState } from 'react';

const useTaskFilters = (tasks, searchTerm, members) => {
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [filterPriority, setFilterPriority] = useState('Todas');
  const [filterAssignee, setFilterAssignee] = useState('Todos');

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch = task.title?.toLowerCase().includes(normalizedSearch) ||
        task.description?.toLowerCase().includes(normalizedSearch);
      const matchesStatus = filterStatus === 'Todos' || task.status === filterStatus;
      const matchesPriority = filterPriority === 'Todas' || (task.priority || 'Media') === filterPriority;
      const matchesAssignee = filterAssignee === 'Todos' || task.assignedTo?._id === filterAssignee;
      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
    });
  }, [tasks, searchTerm, filterStatus, filterPriority, filterAssignee]);

  return {
    filteredTasks,
    filterStatus,
    setFilterStatus,
    filterPriority,
    setFilterPriority,
    filterAssignee,
    setFilterAssignee,
    members,
  };
};

export default useTaskFilters;
