import { useState } from 'react';
import { useGeneraciones, type SolicitudGeneracion } from '../hooks/useGeneraciones';
import { ejecutarGeneracion, type GeneracionResult } from '../services/generacionService';
import { Icons } from '../icons';

export function PanelGeneraciones() {
  const { solicitudes, crearSolicitud, actualizarEstado, eliminarSolicitud, detectarTipoSolicitud, extraerTituloYDescripcion } = useGeneraciones();
  const [prompt, setPrompt] = useState('');
  const [tipoSeleccionado, setTipoSeleccionado] = useState<SolicitudGeneracion['tipo'] | 'auto'>('auto');
  const [enviando, setEnviando] = useState(false);
  const [ultimoResultado, setUltimoResultado] = useState<GeneracionResult | null>(null);

  const tipos: { id: SolicitudGeneracion['tipo'] | 'auto'; label: string; icon: any; desc: string }[] = [
    { id: 'auto', label: 'Auto-detectar', icon: Icons.brain, desc: 'La IA decide el formato' },
    { id: 'video', label: 'Video', icon: Icons.video, desc: 'Video explicativo con IA' },
    { id: 'podcast', label: 'Podcast', icon: Icons.headphones, desc: 'Audio tipo NotebookLM' },
    { id: 'animacion', label: 'Animacion', icon: Icons.sparkles, desc: 'Visualizacion animada' },
    { id: 'artefacto', label: 'Interactivo', icon: Icons.gamepad, desc: 'Componente interactivo' },
    { id: 'explicacion', label: 'Explicacion', icon: Icons.file, desc: 'Profesor interactivo' },
  ];

  const handleEnviar = async () => {
    if (!prompt.trim()) return;
    
    setEnviando(true);
    setUltimoResultado(null);
    
    let tipo: SolicitudGeneracion['tipo'];
    if (tipoSeleccionado === 'auto') {
      tipo = detectarTipoSolicitud(prompt) || 'explicacion';
    } else {
      tipo = tipoSeleccionado;
    }
    
    const { titulo, descripcion } = extraerTituloYDescripcion(prompt);
    const solicitud = await crearSolicitud(tipo, titulo, descripcion);
    
    actualizarEstado(solicitud.id, 'procesando');
    
    const resultado = await ejecutarGeneracion(tipo, prompt);
    
    if (resultado.success) {
      actualizarEstado(solicitud.id, 'completado', resultado.result || 'Completado');
      setUltimoResultado(resultado);
    } else {
      actualizarEstado(solicitud.id, 'error', resultado.error || 'Error desconocido');
      setUltimoResultado(resultado);
    }
    
    setPrompt('');
    setEnviando(false);
  };

  const getIconoTipo = (tipo: SolicitudGeneracion['tipo']) => {
    const iconos: Record<string, any> = {
      video: Icons.video,
      podcast: Icons.mic,
      animacion: Icons.sparkle,
      artefacto: Icons.gamepad,
      explicacion: Icons.notebook,
    };
    return iconos[tipo] || Icons.file;
  };

  const getColorEstado = (estado: SolicitudGeneracion['estado']) => {
    const colores: Record<string, string> = {
      pendiente: '#6B7280',
      procesando: '#F59E0B',
      completado: '#10B981',
      error: '#EF4444',
    };
    return colores[estado];
  };

  return (
    <div className="generaciones-page">
      <header className="page-header">
        <div className="header-title">
          <h1>{Icons.magic} Recursos con IA</h1>
          <p className="subtitle">Crea videos, podcasts y explicaciones personalizadas</p>
        </div>
      </header>

      <div className="generador-section">
        <div className="tipos-selector">
          {tipos.map((t) => (
            <button
              key={t.id}
              className={`tipo-btn ${tipoSeleccionado === t.id ? 'active' : ''}`}
              onClick={() => setTipoSeleccionado(t.id)}
              title={t.desc}
            >
              <span className="tipo-icon">{t.icon}</span>
              <span className="tipo-label">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="prompt-input-wrapper">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe lo que quieres crear... Ejemplo: 'Genera un video explicando las leyes de Newton'"
          />
          <div className="prompt-footer">
            <button 
              className="premium-btn" 
              onClick={handleEnviar}
              disabled={enviando || !prompt.trim()}
            >
              {enviando ? Icons.loader : Icons.sparkles} <span>{enviando ? 'Generando...' : 'Generar Recurso'}</span>
            </button>
          </div>
        </div>

        {ultimoResultado && (
          <div className={`resultado-generacion glass-card ${ultimoResultado.success ? 'success' : 'error'}`}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              {ultimoResultado.success ? Icons.check : Icons.x} 
              {ultimoResultado.success ? 'Resultado de la IA' : 'Error en la generación'}
            </h4>
            <div className="result-content" style={{ whiteSpace: 'pre-wrap' }}>
              {ultimoResultado.result || ultimoResultado.error}
            </div>
          </div>
        )}
      </div>

      <section className="historial-section">
        <h2 className="section-title">{Icons.history} Historial</h2>
        {solicitudes.length === 0 ? (
          <div className="empty-state glass-card">
            <span className="empty-icon">{Icons.magic}</span>
            <p>Aún no has creado ningún recurso</p>
          </div>
        ) : (
          <div className="generaciones-list">
            {solicitudes.map((sol) => (
              <div key={sol.id} className="generacion-card glass-card">
                <div className="gen-header">
                  <span className="gen-icon" style={{ color: 'var(--accent)' }}>{getIconoTipo(sol.tipo)}</span>
                  <span className="gen-tipo" style={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 700, opacity: 0.7 }}>{sol.tipo}</span>
                  <span 
                    className="gen-estado"
                    style={{ backgroundColor: getColorEstado(sol.estado) }}
                  >
                    {sol.estado}
                  </span>
                </div>
                <h3 className="gen-titulo" style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '4px' }}>{sol.titulo}</h3>
                <p className="gen-desc" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginBottom: '12px' }}>{sol.descripcion}</p>
                <div className="gen-footer">
                  <span className="gen-fecha">
                    {new Date(sol.fecha).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short'
                    })}
                  </span>
                  <button 
                    className="eliminar-btn"
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                    onClick={() => eliminarSolicitud(sol.id)}
                  >
                    {Icons.trash}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}