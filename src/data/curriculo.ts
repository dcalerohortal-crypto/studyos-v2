import type { Asignatura } from '../types';

export const ASIGNATURAS_4_ESO: Asignatura[] = [
  { id: 'fyq', nombre: 'Física y Química', icono: 'flask', color: '#3B82F6' },
  { id: 'biologia', nombre: 'Biología y Geología', icono: 'leaf', color: '#10B981' },
  { id: 'historia', nombre: 'Historia', icono: 'book-open', color: '#F59E0B' },
  { id: 'matematicas', nombre: 'Matemáticas', icono: 'calculator', color: '#8B5CF6' },
  { id: 'lengua', nombre: 'Lengua', icono: 'pen-tool', color: '#EF4444' },
  { id: 'ingles', nombre: 'Inglés', icono: 'globe', color: '#06B6D4' },
];

export const CURRICULO_4_ESO: Record<string, any> = {
  'fyq': {
    nombre: 'Física y Química',
    bloques: [
      {
        id: 'A',
        titulo: 'Método científico',
        temas: ['Variables e hipótesis', 'Diseño experimental', 'Análisis de datos']
      },
      {
        id: 'B',
        titulo: 'La materia',
        temas: ['Modelos atómicos (Dalton, Thomson, Rutherford, Bohr)', 'Partículas subatómicas', 'Tabla periódica', 'Enlace iónico, covalente y metálico', 'Formulación inorgánica', 'Disoluciones', 'Gases']
      },
      {
        id: 'C',
        titulo: 'Las reacciones químicas',
        temas: ['Ajuste de ecuaciones', 'Estequiometría', 'El mol', 'Combustión', 'Neutralización ácido-base']
      },
      {
        id: 'D',
        titulo: 'Movimiento y fuerzas',
        temas: ['Movimiento rectilíneo', 'Gráficas posición-tiempo', 'Fuerzas', 'Trabajo y energía']
      }
    ]
  },
  'biologia': {
    nombre: 'Biología y Geología',
    bloques: [
      { id: 'I', titulo: 'El método científico en biología', temas: ['Investigación biológica'] },
      { id: 'II', titulo: 'Geología', temas: ['Relieve', 'Tectónica de placas', 'Riesgos geológicos', 'Estratigrafía'] },
      { id: 'III', titulo: 'La célula', temas: ['Ciclo celular', 'Mitosis', 'Meiosis'] },
      { id: 'IV', titulo: 'Genética', temas: ['ADN', 'Herencia mendeliana', 'Mutaciones', 'Evolución'] },
      { id: 'V', titulo: 'La Tierra en el universo', temas: ['Sistema solar', 'Origen del universo'] }
    ]
  },
  'historia': {
    nombre: 'Historia',
    bloques: [
      { id: '1', titulo: 'El siglo XIX', temas: ['Crisis del Antiguo Régimen', 'Liberalismo', 'Nacionalismos'] },
      { id: '2', titulo: 'España en el siglo XX', temas: ['Restauración', 'Dictadura de Primo de Rivera', 'Segunda República', 'Guerra Civil', 'Franquismo'] },
      { id: '3', titulo: 'El mundo contemporáneo', temas: ['Guerras mundiales', 'Guerra Fría', 'Descolonización', 'Unión Europea', 'Globalización'] }
    ]
  },
  'matematicas': {
    nombre: 'Matemáticas',
    bloques: [
      { id: '1', titulo: 'Números y álgebra', temas: ['Potencias', 'Ecuaciones de segundo grado', 'Sistemas de ecuaciones'] },
      { id: '2', titulo: 'Funciones', temas: ['Funciones lineales', 'Funciones cuadráticas', 'Representación gráfica'] },
      { id: '3', titulo: 'Geometría', temas: ['Vectores', 'Ecuaciones de la recta', 'Distancias'] },
      { id: '4', titulo: 'Estadística y probabilidad', temas: ['Diagramas', 'Parámetros estadísticos', 'Probabilidad simple'] }
    ]
  },
  'lengua': {
    nombre: 'Lengua',
    bloques: [
      { id: 'literatura', titulo: 'Literatura', temas: ['Generaciones literarias', 'Movimientos del siglo XX', 'Autores principales'] },
      { id: 'gramatica', titulo: 'Gramática', temas: ['Sintaxis de la oración compuesta', 'Morfología'] },
      { id: 'comunicacion', titulo: 'Comunicación', tipos: ['Texto argumentativo', 'Texto expositivo', 'Texto literaryario'] }
    ]
  },
  'ingles': {
    nombre: 'Inglés',
    bloques: [
      { id: 'grammar', titulo: 'Grammar', temas: ['Tiempos verbales', 'Condicionales', 'Pasiva', 'Reported speech'] },
      { id: 'vocabulary', titulo: 'Vocabulary', temas: ['Educación', 'Trabajo', 'Tecnología', 'Medio ambiente'] },
      { id: 'skills', titulo: 'Skills', temas: ['Reading', 'Listening', 'Writing', 'Speaking'] }
    ]
  }
};

export const CURSOS = ['1º ESO', '2º ESO', '3º ESO', '4º ESO', '1º Bachillerato', '2º Bachillerato'];

export const TABLA_NIVELES: Record<number, string> = {
  1: 'Principiante',
  3: 'Estudiante',
  5: 'Avanzado',
  8: 'Experto',
  12: 'Maestro'
};

export const getNombreNivel = (nivel: number): string => {
  const niveles = Object.entries(TABLA_NIVELES).sort((a, b) => parseInt(b[0]) - parseInt(a[0]));
  for (const [min, nombre] of niveles) {
    if (nivel >= parseInt(min)) return nombre;
  }
  return 'Principiante';
};

export const XP_POR_NIVEL = 300;

export const RECOMPENSAS_XP = {
  completar_nivel: 40,
  respuesta_correcta: 10,
  respuesta_incorrecta: 0,
  completar_plan: 150,
  simulacro_7_8: 80,
  simulacro_9_10: 150,
  racha_3_dias: 50,
  racha_7_dias: 120,
  racha_14_dias: 250
};