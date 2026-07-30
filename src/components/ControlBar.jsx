import React from 'react';
import { Search, Plus, X, ArrowUpDown } from 'lucide-react';

export default function ControlBar({
  searchQuery,
  setSearchQuery,
  activeFilter,
  setActiveFilter,
  sortBy,
  setSortBy,
  onOpenAddModal
}) {
  const filterOptions = [
    { id: 'all', label: 'All Tasks' },
    { id: 'pending', label: 'Pending' },
    { id: 'progress', label: 'In Progress' },
    { id: 'completed', label: 'Completed' },
    { id: 'high_priority', label: 'High Priority' },
    { id: 'due_today', label: 'Due Today' },
  ];

  return (
    <div className="control-bar glass-panel">
      <div className="search-box">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          className="input-field"
          placeholder="Search tasks by title or description... (Ctrl+F)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button 
            className="clear-search-btn" 
            onClick={() => setSearchQuery('')}
            title="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="filter-actions">
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ArrowUpDown size={16} color="var(--text-muted)" />
          <select 
            className="select-dropdown"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            title="Sort tasks"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority (High to Low)</option>
            <option value="alphabetical">Sort: Alphabetical (A-Z)</option>
          </select>
        </div>

        <button className="btn btn-primary" onClick={onOpenAddModal}>
          <Plus size={18} />
          <span>Add Task</span>
        </button>
      </div>

      <div className="filter-tabs" style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
        {filterOptions.map(opt => (
          <button
            key={opt.id}
            className={`filter-tab ${activeFilter === opt.id ? 'active' : ''}`}
            onClick={() => setActiveFilter(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
