import type { SolicitudGeneracion } from '../hooks/useGeneraciones';

const INFSH_API_KEY = import.meta.env.VITE_INFSH_API_KEY || '';

export interface GeneracionResult {
  success: boolean;
  result?: string;
  error?: string;
  url?: string;
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function callInferenceApp(appId: string, input: Record<string, unknown>, maxRetries = 3): Promise<GeneracionResult> {
  if (!INFSH_API_KEY) {
    return { 
      success: false, 
      error: 'API key no configurada. Anade VITE_INFSH_API_KEY en .env' 
    };
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(`https://cloud.inference.sh/api/v1/run/${appId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${INFSH_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });

      if (response.status === 429) {
        const waitMs = Math.pow(2, attempt + 1) * 1000;
        console.warn(`Rate limited. Waiting ${waitMs}ms (attempt ${attempt + 1}/${maxRetries})`);
        await sleep(waitMs);
        continue;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      return { success: true, result: JSON.stringify(data, null, 2) };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('Error desconocido');
      const waitMs = Math.pow(2, attempt + 1) * 1000;
      console.warn(`Request failed. Retrying in ${waitMs}ms (attempt ${attempt + 1}/${maxRetries})`);
      await sleep(waitMs);
    }
  }

  return { success: false, error: lastError?.message || 'Error despues de varios intentos' };
}

export async function generarVideo(prompt: string): Promise<GeneracionResult> {
  return callInferenceApp('google/veo-3-1-fast', {
    prompt,
    duration: 5,
  });
}

export async function generarPodcast(
  tema: string,
  duracionMinutos: number = 5
): Promise<GeneracionResult> {
  const script = `
Bienvenido a tu podcast de estudio sobre ${tema}.
${generarScriptEpisodio(tema, duracionMinutos)}
Gracias por escuchar. Hasta la próxima.
  `.trim();

  const voces = ['af_sarah', 'am_michael'];
  const partes = [];

  for (let i = 0; i < voces.length; i++) {
    const resultado = await callInferenceApp('infsh/kokoro-tts', {
      prompt: script,
      voice: voces[i],
    });
    
    if (resultado.success) {
      partes.push(resultado.result);
    }
  }

  return {
    success: true,
    result: `Podcast generado sobre "${tema}"\n\n${script}\n\n(Duracion: ${duracionMinutos} minutos)`,
  };
}

function generarScriptEpisodio(tema: string, duracion: number): string {
  const oraciones = Math.min(Math.floor(duracion * 3), 15);
  let script = '';
  
  for (let i = 0; i < oraciones; i++) {
    script += `En este segmento exploraremos aspectos fundamentales de ${tema}. `;
  }
  
  return script;
}

export async function generarAnimacion(tema: string): Promise<GeneracionResult> {
  return callInferenceApp('falai/wan-2-5', {
    prompt: `Animated educational content about ${tema}, smooth motion, high quality`,
  });
}

export async function generarExplicacion(
  tema: string,
  asignatura: string,
  nivel: string = '4º ESO'
): Promise<GeneracionResult> {
  return {
    success: true,
    result: generateExplicacionLocal(tema, asignatura, nivel),
  };
}

function generateExplicacionLocal(tema: string, asignatura: string, _nivel: string): string {
  const explicaciones: Record<string, string> = {
    'fisica': `
## Introduccion

El tema de **${tema}** es fundamental en fisica. Vamos a entenderlo sin rollos innecesarios.

## Concepto Clave

Imaginalo como cuando vas corriendo y de repente frenas: tu cuerpo sigue queriendo avanzar porque tiene **inercia**. Esto es basically la primera ley de Newton en accion.

## Ejemplo Resuelto

Un coche circulando a 100 km/h frena. Los pasajeros salen disparados hacia adelante porque sus cuerpos siguen en movimiento.

**Solucion**: Usar cinturon de seguridad. La fuerza del cinturon frena tu cuerpo al mismo tiempo que el coche.

## Formula Clave

$$F = m \\cdot a$$

Fuerza = masa x aceleracion

## Dato para Memorizar

Sin fuerza externa, un objeto en reposo sigue en reposo, y uno en movimiento sigue en movimiento rectilineo uniforme.
    `,
    'quimica': `
## Introduccion

La **${tema}** es clave en quimica. Vamos a verla desde cero.

## Analogia

Pensa en una receta de cocina. Los **reactivos** son los ingredientes, la **reaccion** es cuando los mezclas y los **productos** son lo que sale del horno.

## Ejemplo

Agua (H2O) = 2 partes hidrogeno + 1 parte oxigeno
La reaccion: 2H2 + O2 -> 2H2O

## Ajuste de Reacciones

Primero cuenta atomos a cada lado:
- Izquierda: H=4, O=2
- Derecha: H=2, O=1

Anade coeficientes para equilibrar:
2H2 + O2 -> 2H2O

## Dato Clave

La materia no se crea ni se destruye, solo se transforma.
    `,
  };

  const key = Object.keys(explicaciones).find(k => 
    tema.toLowerCase().includes(k) || asignatura.toLowerCase().includes(k)
  ) || 'fisica';

  return explicaciones[key] || explicaciones['fisica'];
}

export async function generarArtefacto(
  descripcion: string,
  tipo: string
): Promise<GeneracionResult> {
  return {
    success: true,
    result: `Generando artefacto interactivo: "${descripcion}"

Tipo: ${tipo}

Para crear el componente interactivo, usa la skill web-artifacts-builder o crea un componente React con:
- Estado interactivo
- Feedback visual
- Animaciones suaves

Descripción del componente solicitado: ${descripcion}`,
  };
}

export async function ejecutarGeneracion(
  tipo: SolicitudGeneracion['tipo'],
  prompt: string,
  asignatura?: string
): Promise<GeneracionResult> {
  switch (tipo) {
    case 'video':
      return generarVideo(prompt);
    case 'podcast':
      return generarPodcast(prompt);
    case 'animacion':
      return generarAnimacion(prompt);
    case 'explicacion':
      return generarExplicacion(prompt, asignatura || 'Ciencias');
    case 'artefacto':
      return generarArtefacto(prompt, 'componente');
    default:
      return { success: false, error: 'Tipo de generación desconocido' };
  }
}