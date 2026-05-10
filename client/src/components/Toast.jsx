// Toast notification system

import { useEffect } from 'react';

const ICONS = {
  success: 'check_circle',
  error: 'error',
  warning: 'warning',
  info: 'info',
};

function Toast({ id, type = 'info', message, onDismiss, duration = 5000 }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onDismiss]);

  return (
    <div className={`toast toast-${type}`} onClick={() => onDismiss(id)} style={{ cursor: 'pointer' }}>
      <span className="material-symbols-outlined text-[20px]">{ICONS[type]}</span>
      <span>{message}</span>
    </div>
  );
}

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <Toast key={t.id} {...t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

let nextId = 0;
export function createToast(type, message, duration) {
  return { id: ++nextId, type, message, duration };
}

export default Toast;
