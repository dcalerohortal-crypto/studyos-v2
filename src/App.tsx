import { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useParams } from 'react-router-dom';
import { useLocalStorage } from './hooks/useLocalStorage';
import { ToastProvider } from './components/Toast';
import { ChatTutor } from './components/ChatTutor';
import { ComponenteFotos } from './components/ComponenteFotos';
import { ComponenteMemoria } from './components/ComponenteMemoria';
import { ComponentePlan } from './components/ComponentePlan';
import { SimulacroExamen } from './components/SimulacroExamen';
import { PanelGeneraciones } from './components/PanelGeneraciones';
import { AgentePaperclip } from './components/AgentePaperclip';
import { CharacterPage } from './components/CharacterPage';
import { NotebookWizard } from './components/NotebookWizard';
import { Calendario } from './components/Calendario';
import { VoiceInput } from './components/VoiceInput';
import { DesarrolloPersonal } from './components/DesarrolloPersonal';
import { GestionDatos } from './components/GestionDatos';
import { useXP, useXPTotal } from './hooks/useXP';
import { useActividad, useRachaMaxima } from './hooks/useActividad';
import { chatWithGemini } from './services/geminiService';
import { Icons } from './icons';
import './App.css';

interface Perfil {
  nombre: string;
  curso: string;
  xpTotal: number;
}

function Sidebar({ theme, toggleTheme }: { theme: string; toggleTheme: () => void }) {
  const location = useLocation();
  const navItems = [
    { path: '/', label: 'Inicio', icon: Icons.home },
    { path: '/cuadernos', label: 'Cuadernos', icon: Icons.book },
    { path: '/calendario', label: 'Calendario', icon: Icons.calendar },
    { path: '/personaje', label: 'Avatar', icon: Icons.user },
    { path: '/paperclip', label: 'Paperclip', icon: Icons.link },
    { path: '/agente', label: 'IA Chat', icon: Icons.bot },
    { path: '/generar', label: 'Recursos', icon: Icons.magic },
    { path: '/desarrollo', label: 'Desarrollo', icon: Icons.target },
    { path: '/perfil', label: 'Ajustes', icon: Icons.settings || Icons.user },
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-icon premium-glow" />
        <span className="logo-text">StudyOS</span>
      </div>
      <nav className="nav">
        {navItems.map((item) => (
          <Link key={item.path} to={item.path} className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}>
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="cloud-status">
          <div className="status-indicator">
            <span className="dot pulse" />
            <span className="status-text">Local Storage</span>
          </div>
          <button className="backup-sync-btn" title="Exportar Backup">
            {Icons.upload}
          </button>
        </div>
        <button onClick={toggleTheme} className="theme-toggle">
          {theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}
        </button>
      </div>
    </aside>
  );
}

function BottomNav() {
  const location = useLocation();
  const navItems = [
    { path: '/', label: 'Inicio', icon: Icons.home },
    { path: '/cuadernos', label: 'Cuadernos', icon: Icons.book },
    { path: '/paperclip', label: 'Paperclip', icon: Icons.link },
    { path: '/generar', label: 'IA', icon: Icons.magic },
    { path: '/desarrollo', label: 'Metas', icon: Icons.target },
    { path: '/agente', label: 'Chat', icon: Icons.bot },
    { path: '/personaje', label: 'Avatar', icon: Icons.user },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <Link key={item.path} to={item.path} className={`bottom-nav-item ${location.pathname === item.path ? 'active' : ''}`}>
          <span className="bottom-nav-icon">{item.icon}</span>
          <span className="bottom-nav-label">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

function Dashboard() {
  const [perfil] = useLocalStorage<Perfil>('studyos_perfil', { nombre: 'Estudiante', curso: '4º ESO', xpTotal: 0 });
  const xpTotal = useXPTotal();
  const { rachaMax } = useRachaMaxima();
  const { getActividadReciente, formatearTiempo } = useActividad();
  
  const asignaturas = [
    { id: 'matematicas', nombre: 'Matemáticas', color: '#3B82F6' },
    { id: 'fisica', nombre: 'Física', color: '#8B5CF6' },
    { id: 'quimica', nombre: 'Química', color: '#10B981' },
    { id: 'lengua', nombre: 'Lengua', color: '#F59E0B' },
    { id: 'ingles', nombre: 'Inglés', color: '#EF4444' },
    { id: 'historia', nombre: 'Historia', color: '#EC4899' },
  ];

  const nivelGlobal = Math.floor(xpTotal / 300) + 1;
  const stats = [
    { label: 'Nivel', value: nivelGlobal, icon: Icons.star, color: '#F59E0B' },
    { label: 'XP Total', value: xpTotal, icon: Icons.zap, color: '#3B82F6' },
    { label: 'Racha', value: rachaMax, icon: Icons.fire, color: '#EF4444' },
  ];

  const recentActivity = getActividadReciente(5).map(a => ({
    type: a.tipo, text: a.texto, time: formatearTiempo(a.timestamp)
  }));

  if (recentActivity.length === 0) {
    recentActivity.push({ type: 'xp', text: 'Empieza a estudiar para ganar XP', time: 'Ahora' });
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header premium-header">
        <div className="welcome-section">
          <h1>Hola, {perfil.nombre}</h1>
          <p className="curso-pill">{perfil.curso}</p>
        </div>
        <div className="xp-progress-compact">
          <div className="xp-label">Próximo Nivel: {300 - (xpTotal % 300)} XP</div>
          <div className="xp-bar-outer"><div className="xp-bar-inner" style={{ width: `${(xpTotal % 300) / 300 * 100}%` }} /></div>
        </div>
      </header>
      
      <div className="stats-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="glass-card stat-card marquee-effect">
            <span className="stat-icon" style={{ color: stat.color }}>{stat.icon}</span>
            <span className="stat-value">{stat.value}</span>
            <span className="stat-label">{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="activity-section">
          <div className="section-header">
            <h3>Actividad Reciente</h3>
          </div>
          <div className="activity-list glass-card">
            {recentActivity.map((activity, index) => (
              <div key={index} className="activity-item">
                <span className="activity-icon">{activity.type === 'xp' ? Icons.zap : Icons.check}</span>
                <div className="activity-info">
                  <span className="activity-text">{activity.text}</span>
                  <span className="activity-time">{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xp-distribution-section">
          <h3>Progreso por Materia</h3>
          <div className="glass-card xp-distribution-card">
            {asignaturas.map(asig => (
              <SubjectXPItem key={asig.id} id={asig.id} nombre={asig.nombre} color={asig.color} />
            ))}
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <Link to="/cuadernos" className="glass-card action-btn">{Icons.book}<span>Cuadernos</span></Link>
        <Link to="/calendario" className="glass-card action-btn">{Icons.calendar}<span>Calendario</span></Link>
        <Link to="/personaje" className="glass-card action-btn">{Icons.star}<span>Mi Avatar</span></Link>
      </div>
    </div>
  );
}

function SubjectXPItem({ id, nombre, color }: { id: string, nombre: string, color: string }) {
  const xpData = useXP(id);
  const percentage = Math.min(100, (xpData.xp_total / 1500) * 100);
  return (
    <div className="subject-xp-item">
      <div className="subject-header">
        <span className="subject-name">{nombre}</span>
        <span className="subject-xp">{xpData.xp_total} XP</span>
      </div>
      <div className="subject-bar-outer">
        <div className="subject-bar-inner" style={{ width: `${percentage}%`, background: color }} />
      </div>
    </div>
  );
}

function CuadernoCard({ asignatura }: { asignatura: { id: string; nombre: string; color: string; icon: 'target' | 'zap' | 'flask' | 'book' | 'mail' | 'compass' } }) {
  const xpData = useXP(asignatura.id);
  return (
    <Link to={`/cuaderno/${asignatura.id}`} className="glass-card cuaderno-card" style={{ '--accent-color': asignatura.color } as React.CSSProperties}>
      <div className="cuaderno-header">
        <span className="cuaderno-icon">{Icons[asignatura.icon]}</span>
        <span className="cuaderno-nombre">{asignatura.nombre}</span>
      </div>
      <div className="cuaderno-stats">
        <div className="xp-info"><span className="xp-icon">{Icons.zap}</span><span className="xp-value">{xpData.xp_total} XP</span></div>
        <div className="nivel-badge">Nivel {xpData.nivel}</div>
      </div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${(xpData.xp_en_nivel / 300) * 100}%` }} /></div>
    </Link>
  );
}

function CuadernosPage() {
  const [showWizard, setShowWizard] = useState(false);
  const [search, setSearch] = useState('');
  const asignaturas = [
    { id: 'matematicas', nombre: 'Matemáticas', color: '#3B82F6', icon: 'target' as const },
    { id: 'fisica', nombre: 'Física', color: '#8B5CF6', icon: 'zap' as const },
    { id: 'quimica', nombre: 'Química', color: '#10B981', icon: 'flask' as const },
    { id: 'lengua', nombre: 'Lengua', color: '#F59E0B', icon: 'book' as const },
    { id: 'ingles', nombre: 'Inglés', color: '#EF4444', icon: 'mail' as const },
    { id: 'historia', nombre: 'Historia', color: '#EC4899', icon: 'compass' as const },
  ];

  const filteredAsignaturas = asignaturas.filter(a => a.nombre.toLowerCase().includes(search.toLowerCase()));

  const handleCreateWizard = (data: any) => {
    console.log('Cuaderno creado:', data);
    setShowWizard(false);
  };

  return (
    <div className="cuadernos-page">
      <header className="page-header">
        <div className="header-title">
          <h1>Mis Cuadernos</h1>
          <p className="subtitle">Gestión de asignaturas y apuntes</p>
        </div>
        <button className="create-notebook-btn premium-btn" onClick={() => setShowWizard(true)}>
          {Icons.plus} <span>Nuevo</span>
        </button>
      </header>
      
      <div className="search-bar-container">
        <div className="search-input-wrapper glass-card">
          {Icons.search}
          <input 
            type="text" 
            placeholder="Buscar cuaderno..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="cuadernos-grid">
        {filteredAsignaturas.map((asignatura) => (
          <CuadernoCard key={asignatura.id} asignatura={asignatura} />
        ))}
      </div>
      
      {filteredAsignaturas.length === 0 && (
        <div className="empty-search">
          <p>No se encontraron cuadernos con "{search}"</p>
        </div>
      )}

      {showWizard && <NotebookWizard onClose={() => setShowWizard(false)} onCreate={handleCreateWizard} />}
    </div>
  );
}

function CuadernoDetalle() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('chat');
  const asignatura = id || 'matematicas';
  const nombreAsignatura: Record<string, string> = { matematicas: 'Matemáticas', fisica: 'Física', quimica: 'Química', lengua: 'Lengua', ingles: 'Inglés', historia: 'Historia' };
  const tabs = [
    { id: 'chat', label: 'Tutor', icon: Icons.bot },
    { id: 'memoria', label: 'Memoria', icon: Icons.clipboard },
    { id: 'plan', label: 'Plan', icon: Icons.check },
    { id: 'fotos', label: 'Fotos', icon: Icons.camera },
    { id: 'simulacro', label: 'Simulacro', icon: Icons.file },
  ];

  return (
    <div className="cuaderno-detalle">
      <header className="page-header">
        <Link to="/cuadernos" className="back-btn">{Icons.chevronLeft}</Link>
        <h1>{nombreAsignatura[asignatura]}</h1>
      </header>
      <div className="tabs-container glass-card">
        {tabs.map((tab) => (
          <button key={tab.id} className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="tab-content glass-card">
        {activeTab === 'chat' && <ChatTutor asignatura={asignatura} nombreAsignatura={nombreAsignatura[asignatura]} />}
        {activeTab === 'memoria' && <ComponenteMemoria asignatura={asignatura} />}
        {activeTab === 'plan' && <ComponentePlan asignatura={asignatura} nombreAsignatura={nombreAsignatura[asignatura]} />}
        {activeTab === 'fotos' && <ComponenteFotos asignatura={asignatura} nombreAsignatura={nombreAsignatura[asignatura]} />}
        {activeTab === 'simulacro' && <SimulacroExamen asignatura={asignatura} nombreAsignatura={nombreAsignatura[asignatura]} />}
      </div>
    </div>
  );
}

function CalendarioPage() {
  return <Calendario />;
}

function AgentePage() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [geminiHistory, setGeminiHistory] = useState<{ role: 'user' | 'model'; parts: { text: string }[] }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTranscript = (text: string) => { setInput(text); };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    const result = await chatWithGemini(geminiHistory, userMessage, true);

    if (result.success && result.text) {
      setMessages(prev => [...prev, { role: 'assistant', content: result.text! }]);
      setGeminiHistory(prev => [
        ...prev.slice(-8),
        { role: 'user', parts: [{ text: userMessage }] },
        { role: 'model', parts: [{ text: result.text! }] },
      ]);
    } else {
      setMessages(prev => [...prev, { role: 'assistant', content: `❌ ${result.error || 'Error al conectar con la IA'}` }]);
    }
    setLoading(false);
  };

  return (
    <div className="agente-page">
      <header className="page-header">
        <h1>Agente IA</h1>
        <span className="ia-badge-live">
          <span className="dot pulse" /> Gemini 2.0 Flash · Búsqueda Web
        </span>
      </header>
      <div className="agente-chat glass-card">
        {messages.length === 0 ? (
          <div className="agente-empty">
            <span className="agente-avatar">{Icons.bot}</span>
            <p>Soy tu asistente con <strong>búsqueda web en tiempo real</strong>.</p>
            <p className="hint">Pregúntame sobre cualquier tema, asignatura, o pídeme que investigue algo.</p>
            <div className="agente-suggestions">
              {['¿Qué temas suelen caer en el examen de Física 4 ESO?',
                'Explícame la herencia mendeliana con un ejemplo',
                '¿Cuáles son las mejores técnicas de estudio para memorizar?'
              ].map(s => (
                <button key={s} className="suggestion-btn" onClick={() => setInput(s)}>{s}</button>
              ))}
            </div>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <p style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</p>
              </div>
            ))}
            {loading && (
              <div className="message assistant loading">
                <div className="thinking-dots"><span /><span /><span /></div>
                <span>Buscando y pensando...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
        <VoiceInput onTranscript={handleTranscript} />
        <form className="agente-input" onSubmit={handleSubmit}>
          <label className="attach-btn" style={{ marginRight: '8px' }}>
            {Icons.camera}
            <input type="file" accept="image/*" style={{ display: 'none' }} />
          </label>
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pregunta lo que quieras..." />
          <button type="submit" disabled={!input.trim() || loading}>{Icons.send}</button>
        </form>
      </div>
    </div>
  );
}

function GenerarPage() {
  return <div className="generar-page"><header className="page-header"><h1>Generar</h1></header><PanelGeneraciones /></div>;
}

function PerfilPage() {
  const [perfil, setPerfil] = useLocalStorage<Perfil>('studyos_perfil', { nombre: 'Estudiante', curso: '4º ESO', xpTotal: 0 });
  return (
    <div className="perfil-page">
      <header className="page-header"><h1>Perfil</h1></header>
      <div className="perfil-form glass-card">
        <div className="form-group"><label>Nombre</label><input type="text" value={perfil.nombre} onChange={(e) => setPerfil({ ...perfil, nombre: e.target.value })} /></div>
        <div className="form-group"><label>Curso</label><select value={perfil.curso} onChange={(e) => setPerfil({ ...perfil, curso: e.target.value })}>
          <option>1º ESO</option><option>2º ESO</option><option>3º ESO</option><option>4º ESO</option><option>1º Bachillerato</option><option>2º Bachillerato</option>
        </select></div>
      </div>
      <GestionDatos />
    </div>
  );
}

function PaperclipPage() {
  return <div className="paperclip-page"><header className="page-header"><h1>Paperclip</h1></header><AgentePaperclip /></div>;
}

function App() {
  const [theme, setTheme] = useState('dark');
  useEffect(() => {
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(theme);
  }, [theme]);

  return (
    <ToastProvider>
      <BrowserRouter>
        <div className={`app-container ${theme}`}>
          <Sidebar theme={theme} toggleTheme={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/cuadernos" element={<CuadernosPage />} />
              <Route path="/cuaderno/:id" element={<CuadernoDetalle />} />
              <Route path="/calendario" element={<CalendarioPage />} />
              <Route path="/personaje" element={<CharacterPage />} />
              <Route path="/agente" element={<AgentePage />} />
              <Route path="/paperclip" element={<PaperclipPage />} />
              <Route path="/generar" element={<GenerarPage />} />
              <Route path="/desarrollo" element={<DesarrolloPersonal />} />
              <Route path="/perfil" element={<PerfilPage />} />
            </Routes>
          </main>
          <BottomNav />
        </div>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
