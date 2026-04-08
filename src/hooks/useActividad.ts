import { useState, useEffect } from 'react';

export interface Actividad {
  id: string;
  tipo: 'xp' | 'level' | 'streak' | 'plan';
  texto: string;
  asignatura: string;
  timestamp: number;
}

const STORAGE_KEY = 'studyos_actividad';

export function useActividad() {
  const [actividades, setActividades] = useState<Actividad[]>(() => {
    const guardada = localStorage.getItem(STORAGE_KEY);
    if (guardada) {
      try {
        return JSON.parse(guardada);
      } catch {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(actividades));
  }, [actividades]);

  const agregarActividad = (tipo: Actividad['tipo'], texto: string, asignatura: string) => {
    const nueva: Actividad = {
      id: Date.now().toString(),
      tipo,
      texto,
      asignatura,
      timestamp: Date.now()
    };
    setActividades(prev => [nueva, ...prev].slice(0, 20));
  };

  const getActividadReciente = (limite: number = 5): Actividad[] => {
    return actividades.slice(0, limite);
  };

  const formatearTiempo = (timestamp: number): string => {
    const ahora = Date.now();
    const diff = ahora - timestamp;
    const minutos = Math.floor(diff / 60000);
    const horas = Math.floor(diff / 3600000);
    const dias = Math.floor(diff / 86400000);

    if (minutos < 1) return 'Ahora mismo';
    if (minutos < 60) return `Hace ${minutos}m`;
    if (horas < 24) return `Hace ${horas}h`;
    return `Hace ${dias}d`;
  };

  return { actividades, agregarActividad, getActividadReciente, formatearTiempo };
}

export function useRachaMaxima() {
  const asignaturas = ['fyq', 'biologia', 'historia', 'matematicas', 'lengua', 'ingles'];
  
  let rachaMax = 0;
  let asignaturaRacha = '';
  
  asignaturas.forEach(asig => {
    const guardada = localStorage.getItem(`studyos_xp_${asig}`);
    if (guardada) {
      try {
        const data = JSON.parse(guardada);
        if (data.racha_dias > rachaMax) {
          rachaMax = data.racha_dias;
          asignaturaRacha = asig;
        }
      } catch {
        // ignore
      }
    }
  });

  return { rachaMax, asignaturaRacha };
}