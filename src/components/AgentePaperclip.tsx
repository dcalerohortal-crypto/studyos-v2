import { useState, useRef, useEffect } from 'react';
import { processNaturalCommand } from '../services/paperclipService';
import { Icons } from '../icons';

export function AgentePaperclip() {
  const [input, setInput] = useState('');
  const [mensajes, setMensajes] = useState<{ rol: 'user' | 'assistant'; contenido: string; timestamp: number }[]>([]);
  const [cargando, setCargando] = useState(false);
  const mensajesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || cargando) return;

    const userMsg = { rol: 'user' as const, contenido: input, timestamp: Date.now() };
    setMensajes(prev => [...prev, userMsg]);
    setInput('');
    setCargando(true);

    const resultado = await processNaturalCommand(input);
    
    const contenido = resultado.success 
      ? formatResultado(resultado.data, input)
      : `❌ ${resultado.error || 'Error al procesar comando'}`;

    setMensajes(prev => [...prev, { rol: 'assistant', contenido, timestamp: Date.now() }]);
    setCargando(false);
  };

  const formatResultado = (data: unknown, comando: string): string => {
    const cmd = comando.toLowerCase();
    
    if (cmd.includes('email') || cmd.includes('gmail') || cmd.includes('correo')) {
      return formatEmails(data);
    }
    
    if (cmd.includes('tarea')) {
      return formatTareas(data);
    }

    return `Resultado:\n\n${JSON.stringify(data, null, 2)}`;
  };

  const formatEmails = (data: unknown): string => {
    const emails = (data as any[]) || [];
    if (emails.length === 0) return 'No se encontraron emails.';
    
    return `Ultimos ${emails.length} emails:\n\n` + 
      emails.slice(0, 5).map((e: any, i: number) => 
        `${i + 1}. ${e.subject || 'Sin asunto'}\n   De: ${e.from || 'Desconocido'}\n   ${e.date ? `📅 ${e.date}` : ''}\n`
      ).join('\n');
  };

  const formatTareas = (data: unknown): string => {
    const tareas = (data as any[]) || [];
    if (tareas.length === 0) return '✅ No hay tareas pendientes.';
    
    return `📋 **Tareas pendientes:**\n\n` +
      tareas.slice(0, 10).map((t: any, i: number) => 
        `${i + 1}. ${t.title || t.titulo || 'Sin título'}\n   Estado: ${t.state || t.estado || 'open'}\n`
      ).join('\n');
  };

  const quickCommands = [
    { label: '📧 Resumen emails', cmd: 'dame un resumen de mis ultimos 5 emails' },
    { label: '📋 Mis tareas', cmd: 'muestra mis tareas pendientes' },
    { label: '📊 Informe completo', cmd: 'dame un informe de todo' },
    { label: '✅ Completadas', cmd: 'muestra las tareas completadas esta semana' },
  ];

  return (
    <div className="agente-paperclip">
      <header className="page-header">
        <div className="header-title">
          <h1>{Icons.link} Paperclip</h1>
          <p className="subtitle">Gestión inteligente de emails, tareas y rutinas</p>
        </div>
      </header>

      <div className="comandos-rapidos">
        <div className="commands-grid">
          {quickCommands.map((cmd) => (
            <button
              key={cmd.cmd}
              className="command-btn"
              onClick={() => {
                setInput(cmd.cmd);
              }}
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chat-container-paperclip glass-card">
        <div className="chat-messages-paperclip">
          {mensajes.length === 0 ? (
            <div className="empty-chat-paperclip">
              <div className="agent-avatar premium-glow">{Icons.link}</div>
              <h3>Soy tu agente Paperclip</h3>
              <p className="hint">Pídeme cualquier cosa en lenguaje natural:</p>
              <div className="ejemplos-grid">
                <div className="ejemplo-item">"Resumen de mis últimos emails"</div>
                <div className="ejemplo-item">"¿Qué tareas tengo hoy?"</div>
                <div className="ejemplo-item">"Ejecuta respaldo"</div>
              </div>
            </div>
          ) : (
            mensajes.map((msg, i) => (
              <div key={i} className={`message-paperclip ${msg.rol}`}>
                <div className="message-content">{msg.contenido}</div>
              </div>
            ))
          )}
          {cargando && (
            <div className="message-paperclip assistant loading-gradient">
              <div className="message-content cargando">{Icons.loader}</div>
            </div>
          )}
          <div ref={mensajesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="chat-input-paperclip">
          <label className="attach-btn" title="Subir imagen">
            {Icons.camera}
            <input type="file" accept="image/*" style={{ display: 'none' }} />
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe un comando..."
            disabled={cargando}
          />
          <button type="submit" disabled={cargando || !input.trim()} className="send-btn">
            {Icons.send}
          </button>
        </form>
      </div>

      <div className="status-conexion">
        <span className="status-dot pulse" />
        <span className="status-text">Paperclip Local Core Online (3100)</span>
      </div>
    </div>
  );
}