const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyBeA9CT0xAf9HxnBCVY9acktxSj6dudqhc';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export interface PreguntaIA {
  pregunta: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  tema: string;
}

async function callGemini(prompt: string): Promise<string> {
  const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4000,
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

export async function generarPreguntasConIA(
  asignatura: string,
  tema: string,
  numPreguntas: number = 10,
  nivel: string = '4º ESO'
): Promise<PreguntaIA[]> {
  const prompt = `Genera ${numPreguntas} preguntas de examen tipo test para ${asignatura}${tema ? ` sobre ${tema}` : ''} para ${nivel}.
  
Cada pregunta debe tener:
- 4 opciones (A, B, C, D)
- La respuesta correcta
- Una explicación breve de por qué es correcta

Devuelve el resultado en formato JSON exacto, sin texto adicional:

[
  {
    "pregunta": "Texto de la pregunta...",
    "opciones": ["A) Opción 1", "B) Opción 2", "C) Opción 3", "D) Opción 4"],
    "correcta": 0,
    "explicacion": "Explicación de la respuesta correcta...",
    "tema": "Tema al que pertenece"
  }
]

Solo devuelve el JSON, sin markdown ni texto extra.`;

  const respuesta = await callGemini(prompt);
  
  try {
    const match = respuesta.match(/\[[\s\S]*\]/);
    if (match) {
      const preguntas = JSON.parse(match[0]);
      return preguntas.map((p: any) => ({
        pregunta: p.pregunta,
        opciones: p.opciones,
        correcta: p.correcta,
        explicacion: p.explicacion,
        tema: p.tema || tema
      }));
    }
  } catch (e) {
    console.error('Error parsing JSON:', e);
  }

  return generarPreguntasFallback(asignatura, tema, numPreguntas);
}

function generarPreguntasFallback(asignatura: string, _tema: string, num: number): PreguntaIA[] {
  const temasPorAsignatura: Record<string, string[]> = {
    'fyq': ['Leyes de Newton', 'Modelo atómico', 'Enlace químico', 'Reacciones químicas', 'Movimiento'],
    'biologia': ['Célula', 'Genética', 'Evolución', 'Sistemas del cuerpo', 'Nutrición'],
    'historia': ['Siglo XIX', 'Guerra Civil', 'Franquismo', 'Democracia', 'Segunda Guerra Mundial'],
    'matematicas': ['Polinomios', 'Ecuaciones', 'Funciones', 'Geometría', 'Trigonometría'],
    'lengua': ['Literatura siglo XX', 'Gramática', 'Sintaxis', 'Texto argumentativo', 'Poética'],
    'ingles': ['Past tenses', 'Conditionals', 'Passive voice', 'Vocabulary', 'Reading comprehension']
  };

  const temas = temasPorAsignatura[asignatura] || ['Tema general'];
  
  return Array.from({ length: num }, (_, i) => ({
    pregunta: `Pregunta ${i + 1} sobre ${temas[i % temas.length]} en ${asignatura}`,
    opciones: [
      `A) Primera opción sobre ${temas[i % temas.length]}`,
      `B) Segunda opción sobre ${temas[i % temas.length]}`,
      `C) Tercera opción sobre ${temas[i % temas.length]}`,
      `D) Cuarta opción sobre ${temas[i % temas.length]}`
    ],
    correcta: Math.floor(Math.random() * 4),
    explicacion: `La respuesta correcta es la opción ${['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)]} porque es la que mejor responde a la pregunta sobre ${temas[i % temas.length]}.`,
    tema: temas[i % temas.length]
  }));
}