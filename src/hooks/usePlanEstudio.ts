import { useState, useEffect } from 'react';
import { useXP, RECOMPENSAS } from './useXP';

interface NivelPlan {
  id: number;
  titulo: string;
  conceptos: string[];
  ejemplo: string;
  preguntas: { texto: string; opciones: string[]; correcta: number }[];
  completado: boolean;
  xp: number;
}

interface PlanEstudio {
  titulo: string;
  diasDisponibles: number;
  niveles: NivelPlan[];
  materia: string;
}

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyBeA9CT0xAf9HxnBCVY9acktxSj6dudqhc';

export function usePlanEstudio(asignatura: string, nombreAsignatura: string, onActivity?: (tipo: string, texto: string) => void, onToast?: (msg: string, tipo: 'xp' | 'nivel' | 'racha') => void) {
  const STORAGE_KEY = `studyos_plan_${asignatura}`;
  
  const { agregarXP } = useXP(asignatura);
  
  const [plan, setPlan] = useState<PlanEstudio | null>(() => {
    const guardada = localStorage.getItem(STORAGE_KEY);
    if (guardada) {
      try {
        return JSON.parse(guardada);
      } catch {
        return null;
      }
    }
    return null;
  });
  
  const [cargando, setCargando] = useState(false);
  const [nivelActual, setNivelActual] = useState(0);
  const [preguntaActual, setPreguntaActual] = useState(0);
  const [mostrarExplicacion, setMostrarExplicacion] = useState(false);
  const [respuestaSeleccionada, setRespuestaSeleccionada] = useState<number | null>(null);

  useEffect(() => {
    if (plan) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    }
  }, [plan, STORAGE_KEY]);

  const generarPlan = async (diasHastaExamen: number) => {
    setCargando(true);
    
    const numNiveles = diasHastaExamen <= 2 ? 3 : diasHastaExamen <= 5 ? 5 : Math.min(8, diasHastaExamen);
    
    const prompt = `Genera un plan de estudio para ${nombreAsignatura} con ${numNiveles} niveles para ${diasHastaExamen} días hasta el examen.

Para cada nivel proporciona:
- título del tema (string)
- 3-5 conceptos clave (array de strings)
- un ejemplo resuelto简短 (string)
- 3 preguntas de práctica con 4 opciones cada una y respuesta correcta

Responde SOLO con JSON válido, sin markdown:
{
  "titulo": "Plan de Estudio - ${nombreAsignatura}",
  "diasDisponibles": ${diasHastaExamen},
  "materia": "${asignatura}",
  "niveles": [
    {
      "id": 1,
      "titulo": "Tema 1",
      "conceptos": ["concepto1", "concepto2"],
      "ejemplo": "Ejemplo resuelto",
      "preguntas": [
        {"texto": "pregunta", "opciones": ["a","b","c","d"], "correcta": 0}
      ],
      "completado": false,
      "xp": 40
    }
  ]
}`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 4096 }
          })
        }
      );

      const data = await response.json();
      const texto = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      const jsonMatch = texto.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const planData = JSON.parse(jsonMatch[0]);
        setPlan(planData);
        setNivelActual(0);
        setPreguntaActual(0);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setCargando(false);
    }
  };

  const responder = (respuesta: number, esCorrecta: boolean) => {
    if (esCorrecta) {
      agregarXP(RECOMPENSAS.respuesta_correcta);
      onActivity?.('xp', `+${RECOMPENSAS.respuesta_correcta} XP en ${nombreAsignatura}`);
      onToast?.(`+${RECOMPENSAS.respuesta_correcta} XP`, 'xp');
    }
    setRespuestaSeleccionada(respuesta);
    setMostrarExplicacion(true);
  };

  const siguientePregunta = () => {
    const nivel = plan?.niveles[nivelActual];
    if (!nivel) return;

    if (preguntaActual < nivel.preguntas.length - 1) {
      setPreguntaActual(prev => prev + 1);
      setRespuestaSeleccionada(null);
      setMostrarExplicacion(false);
    } else {
      const nuevosNiveles = [...(plan?.niveles || [])];
      nuevosNiveles[nivelActual].completado = true;
      setPlan({ ...plan!, niveles: nuevosNiveles });
      
      agregarXP(RECOMPENSAS.completar_nivel);
      onActivity?.('xp', `+${RECOMPENSAS.completar_nivel} XP por completar nivel ${nivel.id} en ${nombreAsignatura}`);
      onToast?.(`+${RECOMPENSAS.completar_nivel} XP - Nivel completado!`, 'nivel');
      
      if (nivelActual < (plan?.niveles.length || 0) - 1) {
        setNivelActual(prev => prev + 1);
        setPreguntaActual(0);
        setRespuestaSeleccionada(null);
        setMostrarExplicacion(false);
      }
    }
  };

  const resetPlan = () => {
    setPlan(null);
    localStorage.removeItem(STORAGE_KEY);
    setNivelActual(0);
    setPreguntaActual(0);
  };

  const nivelesCompletados = plan?.niveles.filter(n => n.completado).length || 0;
  const xpTotal = plan?.niveles.filter(n => n.completado).reduce((acc, n) => acc + n.xp, 0) || 0;
  const progreso = plan ? Math.round((nivelesCompletados / plan.niveles.length) * 100) : 0;

  return { 
    plan, 
    cargando, 
    generarPlan,
    resetPlan,
    nivelActual, 
    setNivelActual,
    preguntaActual, 
    setPreguntaActual,
    responder,
    mostrarExplicacion,
    setMostrarExplicacion,
    respuestaSeleccionada,
    setRespuestaSeleccionada,
    siguientePregunta,
    nivelesCompletados,
    xpTotal,
    progreso
  };
}