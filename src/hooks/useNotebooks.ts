import { useState, useEffect } from 'react';

export interface Notebook {
  id: string;
  asignatura: string;
  nombre: string;
  temario: string[];
  dificultad: string;
  archivos: string[];
  createdAt: string;
}

const STORAGE_KEY = 'studyos_notebooks';

export function useNotebooks() {
  const [notebooks, setNotebooks] = useState<Notebook[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notebooks));
  }, [notebooks]);

  const addNotebook = (notebook: Omit<Notebook, 'id' | 'createdAt'>) => {
    const newNotebook: Notebook = {
      ...notebook,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    setNotebooks(prev => [...prev, newNotebook]);
  };

  const removeNotebook = (id: string) => {
    setNotebooks(prev => prev.filter(n => n.id !== id));
  };

  return { notebooks, addNotebook, removeNotebook };
}
