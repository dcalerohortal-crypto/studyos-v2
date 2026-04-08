const PAPERCLIP_API = 'http://localhost:3100/api';

export interface Tarea {
  id: string;
  titulo: string;
  estado: string;
  prioridad: string;
  fecha_creacion: string;
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

export interface GmailMessage {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
}

export interface AgentResponse {
  success: boolean;
  data?: unknown;
  error?: string;
}

async function fetchAPI(endpoint: string, options?: RequestInit): Promise<AgentResponse> {
  try {
    const response = await fetch(`${PAPERCLIP_API}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, data };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Error desconocido';
    return { success: false, error };
  }
}

export async function getTareas(): Promise<AgentResponse> {
  return fetchAPI('/issues?state=open');
}

export async function getTareasRecientes(limite: number = 10): Promise<AgentResponse> {
  return fetchAPI(`/issues?limit=${limite}&sort=created_desc`);
}

export async function getRoutines(): Promise<AgentResponse> {
  return fetchAPI('/routines');
}

export async function ejecutarRoutine(id: string, input?: Record<string, unknown>): Promise<AgentResponse> {
  return fetchAPI(`/routines/${id}/run`, {
    method: 'POST',
    body: JSON.stringify({ input }),
  });
}

export async function getRoutineRuns(id: string): Promise<AgentResponse> {
  return fetchAPI(`/routines/${id}/runs`);
}

export async function crearTarea(titulo: string, descripcion?: string): Promise<AgentResponse> {
  return fetchAPI('/issues', {
    method: 'POST',
    body: JSON.stringify({
      title: titulo,
      description: descripcion || '',
      labels: [],
    }),
  });
}

export async function buscarEmails(query: string): Promise<AgentResponse> {
  return fetchAPI('/plugins/tools/execute', {
    method: 'POST',
    body: JSON.stringify({
      tool: 'gmail-search',
      query,
    }),
  });
}

export async function obtenerResumenEmails(ultimos: number = 5): Promise<AgentResponse> {
  return fetchAPI('/plugins/tools/execute', {
    method: 'POST',
    body: JSON.stringify({
      tool: 'gmail-summary',
      count: ultimos,
    }),
  });
}

export async function ejecutarComandoNatural(comando: string): Promise<AgentResponse> {
  return fetchAPI('/plugins/tools/execute', {
    method: 'POST',
    body: JSON.stringify({
      tool: 'natural-command',
      command: comando,
    }),
  });
}

export function parseCommand(comando: string): { accion: string; objetivo: string; parametros: string } {
  const palabras = comando.toLowerCase().split(' ');
  
  let accion = 'consultar';
  let objetivo = 'tareas';
  let parametros = '';

  if (palabras.some(p => p.includes('email') || p.includes('gmail') || p.includes('correo'))) {
    objetivo = 'emails';
  }
  if (palabras.some(p => p.includes('tarea') || p.includes('task') || p.includes('todo'))) {
    objetivo = 'tareas';
  }
  if (palabras.some(p => p.includes('routine') || p.includes('rutina') || p.includes('ejecuta'))) {
    accion = 'ejecutar';
  }
  if (palabras.some(p => p.includes('crea') || p.includes('nueva') || p.includes('nuevo'))) {
    accion = 'crear';
  }
  if (palabras.some(p => p.includes('resumen') || p.includes('informe') || p.includes('últimos'))) {
    accion = 'resumen';
  }

  const idxParam = palabras.findIndex(p => p.includes('de') || p.includes('los') || p.includes('las'));
  if (idxParam > 0) {
    parametros = palabras.slice(idxParam + 1).join(' ');
  }

  return { accion, objetivo, parametros };
}

export async function processNaturalCommand(comando: string): Promise<AgentResponse> {
  const { accion, objetivo, parametros } = parseCommand(comando);

  switch (true) {
    case objetivo === 'emails' && accion === 'resumen':
      const ultimos = parseInt(parametros) || 5;
      return obtenerResumenEmails(ultimos);
    
    case objetivo === 'emails':
      return buscarEmails(parametros || 'recientes');
    
    case objetivo === 'tareas' && accion === 'consultar':
      return getTareasRecientes();
    
    case objetivo === 'tareas' && accion === 'crear':
      return crearTarea(parametros);
    
    default:
      return { success: false, error: `No entiendo: "${comando}". Prueba: "dame un resumen de mis últimos emails" o "muestra mis tareas pendientes"` };
  }
}