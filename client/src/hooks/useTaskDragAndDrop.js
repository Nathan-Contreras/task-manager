import { useCallback } from 'react';
import { updateTask } from '../redux/slices/taskSlice';

const useTaskDragAndDrop = (dispatch, onComplete) => useCallback((result) => {
  const { destination, source, draggableId } = result;

  if (!destination) return;
  if (destination.droppableId === source.droppableId && destination.index === source.index) return;
  if (destination.droppableId === source.droppableId) return;

  dispatch(updateTask({
    id: draggableId,
    taskData: { status: destination.droppableId },
  }));

  if (destination.droppableId === 'Finalizado') {
    onComplete();
  }
}, [dispatch, onComplete]);

export default useTaskDragAndDrop;
