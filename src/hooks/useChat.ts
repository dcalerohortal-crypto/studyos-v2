import { useState, useEffect } from 'react';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyBeA9HxnBCVY9acktxSj6dudqhc';

export interface Mensaje {
  id: string;
  rol: 'user' | 'assistant';
  contenido: string;
  timestamp: number;
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string, options: RequestInit, maxRetries = 3): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      if (response.status === 429) {
        const waitMs = Math.pow(2, attempt + 1) * 1000;
        console.warn(`Rate limited. Waiting ${waitMs}ms (attempt ${attempt + 1}/${maxRetries})`);
        await sleep(waitMs);
        continue;
      }

      return response;
    } catch (error) {
      lastError = error as Error;
      const waitMs = Math.pow(2, attempt + 1) * 1000;
      console.warn(`Request failed. Retrying in ${waitMs}ms (attempt ${attempt + 1}/${maxRetries})`);
      await sleep(waitMs);
    }
  }

  throw lastError || new Error('Request failed after retries');
}

export function useChat(asignatura: string, nombreAsignatura: string) {
  const STORAGE_KEY = `studyos_chat_${asignatura}`;
  
  const [mensajes, setMensajes] = useState<Mensaje[]>(() => {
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
  
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mensajes));
  }, [mensajes, STORAGE_KEY]);

  const agregarAMemoria = (contenido: string, titulo: string) => {
    const memoriaKey = `studyos_memoria_${asignatura}`;
    const guardada = localStorage.getItem(memoriaKey);
    let entradas: any[] = [];
    if (guardada) {
      try { entradas = JSON.parse(guardada); } catch {}
    }
    entradas.unshift({
      id: Date.now().toString(),
      titulo,
      contenido,
      origen: 'chat',
      fecha: Date.now(),
      preview: contenido.slice(0, 100) + (contenido.length > 100 ? '...' : '')
    });
    if (entradas.length > 200) entradas = entradas.slice(0, 200);
    localStorage.setItem(memoriaKey, JSON.stringify(entradas));
  };

  const systemPrompt = `Eres un tutor de ${nombreAsignatura} para un estudiante de ESO/Bachillerato español. 
Se directo, sin rodeos. Usa analogias del mundo real (futbol, tecnologia, videojuegos). 
Si hay formulas matematicas, escribelas en LaTeX entre $ $. 
Ayuda con dudas, explicaciones, ejercicios y resumenes.`;

  const enviarMensaje = async (contenido: string) => {
    const nuevoMensaje: Mensaje = {
      id: Date.now().toString(),
      rol: 'user',
      contenido,
      timestamp: Date.now()
    };

    setMensajes(prev => [...prev, nuevoMensaje]);
    setCargando(true);

    try {
      const contexto = mensajes.slice(-10).map(m => 
        `${m.rol === 'user' ? 'Usuario' : 'Tutor'}: ${m.contenido}`
      ).join('\n');

      const prompt = `Contexto de la conversacion:
${contexto}

Usuario pregunta: ${contenido}

Responde como tutor de ${nombreAsignatura}. Se util y directo.`;

      const response = await fetchWithRetry(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
            generationConfig: {
              temperature: 0.9,
              maxOutputTokens: 2048,
            }
          })
        }
      );

      const data = await response.json();
      const respuesta = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Lo siento, no pude generar una respuesta.';

      const mensajeIA: Mensaje = {
        id: (Date.now() + 1).toString(),
        rol: 'assistant',
        contenido: respuesta,
        timestamp: Date.now()
      };

      setMensajes(prev => [...prev, mensajeIA]);
    } catch (error) {
      console.error('Error after retries:', error);
      const errorMsg: Mensaje = {
        id: (Date.now() + 1).toString(),
        rol: 'assistant',
        contenido: 'Error de conexion despues de varios intentos. Intenta mas tarde.',
        timestamp: Date.now()
      };
      setMensajes(prev => [...prev, errorMsg]);
    } finally {
      setCargando(false);
    }
  };

  const limpiarChat = () => setMensajes([]);

  return { mensajes, cargando, enviarMensaje, limpiarChat, agregarAMemoria };
}
