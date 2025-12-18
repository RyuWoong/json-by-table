import { useEffect } from 'react';

export type ToastType = 'success' | 'error';

export interface ToastData {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastProps {
  toast: ToastData;
  onClose: (id: string) => void;
  duration?: number;
}

const Toast = ({ toast, onClose, duration = 2500 }: ToastProps) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose, toast.id]);

  const icon = toast.type === 'success' ? '✓' : '✕';
  const iconClass = `toast-icon ${toast.type}`;

  return (
    <div className="toast">
      <span className={iconClass}>{icon}</span>
      <span className="toast-message">{toast.message}</span>
    </div>
  );
};

export default Toast;
