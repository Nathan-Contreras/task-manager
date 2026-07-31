import { useCallback } from 'react';
import { updateTask } from '../redux/slices/taskSlice';

const MOBILE_TARGET_STATUSES = {
  'mobile-move-pending': 'Pendiente',
  'mobile-move-progress': 'En Proceso',
  'mobile-move-done': 'Finalizado',
};

const useTaskDragAndDrop = (dispatch, onComplete, onFinish) => useCallback((result) => {
  const { destination, source, draggableId } = result;

  try {
    if (!destination) return;

    const isMobileTrayDrop = destination.droppableId.startsWith('mobile-move-');
    const targetStatus = isMobileTrayDrop
      ? MOBILE_TARGET_STATUSES[destination.droppableId]
      : destination.droppableId;
    if (!targetStatus) return;

    if (targetStatus === source.droppableId && !isMobileTrayDrop) return;
    if (targetStatus === source.droppableId) return;

    dispatch(updateTask({
      id: draggableId,
      taskData: { status: targetStatus },
    }));

    if (targetStatus === 'Finalizado') {
      onComplete();
    }
  } finally {
    onFinish();
  }
}, [dispatch, onComplete, onFinish]);

export default useTaskDragAndDrop;
