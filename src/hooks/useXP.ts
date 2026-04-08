import { useState, useEffect, useCallback } from 'react';

export interface XPAsignatura {
  xp_total: number;
  nivel: number;
  xp_en_nivel: number;
  racha_dias: number;
  ultimo_dia: string | null;
}

const XP_POR_NIVEL = 300;

export const RECOMPENSAS = {
  completar_nivel: 40,
  respuesta_correcta: 10,
  respuesta_incorrecta: 0,
  completar_plan: 150,
  racha_3_dias: 50,
  racha_7_dias: 120,
  racha_14_dias: 250,
};

export function useXP(asignatura: string) {
  const STORAGE_KEY = `studyos_xp_${asignatura}`;

  const [xpData, setXpData] = useState<XPAsignatura>(() => {
    const guardada = localStorage.getItem(STORAGE_KEY);
    if (guardada) {
      try {
        return JSON.parse(guardada);
      } catch {
        return { xp_total: 0, nivel: 1, xp_en_nivel: 0, racha_dias: 0, ultimo_dia: null };
      }
    }
    return { xp_total: 0, nivel: 1, xp_en_nivel: 0, racha_dias: 0, ultimo_dia: null };
  });

  useEffect(() => {
    const hoy = new Date().toISOString().split('T')[0];
    
    if (xpData.ultimo_dia !== hoy) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      if (xpData.ultimo_dia === yesterdayStr) {
      } else if (xpData.ultimo_dia !== null) {
        setXpData(prev => ({ ...prev, racha_dias: 0 }));
      }
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(xpData));
  }, [xpData, STORAGE_KEY]);

  const agregarXP = useCallback((cantidad: number) => {
    setXpData(prev => {
      const nuevoXp = prev.xp_total + cantidad;
      
      let nuevaRacha = prev.racha_dias;
      const hoy = new Date().toISOString().split('T')[0];
      if (prev.ultimo_dia !== hoy) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (prev.ultimo_dia === yesterday.toISOString().split('T')[0]) {
          nuevaRacha = prev.racha_dias + 1;
        } else {
          nuevaRacha = prev.ultimo_dia ? 1 : prev.racha_dias;
        }
      }

      let bonoRacha = 0;
      if (nuevaRacha >= 14 && prev.racha_dias < 14) bonoRacha = RECOMPENSAS.racha_14_dias;
      else if (nuevaRacha >= 7 && prev.racha_dias < 7) bonoRacha = RECOMPENSAS.racha_7_dias;
      else if (nuevaRacha >= 3 && prev.racha_dias < 3) bonoRacha = RECOMPENSAS.racha_3_dias;

      const xpFinal = nuevoXp + bonoRacha;
      const nivelFinal = Math.floor(xpFinal / XP_POR_NIVEL) + 1;

      return {
        xp_total: xpFinal,
        nivel: nivelFinal,
        xp_en_nivel: xpFinal % XP_POR_NIVEL,
        racha_dias: nuevaRacha,
        ultimo_dia: hoy
      };
    });
  }, []);

  const getNombreNivel = (nivel: number): string => {
    if (nivel >= 12) return 'Maestro';
    if (nivel >= 8) return 'Experto';
    if (nivel >= 5) return 'Avanzado';
    if (nivel >= 3) return 'Estudiante';
    return 'Principiante';
  };

  return {
    ...xpData,
    nombre_nivel: getNombreNivel(xpData.nivel),
    progress_bar: (xpData.xp_en_nivel / XP_POR_NIVEL) * 100,
    agregarXP
  };
}

export function useXPTotal() {
  const asignaturas = ['fyq', 'biologia', 'historia', 'matematicas', 'lengua', 'ingles'];
  
  const todosXP = asignaturas.map(asig => {
    const guardada = localStorage.getItem(`studyos_xp_${asig}`);
    if (guardada) {
      try {
        return JSON.parse(guardada).xp_total || 0;
      } catch {
        return 0;
      }
    }
    return 0;
  });

  return todosXP.reduce((acc, xp) => acc + xp, 0);
}