import React from 'react';
import { CheckCircle, Info, AlertCircle } from 'lucide-react';

export default function Toast({ toasts }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className="toast">
          {toast.type === 'error' ? (
            <AlertCircle size={18} color="var(--danger)" />
          ) : toast.type === 'info' ? (
            <Info size={18} color="#3b82f6" />
          ) : (
            <CheckCircle size={18} color="#10b981" />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
