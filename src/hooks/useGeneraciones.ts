import { useState, useEffect } from 'react';

export interface SolicitudGeneracion {
  id: string;
  tipo: 'video' | 'podcast' | 'animacion' | 'artefacto' | 'explicacion';
  titulo: string;
  descripcion: string;
  estado: 'pendiente' | 'procesando' | 'completado' | 'error';
  resultado?: string;
  fecha: number;
}

const STORAGE_KEY = 'studyos_generaciones';

export function useGeneraciones() {
  const [solicitudes, setSolicitudes] = useState<SolicitudGeneracion[]>(() => {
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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(solicitudes));
  }, [solicitudes]);

  const crearSolicitud = async (
    tipo: SolicitudGeneracion['tipo'],
    titulo: string,
    descripcion: string
  ): Promise<SolicitudGeneracion> => {
    const nueva: SolicitudGeneracion = {
      id: Date.now().toString(),
      tipo,
      titulo,
      descripcion,
      estado: 'pendiente',
      fecha: Date.now()
    };

    setSolicitudes(prev => [nueva, ...prev]);
    return nueva;
  };

  const actualizarEstado = (id: string, estado: SolicitudGeneracion['estado'], resultado?: string) => {
    setSolicitudes(prev => prev.map(s => 
      s.id === id ? { ...s, estado, resultado } : s
    ));
  };

  const eliminarSolicitud = (id: string) => {
    setSolicitudes(prev => prev.filter(s => s.id !== id));
  };

  const detectarTipoSolicitud = (mensaje: string): SolicitudGeneracion['tipo'] | null => {
    const msg = mensaje.toLowerCase();
    
    if (msg.includes('video') || msg.includes('genera video') || msg.includes('haz un video') || msg.includes('crea video')) {
      return 'video';
    }
    if (msg.includes('podcast') || msg.includes('genera podcast') || msg.includes('audio') || msg.includes('notebook')) {
      return 'podcast';
    }
    if (msg.includes('animacion') || msg.includes('manim') || msg.includes('visualizar') || msg.includes('animado')) {
      return 'animacion';
    }
    if (msg.includes('artefacto') || msg.includes('interactivo') || msg.includes('componente') || msg.includes('app')) {
      return 'artefacto';
    }
    if (msg.includes('explica') || msg.includes('entender') || msg.includes('profesor')) {
      return 'explicacion';
    }
    
    return null;
  };

  const extraerTituloYDescripcion = (mensaje: string): { titulo: string; descripcion: string } => {
    const sinPrefijo = mensaje
      .replace(/genera (un |una )?video (de |sobre )?/gi, '')
      .replace(/haz (un |una )?video (de |sobre )?/gi, '')
      .replace(/crea (un |una )?podcast (de |sobre )?/gi, '')
      .replace(/genera (un |una )?animacion (de |sobre )?/gi, '')
      .replace(/crea (un |una )?artefacto (de |sobre )?/gi, '')
      .replace(/explica (me )?(el |la |lo )?/gi, '')
      .trim();

    const partes = sinPrefijo.split(/,| de | con | sobre /);
    const titulo = partes[0] || sinPrefijo;
    const descripcion = partes.slice(1).join(', ') || sinPrefijo;

    return { titulo, descripcion: descripcion || titulo };
  };

  return {
    solicitudes,
    solicitudesRecientes: solicitudes.slice(0, 10),
    crearSolicitud,
    actualizarEstado,
    eliminarSolicitud,
    detectarTipoSolicitud,
    extraerTituloYDescripcion
  };
}