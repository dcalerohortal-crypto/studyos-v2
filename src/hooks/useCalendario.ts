import { useState, useEffect } from 'react';

export interface Examen {
  id: string;
  asignatura: string;
  fecha: string;
  tema?: string;
}

export interface Tarea {
  id: string;
  titulo: string;
  fecha: string;
  prioridad: 'alta' | 'media' | 'baja';
  completada: boolean;
}

const STORAGE_KEY_EXAMENES = 'studyos_examenes';
const STORAGE_KEY_TAREAS = 'studyos_tareas';

export function useCalendario() {
  const [examenes, setExamenes] = useState<Examen[]>(() => {
    const guardados = localStorage.getItem(STORAGE_KEY_EXAMENES);
    if (guardados) {
      try {
        return JSON.parse(guardados);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [tareas, setTareas] = useState<Tarea[]>(() => {
    const guardadas = localStorage.getItem(STORAGE_KEY_TAREAS);
    if (guardadas) {
      try {
        return JSON.parse(guardadas);
      } catch {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EXAMENES, JSON.stringify(examenes));
  }, [examenes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_TAREAS, JSON.stringify(tareas));
  }, [tareas]);

  const agregarExamen = (asignatura: string, fecha: string, tema?: string) => {
    const nuevo: Examen = {
      id: Date.now().toString(),
      asignatura,
      fecha,
      tema
    };
    setExamenes(prev => [...prev, nuevo]);
  };

  const eliminarExamen = (id: string) => {
    setExamenes(prev => prev.filter(e => e.id !== id));
  };

  const agregarTarea = (titulo: string, fecha: string, prioridad: 'alta' | 'media' | 'baja' = 'media') => {
    const nueva: Tarea = {
      id: Date.now().toString(),
      titulo,
      fecha,
      prioridad,
      completada: false
    };
    setTareas(prev => [...prev, nueva]);
  };

  const eliminarTarea = (id: string) => {
    setTareas(prev => prev.filter(t => t.id !== id));
  };

  const toggleTarea = (id: string) => {
    setTareas(prev => prev.map(t => 
      t.id === id ? { ...t, completada: !t.completada } : t
    ));
  };

  const getDiasRestantes = (fecha: string): number => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaExamen = new Date(fecha);
    fechaExamen.setHours(0, 0, 0, 0);
    const diff = fechaExamen.getTime() - hoy.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const examenesProximos = examenes
    .filter(e => getDiasRestantes(e.fecha) >= 0)
    .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

  const tareasPendientes = tareas
    .filter(t => !t.completada)
    .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

  return {
    examenes,
    examenesProximos,
    tareas,
    tareasPendientes,
    agregarExamen,
    eliminarExamen,
    agregarTarea,
    eliminarTarea,
    toggleTarea,
    getDiasRestantes
  };
}