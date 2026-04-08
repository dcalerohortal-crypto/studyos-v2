import { useState, useEffect } from 'react';

export interface Logro {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
  fechaObtenido?: number;
  progreso?: number;
  objetivo?: number;
}

const LOGROS: Omit<Logro, 'fechaObtenido' | 'progreso'>[] = [
  { id: 'primera_xp', nombre: 'Primeros Pasos', descripcion: 'Gana tu primer XP', icono: 'star' },
  { id: 'nivel_3', nombre: 'Estudiante', descripcion: 'Alcanza nivel 3 en cualquier asignatura', icono: 'book' },
  { id: 'nivel_5', nombre: 'Avanzado', descripcion: 'Alcanza nivel 5 en cualquier asignatura', icono: 'zap' },
  { id: 'nivel_8', nombre: 'Experto', descripcion: 'Alcanza nivel 8 en cualquier asignatura', icono: 'user' },
  { id: 'racha_3', nombre: 'Constante', descripcion: 'Manten una racha de 3 dias', icono: 'fire' },
  { id: 'racha_7', nombre: 'Dedicado', descripcion: 'Manten una racha de 7 dias', icono: 'target' },
  { id: 'racha_14', nombre: 'Inquebrantable', descripcion: 'Manten una racha de 14 dias', icono: 'star' },
  { id: 'chat_10', nombre: 'Curioson', descripcion: 'Haz 10 preguntas al tutor', icono: 'bot' },
  { id: 'fotos_5', nombre: 'Fotografo', descripcion: 'Procesa 5 fotos', icono: 'camera' },
  { id: 'plan_completo', nombre: 'Terminator', descripcion: 'Completa un plan de estudio entero', icono: 'check' },
  { id: 'memoria_20', nombre: 'Biblioteca', descripcion: 'Guarda 20 entradas en memoria', icono: 'brain' },
  { id: 'exam_simulado', nombre: 'Simulador', descripcion: 'Completa un simulacro de examen', icono: 'file' },
  { id: 'examen_perfecto', nombre: 'Perfecto', descripcion: 'Saca 10 en un simulacro', icono: 'star' },
  { id: 'tarea_5', nombre: 'Organizado', descripcion: 'Completa 5 tareas', icono: 'clipboard' },
  { id: 'xp_1000', nombre: 'Coleccionista', descripcion: 'Acumula 1000 XP totales', icono: 'zap' },
];

const STORAGE_KEY = 'studyos_logros';

export function useLogros() {
  const [logros, setLogros] = useState<Logro[]>(() => {
    const guardados = localStorage.getItem(STORAGE_KEY);
    if (guardados) {
      try {
        return JSON.parse(guardados);
      } catch {
        return LOGROS.map(l => ({ ...l }));
      }
    }
    return LOGROS.map(l => ({ ...l }));
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logros));
  }, [logros]);

  const obtenerLogro = (id: string) => {
    setLogros(prev => prev.map(l => 
      l.id === id && !l.fechaObtenido 
        ? { ...l, fechaObtenido: Date.now() }
        : l
    ));
  };

  const actualizarProgreso = (id: string, progreso: number, objetivo: number) => {
    setLogros(prev => prev.map(l => 
      l.id === id && !l.fechaObtenido 
        ? { ...l, progreso, objetivo }
        : l
    ));
  };

  const logrosObtenidos = logros.filter(l => l.fechaObtenido).length;
  const logrosTotales = logros.length;
  const porcentaje = Math.round((logrosObtenidos / logrosTotales) * 100);

  const obtenerTodosLogros = () => LOGROS.map(l => ({ ...l }));

  return {
    logros,
    obtenerLogro,
    actualizarProgreso,
    logrosObtenidos,
    logrosTotales,
    porcentaje,
    obtenerTodosLogros
  };
}