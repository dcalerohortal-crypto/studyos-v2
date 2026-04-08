import { useState, createContext, useContext, type ReactNode } from 'react';
import { Icons } from '../icons';

interface Toast {
  id: string;
  mensaje: string;
  tipo: 'xp' | 'nivel' | 'racha' | 'success' | 'error';
}

interface ToastContextType {
  mostrarToast: (mensaje: string, tipo?: Toast['tipo']) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const mostrarToast = (mensaje: string, tipo: Toast['tipo'] = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, mensaje, tipo }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  return (
    <ToastContext.Provider value={{ mostrarToast }}>
      {children}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast toast-${toast.tipo}`}>
            {toast.tipo === 'xp' && <span className="toast-icon">{Icons.zap}</span>}
            {toast.tipo === 'nivel' && <span className="toast-icon">{Icons.arrowUp}</span>}
            {toast.tipo === 'racha' && <span className="toast-icon">{Icons.fire}</span>}
            {toast.tipo === 'success' && <span className="toast-icon">{Icons.check}</span>}
            {toast.tipo === 'error' && <span className="toast-icon">{Icons.x}</span>}
            <span className="toast-mensaje">{toast.mensaje}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}