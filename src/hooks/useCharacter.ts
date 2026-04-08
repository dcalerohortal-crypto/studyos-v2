import { useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

export interface CharacterStats {
  knowledge: number;
  discipline: number;
  energy: number;
  wealth: number;
}

export interface Habit {
  id: string;
  name: string;
  completedToday: boolean;
  streak: number;
  lastCompleted: string;
}

export interface Trophy {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface Character {
  nombre: string;
  avatar: string;
  titulo: string;
  xpTotal: number;
  nivel: number;
  stats: CharacterStats;
  habits: Habit[];
  trophies: Trophy[];
  ingresosMensuales: number[];
  metaIngresos: number;
  rachaGlobal: number;
}

const AVATARES = [
  { id: 'estudiante', icon: 'user', label: 'Estudiante' },
  { id: 'cientifico', icon: 'flask', label: 'Cientifico' },
  { id: 'deportista', icon: 'soccer', label: 'Deportista' },
  { id: 'artista', icon: 'palette', label: 'Artista' },
  { id: 'musico', icon: 'music', label: 'Musico' },
  { id: 'explorador', icon: 'compass', label: 'Explorador' },
  { id: 'filosofo', icon: 'brain', label: 'Filosofo' },
  { id: 'aventurero', icon: 'mountain', label: 'Aventurero' },
];

const TITULOS_POR_NIVEL: Record<number, string> = {
  1: 'Novato',
  2: 'Aprendiz',
  3: 'Estudiante',
  4: 'Estudio',
  5: 'Avanzado',
  6: 'Experto',
  7: 'Maestro',
  8: 'Veterano',
  9: 'Élite',
  10: 'Leyenda',
  11: 'Címodo',
  12: 'Sabio',
  13: 'Maestro Absolute',
  14: 'Gran Címodo',
  15: 'Archimago',
  16: 'Dominador',
  17: 'Omnisciente',
  18: 'Transcendental',
  19: 'Divino',
  20: 'Infinity',
};

const TROFEOS_INICIALES: Trophy[] = [
  { id: 'first_lesson', name: 'Primera Leccion', description: 'Completa tu primer tema', icon: 'book', unlocked: false },
  { id: 'week_streak', name: 'Semana de Racha', description: '7 dias estudiando', icon: 'fire', unlocked: false },
  { id: 'perfect_exam', name: 'Examen Perfecto', description: 'Saca un 10 en un simulacro', icon: 'star', unlocked: false },
  { id: 'all_subjects', name: 'Polimata', description: 'Estudia todas las asignaturas', icon: 'brain', unlocked: false },
  { id: 'memory_master', name: 'Maestro de Memoria', description: 'Guarda 50 entradas en memoria', icon: 'clipboard', unlocked: false },
  { id: 'early_bird', name: 'Madrugador', description: 'Estudia antes de las 8am', icon: 'sun', unlocked: false },
  { id: 'night_owl', name: 'Buho Nocturno', description: 'Estudia despues de las 10pm', icon: 'moon', unlocked: false },
  { id: 'chat_master', name: 'Conversador', description: 'Chatea 100 veces', icon: 'bot', unlocked: false },
  { id: 'photo_learner', name: 'Visual Learner', description: 'Sube 20 fotos', icon: 'camera', unlocked: false },
  { id: 'consistent', name: 'Constante', description: '14 dias de racha', icon: 'zap', unlocked: false },
];

export function useCharacter() {
  const [character, setCharacter] = useLocalStorage<Character>('studyos_character', {
    nombre: 'Estudiante',
    avatar: 'estudiante',
    titulo: 'Novato',
    xpTotal: 0,
    nivel: 1,
    stats: { knowledge: 10, discipline: 10, energy: 10, wealth: 10 },
    habits: [],
    trophies: TROFEOS_INICIALES,
    ingresosMensuales: [],
    metaIngresos: 100,
    rachaGlobal: 0,
  });

  useEffect(() => {
    const nuevoNivel = Math.floor(character.xpTotal / 300) + 1;
    if (nuevoNivel !== character.nivel) {
      setCharacter(prev => ({
        ...prev,
        nivel: nuevoNivel,
        titulo: TITULOS_POR_NIVEL[nuevoNivel] || 'Novato'
      }));
    }
  }, [character.xpTotal]);

  const actualizarStats = (stat: keyof CharacterStats, valor: number) => {
    setCharacter(prev => ({
      ...prev,
      stats: { ...prev.stats, [stat]: Math.min(100, Math.max(0, valor)) }
    }));
  };

  const agregarHabit = (nombre: string) => {
    setCharacter(prev => ({
      ...prev,
      habits: [...prev.habits, {
        id: Date.now().toString(),
        name: nombre,
        completedToday: false,
        streak: 0,
        lastCompleted: ''
      }]
    }));
  };

  const toggleHabit = (id: string) => {
    setCharacter(prev => ({
      ...prev,
      habits: prev.habits.map(h => {
        if (h.id === id) {
          const hoy = new Date().toDateString();
          const wasCompleted = h.completedToday;
          const newStreak = !wasCompleted ? h.streak + 1 : Math.max(0, h.streak - 1);
          return {
            ...h,
            completedToday: !wasCompleted,
            streak: newStreak,
            lastCompleted: !wasCompleted ? hoy : h.lastCompleted
          };
        }
        return h;
      })
    }));
  };

  const eliminarHabit = (id: string) => {
    setCharacter(prev => ({
      ...prev,
      habits: prev.habits.filter(h => h.id !== id)
    }));
  };

  const desbloquearTrofeo = (id: string) => {
    setCharacter(prev => ({
      ...prev,
      trophies: prev.trophies.map(t => 
        t.id === id && !t.unlocked 
          ? { ...t, unlocked: true, unlockedAt: new Date().toISOString() }
          : t
      )
    }));
  };

  const agregarIngreso = (monto: number) => {
    setCharacter(prev => ({
      ...prev,
      ingresosMensuales: [...prev.ingresosMensuales, monto]
    }));
  };

  const actualizarNombre = (nombre: string) => {
    setCharacter(prev => ({ ...prev, nombre }));
  };

  const actualizarAvatar = (avatar: string) => {
    setCharacter(prev => ({ ...prev, avatar }));
  };

  const actualizarMeta = (meta: number) => {
    setCharacter(prev => ({ ...prev, metaIngresos: meta }));
  };

  const getAvatarIcon = () => {
    const av = AVATARES.find(a => a.id === character.avatar);
    return av?.icon || 'user';
  };

  return {
    character,
    avatares: AVATARES,
    actualizarStats,
    agregarHabit,
    toggleHabit,
    eliminarHabit,
    desbloquearTrofeo,
    agregarIngreso,
    actualizarNombre,
    actualizarAvatar,
    actualizarMeta,
    getAvatarIcon,
  };
}