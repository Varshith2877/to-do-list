import React from 'react';
import { 
  Check, 
  RotateCcw, 
  Edit3, 
  Trash2, 
  Calendar, 
  Clock, 
  AlertCircle, 
  CheckCircle2,
  Tag
} from 'lucide-react';

export default function TaskCard({ 
  task, 
  onToggleComplete, 
  onRestore, 
  onEdit, 
  onDelete,
  onStatusChange 
}) {
  const isCompleted = task.status === 'Completed';

  // Priority mapping
  const priorityClassMap = {
    Low: 'priority-low',
    Medium: 'priority-medium',
    High: 'priority-high',
    Urgent: 'priority-urgent'
  };

  const priorityBadgeMap = {
    Low: 'badge-priority-low',
    Medium: 'badge-priority-medium',
    High: 'badge-priority-high',
    Urgent: 'badge-priority-urgent'
  };

  // Date formatting helpers
  const formatDate = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return isoString;
    }
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  };

  // Due date status evaluation
  const todayStr = new Date().toISOString().split('T')[0];
  const isOverdue = !isCompleted && task.dueDate && task.dueDate < todayStr;
  const isDueToday = !isCompleted && task.dueDate && task.dueDate === todayStr;

  return (
    <div className={`task-card ${priorityClassMap[task.priority] || ''} ${isCompleted ? 'completed-card' : ''}`}>
      <div className="task-header">
        <div 
          className="checkbox-container" 
          onClick={() => onToggleComplete(task)}
          title={isCompleted ? "Mark as Pending" : "Mark Done"}
          role="checkbox"
          aria-checked={isCompleted}
        >
          <div className={`custom-checkbox ${isCompleted ? 'checked' : ''}`}>
            {isCompleted && <Check size={14} strokeWidth={3} />}
          </div>
        </div>

        <div className="task-title-area">
          <h3 className={`task-title ${isCompleted ? 'strike' : ''}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="task-description">{task.description}</p>
          )}
        </div>
      </div>

      <div className="badge-group">
        <span className={`badge ${priorityBadgeMap[task.priority] || 'badge-priority-medium'}`}>
          <Tag size={12} />
          {task.priority} Priority
        </span>

        <span className={`badge ${
          task.status === 'Completed' ? 'badge-status-completed' :
          task.status === 'In Progress' ? 'badge-status-progress' :
          'badge-status-pending'
        }`}>
          {task.status === 'Completed' && <CheckCircle2 size={12} />}
          {task.status === 'In Progress' && <Clock size={12} />}
          {task.status}
        </span>

        {task.dueDate && (
          <span className={`badge badge-due ${isOverdue ? 'overdue' : ''}`}>
            <Calendar size={12} />
            {isDueToday ? 'Due Today' : isOverdue ? `Overdue (${formatDate(task.dueDate)})` : `Due: ${formatDate(task.dueDate)}`}
          </span>
        )}
      </div>

      <div className="task-footer">
        <div className="timestamps">
          <span>Created: {formatDateTime(task.createdAt)}</span>
          {isCompleted && task.completedAt && (
            <span style={{ color: 'var(--status-completed-text)', fontWeight: 600 }}>
              Completed At: {formatDateTime(task.completedAt)}
            </span>
          )}
        </div>

        <div className="action-buttons">
          {/* Quick status dropdown */}
          <select
            className="select-dropdown"
            style={{ padding: '4px 8px', fontSize: '0.78rem' }}
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value)}
            title="Change Status"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {isCompleted ? (
            <button 
              className="btn btn-secondary btn-ghost"
              onClick={() => onRestore(task)}
              title="Restore to Pending"
            >
              <RotateCcw size={16} />
            </button>
          ) : (
            <button 
              className="btn btn-secondary btn-ghost"
              onClick={() => onToggleComplete(task)}
              title="Mark Task Done"
            >
              <CheckCircle2 size={16} color="var(--status-completed-text)" />
            </button>
          )}

          <button 
            className="btn btn-secondary btn-ghost"
            onClick={() => onEdit(task)}
            title="Edit Task"
          >
            <Edit3 size={16} />
          </button>

          <button 
            className="btn btn-ghost"
            style={{ color: 'var(--danger)' }}
            onClick={() => onDelete(task)}
            title="Delete Task"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
