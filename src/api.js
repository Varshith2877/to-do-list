// API client with LocalStorage fallback for seamless performance
const API_BASE = '/api/tasks';
const STORAGE_KEY = 'taskflow_local_tasks';

// Initial local fallback tasks
const initialFallbackTasks = [
  {
    id: 'demo-1',
    title: 'Complete To-Do List Application MVP',
    description: 'Verify all endpoints, search, filter, and responsive UI features.',
    priority: 'High',
    status: 'In Progress',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: null
  },
  {
    id: 'demo-2',
    title: 'Review Sprint Project Requirements',
    description: 'Ensure functional requirements, user stories, and acceptance criteria are satisfied.',
    priority: 'High',
    status: 'Completed',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'demo-3',
    title: 'Design Responsive Dashboard Wireframes',
    description: 'Create glassmorphic task card layouts and priority status indicators.',
    priority: 'Medium',
    status: 'Pending',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    completedAt: null
  }
];

function getLocalTasks() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialFallbackTasks));
    return initialFallbackTasks;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return initialFallbackTasks;
  }
}

function saveLocalTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export const fetchTasks = async () => {
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('API server returned error');
    const tasks = await res.json();
    saveLocalTasks(tasks);
    return { data: tasks, isOffline: false };
  } catch (error) {
    console.warn('Backend API unavailable, using local storage:', error.message);
    return { data: getLocalTasks(), isOffline: true };
  }
};

export const createTask = async (taskData) => {
  try {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData)
    });
    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(errJson.error || 'Failed to create task');
    }
    const newTask = await res.json();
    const current = getLocalTasks();
    saveLocalTasks([newTask, ...current]);
    return newTask;
  } catch (error) {
    if (error.message.includes('Title is required') || error.message.includes('exceed 100')) {
      throw error;
    }
    // Fallback task creation
    const now = new Date().toISOString();
    const newTask = {
      id: 'local-' + Date.now(),
      title: taskData.title.trim(),
      description: taskData.description ? taskData.description.trim() : '',
      priority: taskData.priority || 'Medium',
      dueDate: taskData.dueDate || '',
      status: taskData.status || 'Pending',
      createdAt: now,
      updatedAt: now,
      completedAt: taskData.status === 'Completed' ? now : null
    };
    const current = getLocalTasks();
    const updated = [newTask, ...current];
    saveLocalTasks(updated);
    return newTask;
  }
};

export const updateTask = async (id, taskData) => {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData)
    });
    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(errJson.error || 'Failed to update task');
    }
    const updatedTask = await res.json();
    const current = getLocalTasks();
    const idx = current.findIndex(t => t.id === id);
    if (idx !== -1) {
      current[idx] = updatedTask;
      saveLocalTasks(current);
    }
    return updatedTask;
  } catch (error) {
    if (error.message.includes('Title is required') || error.message.includes('exceed 100')) {
      throw error;
    }
    const current = getLocalTasks();
    const idx = current.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Task not found');
    const now = new Date().toISOString();
    const updatedTask = {
      ...current[idx],
      title: taskData.title.trim(),
      description: taskData.description !== undefined ? taskData.description.trim() : current[idx].description,
      priority: taskData.priority || current[idx].priority,
      dueDate: taskData.dueDate !== undefined ? taskData.dueDate : current[idx].dueDate,
      status: taskData.status || current[idx].status,
      updatedAt: now,
      completedAt: taskData.status === 'Completed' ? (current[idx].completedAt || now) : null
    };
    current[idx] = updatedTask;
    saveLocalTasks(current);
    return updatedTask;
  }
};

export const completeTask = async (id) => {
  try {
    const res = await fetch(`${API_BASE}/${id}/complete`, {
      method: 'PATCH'
    });
    if (!res.ok) throw new Error('Failed to complete task');
    const updatedTask = await res.json();
    const current = getLocalTasks();
    const idx = current.findIndex(t => t.id === id);
    if (idx !== -1) {
      current[idx] = updatedTask;
      saveLocalTasks(current);
    }
    return updatedTask;
  } catch (error) {
    const current = getLocalTasks();
    const idx = current.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Task not found');
    const now = new Date().toISOString();
    const updatedTask = {
      ...current[idx],
      status: 'Completed',
      completedAt: now,
      updatedAt: now
    };
    current[idx] = updatedTask;
    saveLocalTasks(current);
    return updatedTask;
  }
};

export const undoTask = async (id) => {
  try {
    const res = await fetch(`${API_BASE}/${id}/undo`, {
      method: 'PATCH'
    });
    if (!res.ok) throw new Error('Failed to undo task');
    const updatedTask = await res.json();
    const current = getLocalTasks();
    const idx = current.findIndex(t => t.id === id);
    if (idx !== -1) {
      current[idx] = updatedTask;
      saveLocalTasks(current);
    }
    return updatedTask;
  } catch (error) {
    const current = getLocalTasks();
    const idx = current.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Task not found');
    const now = new Date().toISOString();
    const updatedTask = {
      ...current[idx],
      status: 'Pending',
      completedAt: null,
      updatedAt: now
    };
    current[idx] = updatedTask;
    saveLocalTasks(current);
    return updatedTask;
  }
};

export const deleteTask = async (id) => {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete task');
    const current = getLocalTasks();
    const filtered = current.filter(t => t.id !== id);
    saveLocalTasks(filtered);
    return id;
  } catch (error) {
    const current = getLocalTasks();
    const filtered = current.filter(t => t.id !== id);
    saveLocalTasks(filtered);
    return id;
  }
};
