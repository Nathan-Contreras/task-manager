import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTeamMembers } from '../redux/slices/authSlice';
import { fetchAnalytics, fetchTasks } from '../redux/slices/taskSlice';

const useTaskData = () => {
  const dispatch = useDispatch();
  const tasksState = useSelector((state) => state.tasks);
  const authState = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchTasks());
    dispatch(fetchAnalytics());
    if (authState.user?.role === 'Admin') {
      dispatch(fetchTeamMembers());
    }
  }, [dispatch, authState.user?.role]);

  return {
    dispatch,
    tasks: tasksState.items,
    loading: tasksState.loading,
    searchTerm: tasksState.searchTerm,
    analytics: tasksState.analytics,
    analyticsLoading: tasksState.analyticsLoading,
    user: authState.user,
    members: authState.members,
  };
};

export default useTaskData;
