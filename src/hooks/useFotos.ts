import { useState, useEffect } from 'react';

export interface FotoProcesada {
  id: string;
  tipo: 'plan' | 'practicar' | 'corregir' | 'explicar';
  imagen: string;
  resultado: string;
  fecha: number;
}

export function useFotos(asignatura: string, nombreAsignatura: string) {
  const STORAGE_KEY = `studyos_fotos_${asignatura}`;
  
  const [fotos, setFotos] = useState<FotoProcesada[]>(() => {
    const guardadas = localStorage.getItem(STORAGE_KEY);
    if (guardadas) {
      try {
        return JSON.parse(guardadas);
      } catch {
        return [];
      }
    }
    return [];
  });
  
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fotos));
  }, [fotos, STORAGE_KEY]);

  const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyBeA9CT0xAf9HxnBCVY9acktxSj6dudqhc';

  const procesarFoto = async (imagenBase64: string, tipo: 'plan' | 'practicar' | 'corregir' | 'explicar') => {
    setProcesando(true);

    const prompts: Record<string, string> = {
      plan: `Analiza esta imagen de apuntes/temario de ${nombreAsignatura}. 
Identifica los temas principales y dime cómo se podrían integrar en un plan de estudio.
Responde de forma estructurada con: Temas identificados, Nivel del contenido, Sugerencias de estudio.`,

      practicar: `Genera 5 preguntas de práctica sobre el contenido de esta imagen de ${nombreAsignatura}. 
Incluye las respuestas correctas al final.
Formato:
1. [pregunta]
2. [pregunta]
3. [pregunta]
4. [pregunta]
5. [pregunta]
---
RESPUESTAS: 1) [resp], 2) [resp], etc.`,

      corregir: `Analiza esta imagen que parece ser un ejercicio o solución de ${nombreAsignatura}. 
Evalúa si está bien o mal. Si está mal, indica el error y cómo corregirlo paso a paso.
Si está bien, explica qué se ha hecho bien.
Estructura: Veredicto | Qué está bien | Qué está mal (si aplica) | Corrección`,

      explicar: `Explica el contenido de esta imagen de ${nombreAsignatura} como si fueras un tutor.
Usa:
- Explicación clara (2-3 frases)
- Analogía del mundo real (fútbol, tecnología, videojuegos)
- Ejemplo práctico
- Si hay fórmulas, escríbelas claramente`
    };

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompts[tipo] },
                { inlineData: { mimeType: 'image/jpeg', data: imagenBase64.split(',')[1] } }
              ]
            }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
          })
        }
      );

      const data = await response.json();
      const resultado = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No se pudo procesar la imagen.';

      const nuevaFoto: FotoProcesada = {
        id: Date.now().toString(),
        tipo,
        imagen: imagenBase64,
        resultado,
        fecha: Date.now()
      };

      setFotos(prev => [nuevaFoto, ...prev]);
      return resultado;
    } catch (error) {
      console.error('Error:', error);
      return 'Error al procesar la imagen.';
    } finally {
      setProcesando(false);
    }
  };

  const eliminarFoto = (id: string) => {
    setFotos(prev => prev.filter(f => f.id !== id));
  };

  return { fotos, procesando, procesarFoto, eliminarFoto };
}