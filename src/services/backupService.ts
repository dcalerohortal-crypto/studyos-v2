const STORAGE_KEYS = [
  'studyos_perfil',
  'studyos_xp_fyq',
  'studyos_xp_biologia',
  'studyos_xp_historia',
  'studyos_xp_matematicas',
  'studyos_xp_lengua',
  'studyos_xp_ingles',
  'studyos_chat_fyq',
  'studyos_chat_biologia',
  'studyos_chat_historia',
  'studyos_chat_matematicas',
  'studyos_chat_lengua',
  'studyos_chat_ingles',
  'studyos_fotos_fyq',
  'studyos_fotos_biologia',
  'studyos_fotos_historia',
  'studyos_fotos_matematicas',
  'studyos_fotos_lengua',
  'studyos_fotos_ingles',
  'studyos_memoria_fyq',
  'studyos_memoria_biologia',
  'studyos_memoria_historia',
  'studyos_memoria_matematicas',
  'studyos_memoria_lengua',
  'studyos_memoria_ingles',
  'studyos_plan_fyq',
  'studyos_plan_biologia',
  'studyos_plan_historia',
  'studyos_plan_matematicas',
  'studyos_plan_lengua',
  'studyos_plan_ingles',
  'studyos_simulacros',
  'studyos_calendario',
  'studyos_actividades',
  'studyos_logros',
];

export interface ExportData {
  version: string;
  fecha: number;
  perfil: unknown;
  cuadernos: Record<string, {
    xp: unknown;
    chat: unknown;
    fotos: unknown;
    memoria: unknown;
    plan: unknown;
  }>;
  simulacros: unknown;
  calendario: unknown;
  actividades: unknown;
  logros: unknown;
}

export function exportarDatos(): string {
  const data: ExportData = {
    version: '1.0.0',
    fecha: Date.now(),
    perfil: null,
    cuadernos: {},
    simulacros: null,
    calendario: null,
    actividades: null,
    logros: null,
  };

  const perfil = localStorage.getItem('studyos_perfil');
  if (perfil) data.perfil = JSON.parse(perfil);

  const asignaturas = ['fyq', 'biologia', 'historia', 'matematicas', 'lengua', 'ingles'];
  
  asignaturas.forEach(asig => {
    data.cuadernos[asig] = {
      xp: JSON.parse(localStorage.getItem(`studyos_xp_${asig}`) || 'null'),
      chat: JSON.parse(localStorage.getItem(`studyos_chat_${asig}`) || 'null'),
      fotos: JSON.parse(localStorage.getItem(`studyos_fotos_${asig}`) || 'null'),
      memoria: JSON.parse(localStorage.getItem(`studyos_memoria_${asig}`) || 'null'),
      plan: JSON.parse(localStorage.getItem(`studyos_plan_${asig}`) || 'null'),
    };
  });

  data.simulacros = JSON.parse(localStorage.getItem('studyos_simulacros') || 'null');
  data.calendario = JSON.parse(localStorage.getItem('studyos_calendario') || 'null');
  data.actividades = JSON.parse(localStorage.getItem('studyos_actividades') || 'null');
  data.logros = JSON.parse(localStorage.getItem('studyos_logros') || 'null');

  return JSON.stringify(data, null, 2);
}

export function descargarArchivo(data: string, nombre: string = 'studyos-backup.json') {
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importarDatos(jsonString: string): { success: boolean; mensaje: string } {
  try {
    const data: ExportData = JSON.parse(jsonString);

    if (!data.version) {
      throw new Error('Archivo no válido');
    }

    if (data.perfil) {
      localStorage.setItem('studyos_perfil', JSON.stringify(data.perfil));
    }

    if (data.cuadernos) {
      Object.entries(data.cuadernos).forEach(([asig, contenidos]) => {
        if (contenidos.xp) localStorage.setItem(`studyos_xp_${asig}`, JSON.stringify(contenidos.xp));
        if (contenidos.chat) localStorage.setItem(`studyos_chat_${asig}`, JSON.stringify(contenidos.chat));
        if (contenidos.fotos) localStorage.setItem(`studyos_fotos_${asig}`, JSON.stringify(contenidos.fotos));
        if (contenidos.memoria) localStorage.setItem(`studyos_memoria_${asig}`, JSON.stringify(contenidos.memoria));
        if (contenidos.plan) localStorage.setItem(`studyos_plan_${asig}`, JSON.stringify(contenidos.plan));
      });
    }

    if (data.simulacros) {
      localStorage.setItem('studyos_simulacros', JSON.stringify(data.simulacros));
    }

    if (data.calendario) {
      localStorage.setItem('studyos_calendario', JSON.stringify(data.calendario));
    }

    if (data.actividades) {
      localStorage.setItem('studyos_actividades', JSON.stringify(data.actividades));
    }

    if (data.logros) {
      localStorage.setItem('studyos_logros', JSON.stringify(data.logros));
    }

    return { 
      success: true, 
      mensaje: `Datos importados correctamente - Fecha del backup: ${new Date(data.fecha).toLocaleDateString('es-ES')}` 
    };
  } catch (error) {
    return { 
      success: false, 
      mensaje: `Error al importar: ${error instanceof Error ? error.message : 'Archivo corrupto'}` 
    };
  }
}

export function borrarTodo(): void {
  STORAGE_KEYS.forEach(key => localStorage.removeItem(key));
  window.location.reload();
}