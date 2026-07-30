import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header.jsx';
import ControlBar from './components/ControlBar.jsx';
import TaskList from './components/TaskList.jsx';
import TaskModal from './components/TaskModal.jsx';
import DeleteConfirmModal from './components/DeleteConfirmModal.jsx';
import Toast from './components/Toast.jsx';
import { 
  fetchTasks, 
  createTask, 
  updateTask, 
  completeTask, 
  undoTask, 
  deleteTask 
} from './api.js';

export default function App() {
  // Theme State
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('taskflow_theme') || 'light';
  });

  // Tasks Data State
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter, Search & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Modals State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // Sync theme attribute to HTML element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('taskflow_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Load tasks on mount
  const loadTasks = async () => {
    setLoading(true);
    try {
      const { data } = await fetchTasks();
      setTasks(data);
    } catch (err) {
      console.error(err);
      addToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // Keyboard Shortcuts (Ctrl+N for new task, Ctrl+F for search)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setTaskToEdit(null);
        setIsTaskModalOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-box .input-field');
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Handler Actions
  const handleSaveTask = async (taskData) => {
    try {
      if (taskData.id) {
        // Edit Task
        const updated = await updateTask(taskData.id, taskData);
        setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
        addToast('Task updated successfully!');
      } else {
        // Create Task
        const created = await createTask(taskData);
        setTasks(prev => [created, ...prev]);
        addToast('Task created successfully!');
      }
      setIsTaskModalOpen(false);
      setTaskToEdit(null);
    } catch (err) {
      addToast(err.message || 'Operation failed', 'error');
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      if (task.status === 'Completed') {
        const restored = await undoTask(task.id);
        setTasks(prev => prev.map(t => (t.id === restored.id ? restored : t)));
        addToast('Task restored to Pending');
      } else {
        const completed = await completeTask(task.id);
        setTasks(prev => prev.map(t => (t.id === completed.id ? completed : t)));
        addToast('Task marked as Completed! 🎉');
      }
    } catch (err) {
      addToast('Failed to change status', 'error');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (!task) return;
      const updated = await updateTask(id, { ...task, status: newStatus });
      setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
      addToast(`Status updated to ${newStatus}`);
    } catch (err) {
      addToast('Failed to update status', 'error');
    }
  };

  const handleRestore = async (task) => {
    try {
      const restored = await undoTask(task.id);
      setTasks(prev => prev.map(t => (t.id === restored.id ? restored : t)));
      addToast('Task restored to Pending');
    } catch (err) {
      addToast('Failed to restore task', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    try {
      await deleteTask(taskToDelete.id);
      setTasks(prev => prev.filter(t => t.id !== taskToDelete.id));
      addToast('Task deleted permanently');
      setTaskToDelete(null);
    } catch (err) {
      addToast('Failed to delete task', 'error');
    }
  };

  // Filter and Sort Processing
  const filteredAndSortedTasks = useMemo(() => {
    let result = [...tasks];

    // 1. Search Query Filter (Title & Description)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        t => t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q))
      );
    }

    // 2. Status / Category Filters
    const todayStr = new Date().toISOString().split('T')[0];
    if (activeFilter === 'pending') {
      result = result.filter(t => t.status === 'Pending');
    } else if (activeFilter === 'progress') {
      result = result.filter(t => t.status === 'In Progress');
    } else if (activeFilter === 'completed') {
      result = result.filter(t => t.status === 'Completed');
    } else if (activeFilter === 'high_priority') {
      result = result.filter(t => t.priority === 'High' || t.priority === 'Urgent');
    } else if (activeFilter === 'due_today') {
      result = result.filter(t => t.dueDate === todayStr);
    }

    // 3. Sorting Options
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (sortBy === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === 'priority') {
        const priorityWeight = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
        return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
      }
      if (sortBy === 'alphabetical') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

    return result;
  }, [tasks, searchQuery, activeFilter, sortBy]);

  return (
    <div className="app-container">
      <Header 
        tasks={tasks} 
        theme={theme} 
        toggleTheme={toggleTheme} 
      />

      <ControlBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        onOpenAddModal={() => {
          setTaskToEdit(null);
          setIsTaskModalOpen(true);
        }}
      />

      <TaskList
        tasks={filteredAndSortedTasks}
        loading={loading}
        onToggleComplete={handleToggleComplete}
        onRestore={handleRestore}
        onEdit={(task) => {
          setTaskToEdit(task);
          setIsTaskModalOpen(true);
        }}
        onDelete={(task) => setTaskToDelete(task)}
        onStatusChange={handleStatusChange}
        onOpenAddModal={() => {
          setTaskToEdit(null);
          setIsTaskModalOpen(true);
        }}
        searchQuery={searchQuery}
        activeFilter={activeFilter}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setTaskToEdit(null);
        }}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
      />

      <DeleteConfirmModal
        isOpen={!!taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
        taskTitle={taskToDelete ? taskToDelete.title : ''}
      />

      <Toast toasts={toasts} />
    </div>
  );
}
