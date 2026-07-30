import React from 'react';
import TaskCard from './TaskCard.jsx';
import { ClipboardList, Plus, SearchX } from 'lucide-react';

export default function TaskList({ 
  tasks, 
  loading, 
  onToggleComplete, 
  onRestore, 
  onEdit, 
  onDelete, 
  onStatusChange,
  onOpenAddModal,
  searchQuery,
  activeFilter
}) {
  if (loading) {
    return (
      <div className="empty-state glass-panel">
        <div className="empty-icon" style={{ animation: 'spin 1s linear infinite' }}>⌛</div>
        <h3>Loading your tasks...</h3>
      </div>
    );
  }

  if (tasks.length === 0) {
    const isSearchingOrFiltering = searchQuery || activeFilter !== 'all';
    return (
      <div className="empty-state glass-panel">
        {isSearchingOrFiltering ? (
          <>
            <SearchX size={54} className="empty-icon" />
            <h3>No tasks match your criteria</h3>
            <p>Try searching for another keyword or clearing your filter selection.</p>
          </>
        ) : (
          <>
            <ClipboardList size={54} className="empty-icon" />
            <h3>No tasks yet</h3>
            <p>Get started by creating your first daily task to keep track of your goals.</p>
            <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={onOpenAddModal}>
              <Plus size={18} />
              <span>Create First Task</span>
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="task-grid">
      {tasks.map(task => (
        <TaskCard
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onRestore={onRestore}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  );
}
