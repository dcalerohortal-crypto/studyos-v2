export interface Asignatura {
  id: string;
  nombre: string;
  icono: string;
  color: string;
}

export interface XPData {
  xp_total: number;
  nivel: number;
  xp_en_nivel_actual: number;
  racha_dias: number;
  ultimo_dia_estudiado: string | null;
}

export interface NivelRecorrido {
  id: number;
  titulo: string;
  conceptos: string[];
  ejemplo: string;
  preguntas: Pregunta[];
  completado: boolean;
  xp_ganado: number;
}

export interface Pregunta {
  id: number;
  texto: string;
  opciones: string[];
  respuesta_correcta: number;
  explicacion: string;
}

export interface MemoriaEntrada {
  id: string;
  contenido: string;
  titulo: string;
  origen: 'temario' | 'recorrido' | 'chat' | 'simulacro' | 'prediccion';
  fecha: string;
  preview: string;
}

export interface MensajeChat {
  id: string;
  rol: 'user' | 'assistant';
  contenido: string;
  timestamp: string;
}

export interface Examen {
  id: string;
  asignatura: string;
  fecha: string;
  completado: boolean;
}

export interface Tarea {
  id: string;
  titulo: string;
  fecha: string;
  completada: boolean;
  prioridad: 'alta' | 'media' | 'baja';
}

export interface FotoAnalizada {
  id: string;
  imagen: string;
  fecha: string;
  tipo: 'plan' | 'practicar' | 'corregir' | 'explicar';
  resultado: string;
}

export interface PerfilUsuario {
  nombre: string;
  curso: string;
  asignaturas_activas: string[];
}

export interface LifeRPGStats {
  conocimiento: number;
  disciplina: number;
  energia: number;
  social: number;
}