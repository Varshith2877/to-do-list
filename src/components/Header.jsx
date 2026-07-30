import React from 'react';
import { CheckSquare, Moon, Sun, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export default function Header({ tasks, theme, toggleTheme }) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'Completed').length;
  const pending = tasks.filter(t => t.status === 'Pending').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const overdue = tasks.filter(t => t.status !== 'Completed' && t.dueDate && t.dueDate < todayStr).length;
  
  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <header className="header-container glass-panel">
      <div className="header-top">
        <div className="brand">
          <div className="brand-icon">
            <CheckSquare size={24} />
          </div>
          <div className="brand-text">
            <h1>TaskFlow Pro</h1>
            <p>Organize, manage & track your daily productivity</p>
          </div>
        </div>

        <button 
          className="btn btn-secondary btn-icon" 
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Tasks</span>
          <span className="stat-value">{total}</span>
        </div>

        <div className="stat-card">
          <span className="stat-label" style={{ color: 'var(--status-completed-text)' }}>Completed</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={16} color="var(--status-completed-text)" />
            <span className="stat-value">{completed}</span>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-label" style={{ color: 'var(--status-pending-text)' }}>Pending</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={16} color="var(--status-pending-text)" />
            <span className="stat-value">{pending + inProgress}</span>
          </div>
        </div>

        {overdue > 0 && (
          <div className="stat-card" style={{ borderColor: 'var(--priority-urgent-border)' }}>
            <span className="stat-label" style={{ color: 'var(--priority-urgent-text)' }}>Overdue</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertCircle size={16} color="var(--priority-urgent-text)" />
              <span className="stat-value" style={{ color: 'var(--priority-urgent-text)' }}>{overdue}</span>
            </div>
          </div>
        )}

        <div className="stat-card" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Progress</span>
            <span className="stat-label" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
              {completionPercentage}%
            </span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${completionPercentage}%` }}></div>
          </div>
        </div>
      </div>
    </header>
  );
}
