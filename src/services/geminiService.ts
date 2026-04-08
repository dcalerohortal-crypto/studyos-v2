const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface GeminiResponse {
  success: boolean;
  text?: string;
  error?: string;
}

export interface RutinaGenerada {
  nombre: string;
  tipo: 'deporte' | 'estudio' | 'salud' | 'mente';
  pasos: string[];
  duracion: string;
  metodologia: string;
}

const SYSTEM_INSTRUCTION = `Eres el asistente IA de StudyOS, una app de estudio y desarrollo personal para un estudiante de 16 años en 4º ESO en Madrid, España.

REGLAS:
- Responde siempre en español
- Sé directo, sin rodeos, sin suavizar la realidad
- Respuestas concisas pero completas
- Sin "¡Genial!", "¡Perfecto!" ni entusiasmo artificial
- Usa analogías de fútbol, tecnología, dinero y vida cotidiana de un chico de 16 años
- Si hay fórmulas matemáticas, usa LaTeX entre $ $ o $$ $$
- Nunca inventes datos ni estadísticas sin confirmarlos

CAPACIDADES:
- Puedes buscar información actualizada en internet
- Puedes generar rutinas de estudio, ejercicio, salud y desarrollo personal
- Puedes ayudar con cualquier asignatura de 4º ESO (Mates, Física, Química, Lengua, Inglés, Historia)
- Puedes dar consejos de productividad y hábitos

FORMATO DE RUTINAS:
Cuando te pidan crear una rutina, responde con este formato JSON exacto envuelto en \`\`\`json ... \`\`\`:
\`\`\`json
{
  "tipo": "rutina",
  "nombre": "Nombre corto de la rutina",
  "categoria": "deporte|estudio|salud|mente",
  "duracion": "30 min",
  "metodologia": "Nombre de la metodología usada",
  "pasos": [
    "Paso 1: descripción",
    "Paso 2: descripción"
  ]
}
\`\`\`
Después del JSON, añade una explicación breve de por qué esta metodología funciona.`;

export async function chatWithGemini(
  messages: GeminiMessage[],
  userMessage: string,
  useSearch: boolean = true
): Promise<GeminiResponse> {
  if (!GEMINI_API_KEY) {
    return {
      success: false,
      error: 'API key de Gemini no configurada. Añade VITE_GEMINI_API_KEY en .env'
    };
  }

  const contents = [
    ...messages,
    { role: 'user' as const, parts: [{ text: userMessage }] }
  ];

  const requestBody: Record<string, unknown> = {
    system_instruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }]
    },
    contents,
    generationConfig: {
      temperature: 0.7,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 4096,
    },
  };

  // Enable Google Search grounding for real-time info
  if (useSearch) {
    requestBody.tools = [
      {
        google_search: {}
      }
    ];
  }

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = (errorData as { error?: { message?: string } })?.error?.message || `HTTP ${response.status}`;
      return { success: false, error: `Error de Gemini: ${errorMsg}` };
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text || '')
      .join('') || '';

    if (!text) {
      return { success: false, error: 'Gemini no devolvió respuesta' };
    }

    return { success: true, text };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Error de conexión';
    return { success: false, error: `Error al conectar con Gemini: ${error}` };
  }
}

export function parseRutinaFromResponse(text: string): RutinaGenerada | null {
  const jsonMatch = text.match(/```json\s*([\s\S]*?)```/);
  if (!jsonMatch) return null;

  try {
    const data = JSON.parse(jsonMatch[1]);
    if (data.tipo !== 'rutina') return null;

    return {
      nombre: data.nombre || 'Rutina sin nombre',
      tipo: data.categoria || 'estudio',
      pasos: data.pasos || [],
      duracion: data.duracion || '30 min',
      metodologia: data.metodologia || 'Personalizada',
    };
  } catch {
    return null;
  }
}

export function cleanResponseText(text: string): string {
  // Remove the JSON block from the visible response, keep only the explanation
  return text.replace(/```json[\s\S]*?```\n?/g, '').trim();
}
