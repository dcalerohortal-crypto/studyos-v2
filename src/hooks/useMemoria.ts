import { useState, useEffect } from 'react';

export interface MemoriaEntrada {
  id: string;
  titulo: string;
  contenido: string;
  origen: 'temario' | 'recorrido' | 'chat' | 'simulacro' | 'prediccion';
  fecha: number;
  preview: string;
}

export function useMemoria(asignatura: string) {
  const [entradas, setEntradas] = useState<MemoriaEntrada[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroOrigen, setFiltroOrigen] = useState<string>('todos');

  const STORAGE_KEY = `studyos_memoria_${asignatura}`;

  useEffect(() => {
    const guardadas = localStorage.getItem(STORAGE_KEY);
    if (guardadas) {
      try {
        setEntradas(JSON.parse(guardadas));
      } catch {
        setEntradas([]);
      }
    }
  }, [asignatura]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entradas));
  }, [entradas, STORAGE_KEY]);

  const agregarEntrada = (entrada: Omit<MemoriaEntrada, 'id' | 'fecha' | 'preview'>) => {
    const nueva: MemoriaEntrada = {
      ...entrada,
      id: Date.now().toString(),
      fecha: Date.now(),
      preview: entrada.contenido.slice(0, 100) + (entrada.contenido.length > 100 ? '...' : '')
    };
    setEntradas(prev => [nueva, ...prev]);
  };

  const eliminarEntrada = (id: string) => {
    setEntradas(prev => prev.filter(e => e.id !== id));
  };

  const filtradas = entradas.filter(e => {
    const coincideBusqueda = e.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
                              e.contenido.toLowerCase().includes(busqueda.toLowerCase());
    const coincideOrigen = filtroOrigen === 'todos' || e.origen === filtroOrigen;
    return coincideBusqueda && coincideOrigen;
  });

  return { entradas: filtradas, todas: entradas, busqueda, setBusqueda, filtroOrigen, setFiltroOrigen, agregarEntrada, eliminarEntrada };
}