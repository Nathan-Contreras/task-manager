import { useMemo, useState } from 'react';
import { matchesAssignee as matchesTaskAssignee } from '../utils/taskFilterUtils';

const useTaskFilters = (tasks, searchTerm, members) => {
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [filterPriority, setFilterPriority] = useState('Todas');
  const [filterAssignee, setFilterAssignee] = useState('Todos');

  const assigneeOptions = useMemo(() => {
    const options = [...(members || [])];

    tasks.forEach((task) => {
      const assignee = task.assignedTo;
      if (!assignee) return;
      const assigneeId = typeof assignee === 'string' ? assignee : assignee._id || assignee.id;
      if (!assigneeId) return;
      const exists = options.some((member) => {
        const memberId = typeof member === 'string' ? member : member._id || member.id;
        return memberId === assigneeId;
      });
      if (!exists) {
        options.push(assignee);
      }
    });

    return options;
  }, [tasks, members]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch = task.title?.toLowerCase().includes(normalizedSearch) ||
        task.description?.toLowerCase().includes(normalizedSearch);
      const matchesStatus = filterStatus === 'Todos' || task.status === filterStatus;
      const matchesPriority = filterPriority === 'Todas' || (task.priority || 'Media') === filterPriority;
      const matchesAssignee = matchesTaskAssignee(task, filterAssignee);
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
    members: assigneeOptions,
  };
};

export default useTaskFilters;
