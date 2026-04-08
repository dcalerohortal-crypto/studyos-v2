import { useState, useRef, useEffect } from 'react';
import { useChat } from '../hooks/useChat';
import { useGeneraciones } from '../hooks/useGeneraciones';
import { Icons } from '../icons';

interface ChatProps {
  asignatura: string;
  nombreAsignatura: string;
}

export function ChatTutor({ asignatura, nombreAsignatura }: ChatProps) {
  const { mensajes, cargando, enviarMensaje, limpiarChat } = useChat(asignatura, nombreAsignatura);
  const { detectarTipoSolicitud, crearSolicitud, actualizarEstado } = useGeneraciones();
  const [input, setInput] = useState('');
  const mensajesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !cargando) {
      const tipo = detectarTipoSolicitud(input);
      if (tipo) {
        handleGeneracion(input, tipo);
      } else {
        enviarMensaje(input);
      }
      setInput('');
    }
  };

  const handleGeneracion = async (prompt: string, tipo: 'video' | 'podcast' | 'animacion' | 'artefacto' | 'explicacion') => {
    const { titulo, descripcion } = extraerTituloYDescripcion(prompt);
    const solicitud = await crearSolicitud(tipo, titulo, descripcion);
    actualizarEstado(solicitud.id, 'procesando', `Solicitud de ${tipo} recibida. Ve a /generar para ver el progreso.`);
  };

  const extraerTituloYDescripcion = (msg: string) => {
    const sinPrefijo = msg
      .replace(/genera (un |una )?video (de |sobre )?/gi, '')
      .replace(/haz (un |una )?video (de |sobre )?/gi, '')
      .replace(/crea (un |una )?podcast (de |sobre )?/gi, '')
      .replace(/genera (un |una )?animacion (de |sobre )?/gi, '')
      .replace(/crea (un |una )?artefacto (de |sobre )?/gi, '')
      .replace(/explica (me )?(el |la |lo )?/gi, '')
      .trim();
    return { titulo: sinPrefijo, descripcion: sinPrefijo };
  };

  const quickActions = [
    { label: 'Video', icon: Icons.video, action: () => setInput('Genera un video sobre ') },
    { label: 'Podcast', icon: Icons.headphones, action: () => setInput('Crea un podcast sobre ') },
    { label: 'Animacion', icon: Icons.magic, action: () => setInput('Genera una animacion de ') },
    { label: 'Interactivo', icon: Icons.gamepad, action: () => setInput('Crea un artefacto interactivo para ') },
    { label: 'Explicacion', icon: Icons.lightbulb, action: () => setInput('Explica el tema ') },
  ];

  const formatearHora = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="chat-tutor">
      <div className="chat-header">
        <h3>Tutor de {nombreAsignatura}</h3>
        {mensajes.length > 0 && (
          <button onClick={() => { if (confirm('Borrar chat?')) limpiarChat(); }} className="limpiar-btn">
            {Icons.trash}
          </button>
        )}
      </div>

      <div className="quick-generation-btns">
        {quickActions.map((action) => (
          <button key={action.label} className="quick-gen-btn" onClick={action.action}>
            <span className="quick-gen-icon">{action.icon}</span>
            <span>{action.label}</span>
          </button>
        ))}
      </div>

      <div className="chat-messages-tutor">
        {mensajes.length === 0 ? (
          <div className="empty-chat-tutor">
            <span className="tutor-avatar">{Icons.bot}</span>
            <p>Preguntame lo que quieras sobre <strong>{nombreAsignatura}</strong></p>
            <p className="hint">Puedo explicarte temas, resolver dudas, ayudarte con ejercicios...</p>
          </div>
        ) : (
          mensajes.map((msg) => (
            <div key={msg.id} className={`message-tutor ${msg.rol}`}>
              <div className="message-content">
                {msg.contenido.split('\n').map((parrafo, i) => (
                  <p key={i}>{parrafo}</p>
                ))}
              </div>
              <span className="message-time">{formatearHora(msg.timestamp)}</span>
            </div>
          ))
        )}
        {cargando && (
          <div className="message-tutor assistant">
            <div className="message-content">
              <p className="cargando">{Icons.loader} Pensando...</p>
            </div>
          </div>
        )}
        <div ref={mensajesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="chat-input-tutor">
        <label className="attach-btn" title="Subir imagen">
          {Icons.camera}
          <input type="file" accept="image/*" style={{ display: 'none' }} />
        </label>
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Pregunta sobre ${nombreAsignatura}...`} disabled={cargando} />
        <button type="submit" disabled={cargando || !input.trim()}>{Icons.send}</button>
      </form>
    </div>
  );
}
