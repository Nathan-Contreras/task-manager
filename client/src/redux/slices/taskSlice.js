import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';
import { toast } from 'react-hot-toast';

export const fetchTasks = createAsyncThunk('tasks/fetchTasks', async (_, { rejectWithValue }) => {
  try {
    const response = await API.get('/tasks');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Error al obtener tareas');
  }
});

export const fetchAnalytics = createAsyncThunk('tasks/fetchAnalytics', async (_, { rejectWithValue }) => {
  try {
    const response = await API.get('/tasks/analytics');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Error al obtener analítica');
  }
});

export const createTask = createAsyncThunk('tasks/createTask', async (taskData, { rejectWithValue }) => {
  try {
    const response = await API.post('/tasks', taskData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Error al crear la tarea');
  }
});

export const updateTask = createAsyncThunk('tasks/updateTask', async ({ id, taskData }, { rejectWithValue }) => {
  try {
    const response = await API.put(`/tasks/${id}`, taskData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Error al actualizar la tarea');
  }
});

export const deleteTask = createAsyncThunk('tasks/deleteTask', async (id, { rejectWithValue }) => {
  try {
    await API.delete(`/tasks/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Error al eliminar la tarea');
  }
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    items: [],
    loading: false,
    error: null,
    filterStatus: 'Todos',
    searchTerm: '',
    analytics: null,
    analyticsLoading: false,
    previousStatuses: {},
  },
  reducers: {
    setFilterStatus: (state, action) => {
      state.filterStatus = action.payload;
    },
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(fetchTasks.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchAnalytics.pending, (state) => { state.analyticsLoading = true; })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.analyticsLoading = false;
        state.analytics = action.payload;
      })
      .addCase(fetchAnalytics.rejected, (state, action) => {
        state.analyticsLoading = false;
        state.error = action.payload;
      })

      .addCase(createTask.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        toast.success('Tarea creada');
      })

      .addCase(createTask.rejected, (state, action) => {
        state.error = action.payload;
        toast.error(action.payload || 'No se pudo crear la tarea');
      })

      .addCase(updateTask.pending, (state, action) => {
        const { id, taskData } = action.meta.arg;
        if (!taskData.status) return;
        const task = state.items.find((item) => item._id === id);
        if (task) {
          state.previousStatuses[id] = task.status;
          task.status = taskData.status === 'Finalizada' ? 'Finalizado' : taskData.status;
        }
      })

      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.items.findIndex(t => t._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        delete state.previousStatuses[action.payload._id];
        toast.success(action.payload.status === 'Finalizado' ? 'Tarea finalizada' : 'Tarea actualizada');
      })

      .addCase(updateTask.rejected, (state, action) => {
        const { id } = action.meta.arg;
        const task = state.items.find((item) => item._id === id);
        if (task && state.previousStatuses[id]) {
          task.status = state.previousStatuses[id];
        }
        delete state.previousStatuses[id];
        state.error = action.payload;
        toast.error(action.payload || 'No se pudo actualizar la tarea');
      })
      
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.items = state.items.filter(t => t._id !== action.payload);
        toast.success('Tarea eliminada');
      })

      .addCase(deleteTask.rejected, (state, action) => {
        state.error = action.payload;
        toast.error(action.payload || 'No se pudo eliminar la tarea');
      });
  },
});

export const { setFilterStatus, setSearchTerm } = taskSlice.actions;
export default taskSlice.reducer;