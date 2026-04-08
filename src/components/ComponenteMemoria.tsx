import { useState } from 'react';
import { useMemoria } from '../hooks/useMemoria';
import { Icons } from '../icons';

interface MemoriaProps {
  asignatura: string;
}

export function ComponenteMemoria({ asignatura }: MemoriaProps) {
  const { entradas, busqueda, setBusqueda, filtroOrigen, setFiltroOrigen, eliminarEntrada } = useMemoria(asignatura);

  const origenes = [
    { id: 'todos', label: 'Todos' },
    { id: 'temario', label: 'Temario' },
    { id: 'recorrido', label: 'Recorrido' },
    { id: 'chat', label: 'Chat' },
    { id: 'simulacro', label: 'Simulacro' },
    { id: 'prediccion', label: 'Prediccion' },
  ];

  const getColorOrigen = (origen: string) => {
    const colores: Record<string, string> = {
      temario: '#3B82F6',
      recorrido: '#10B981',
      chat: '#8B5CF6',
      simulacro: '#F59E0B',
      prediccion: '#EF4444'
    };
    return colores[origen] || '#64748B';
  };

  const formatearFecha = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const [entradaExpandida, setEntradaExpandida] = useState<string | null>(null);

  return (
    <div className="memoria-component">
      <div className="memoria-busqueda">
        <input type="text" placeholder="Buscar en memoria..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="busqueda-input" />
      </div>

      <div className="memoria-filtros">
        {origenes.map(origen => (
          <button key={origen.id} className={`filtro-btn ${filtroOrigen === origen.id ? 'active' : ''}`} onClick={() => setFiltroOrigen(origen.id)}>
            {origen.label}
          </button>
        ))}
      </div>

      <div className="memoria-entradas">
        {entradas.length === 0 ? (
          <div className="memoria-empty">
            <span>{Icons.brain}</span>
            <h3>Tu memoria esta vacia</h3>
            <p>Los conceptos importantes se guardaran automaticamente</p>
          </div>
        ) : (
          entradas.map(entrada => (
            <div key={entrada.id} className={`entrada-card ${entradaExpandida === entrada.id ? 'expanded' : ''}`}>
              <div className="entrada-header" onClick={() => setEntradaExpandida(entradaExpandida === entrada.id ? null : entrada.id)}>
                <div className="entrada-info">
                  <span className="entrada-origen" style={{ background: getColorOrigen(entrada.origen) }}>{entrada.origen}</span>
                  <span className="entrada-titulo">{entrada.titulo}</span>
                </div>
                <div className="entrada-meta">
                  <span className="entrada-fecha">{formatearFecha(entrada.fecha)}</span>
                  <span className="entrada-expand-icon">{entradaExpandida === entrada.id ? Icons.chevronUp : Icons.chevronDown}</span>
                </div>
              </div>
              
              {entradaExpandida === entrada.id && (
                <div className="entrada-contenido">
                  <p>{entrada.contenido}</p>
                  <button className="entrada-delete" onClick={(e) => { e.stopPropagation(); eliminarEntrada(entrada.id); }}>
                    {Icons.trash} Eliminar
                  </button>
                </div>
              )}
              
              {entradaExpandida !== entrada.id && (
                <p className="entrada-preview">{entrada.preview}</p>
              )}
            </div>
          ))
        )}
      </div>

      {entradas.length > 0 && (
        <div className="memoria-stats">
          <span>{entradas.length} entr{entradas.length === 1 ? 'ada' : 'adas'} en memoria</span>
        </div>
      )}
    </div>
  );
}
