import { useState, useEffect, useCallback } from 'react';
import { generarPreguntasConIA } from '../services/preguntasIAService';

export interface PreguntaExamen {
  id: string;
  pregunta: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  tema?: string;
}

export interface Simulacro {
  id: string;
  asignatura: string;
  titulo: string;
  preguntas: PreguntaExamen[];
  respuestas: Record<string, number>;
  corregido: boolean;
  nota?: number;
  fecha: number;
}

const STORAGE_KEY = 'studyos_simulacros';

export function useSimulacros(asignatura: string) {
  const [simulacros, setSimulacros] = useState<Simulacro[]>(() => {
    const guardados = localStorage.getItem(STORAGE_KEY);
    if (guardados) {
      try {
        return JSON.parse(guardados);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(simulacros));
  }, [simulacros]);

  const simulacrosAsignatura = simulacros.filter(s => s.asignatura === asignatura);

  const generarSimulacro = useCallback(async (titulo: string, numPreguntas: number, tema?: string): Promise<Simulacro> => {
    setGenerando(true);
    
    try {
      const preguntasIA = await generarPreguntasConIA(
        asignatura,
        tema || '',
        numPreguntas
      );

      const preguntas: PreguntaExamen[] = preguntasIA.map((p, i) => ({
        id: `${Date.now()}-${i}`,
        pregunta: p.pregunta,
        opciones: p.opciones,
        correcta: p.correcta,
        explicacion: p.explicacion,
        tema: p.tema
      }));

      const nuevo: Simulacro = {
        id: Date.now().toString(),
        asignatura,
        titulo,
        preguntas,
        respuestas: {},
        corregido: false,
        fecha: Date.now()
      };

      setSimulacros(prev => [...prev, nuevo]);
      return nuevo;
    } catch (error) {
      console.error('Error generating questions:', error);
      throw error;
    } finally {
      setGenerando(false);
    }
  }, [asignatura]);

  const responderPregunta = useCallback((simulacroId: string, preguntaId: string, respuesta: number) => {
    setSimulacros(prev => prev.map(s => {
      if (s.id !== simulacroId) return s;
      return {
        ...s,
        respuestas: { ...s.respuestas, [preguntaId]: respuesta }
      };
    }));
  }, []);

  const corregirSimulacro = useCallback((simulacroId: string) => {
    setSimulacros(prev => prev.map(s => {
      if (s.id !== simulacroId || s.corregido) return s;
      
      let correctas = 0;
      s.preguntas.forEach(p => {
        if (s.respuestas[p.id] === p.correcta) correctas++;
      });
      
      const nota = Math.round((correctas / s.preguntas.length) * 10 * 10) / 10;
      
      return { ...s, corregido: true, nota };
    }));
  }, []);

  const eliminarSimulacro = useCallback((simulacroId: string) => {
    setSimulacros(prev => prev.filter(s => s.id !== simulacroId));
  }, []);

  return {
    simulacros: simulacrosAsignatura,
    simulacrosTodos: simulacros,
    generando,
    generarSimulacro,
    responderPregunta,
    corregirSimulacro,
    eliminarSimulacro
  };
}