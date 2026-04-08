import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { chatWithGemini, parseRutinaFromResponse, cleanResponseText } from '../services/geminiService';
import type { GeminiMessage } from '../services/geminiService';
import { Icons } from '../icons';

// ─── Types ───────────────────────────────────────
interface Habito {
  id: string;
  nombre: string;
  tipo: 'deporte' | 'estudio' | 'salud' | 'mente';
  historial: Record<string, boolean>; // YYYY-MM-DD → completed
}

interface RetoDelDia {
  id: string;
  pilar: 'deporte' | 'estudio' | 'salud' | 'mente';
  texto: string;
  completado: boolean;
  xpGanado: boolean;
}

interface DesarrolloState {
  habitos: Habito[];
  xpDesarrollo: number;
  retosHoy: RetoDelDia[];
  retosUltimoDia: string;
  pomodoro: { tiempo: number; modo: 'foco' | 'descanso' };
}

const PILARES = {
  deporte: { label: 'Deporte', icon: '⚽', color: '#EF4444' },
  estudio: { label: 'Estudio', icon: '📚', color: '#3B82F6' },
  salud: { label: 'Salud', icon: '💪', color: '#10B981' },
  mente: { label: 'Mente', icon: '🧠', color: '#8B5CF6' },
} as const;

const RETOS_POOL: Record<string, string[]> = {
  deporte: [
    '30 flexiones en series de 10',
    '15 min de cardio (correr o bici)',
    'Estiramientos de 10 min al despertar',
    'Hacer 50 abdominales repartidos en el día',
    '20 min de fútbol técnica individual',
  ],
  estudio: [
    'Repasar 1 tema completo sin distracciones',
    '25 min Pomodoro de la asignatura más floja',
    'Hacer 10 preguntas tipo examen de memoria',
    'Resumir un tema en 1 hoja máximo',
    'Explicar un concepto en voz alta sin apuntes',
  ],
  salud: [
    'Beber 2L de agua a lo largo del día',
    'Dormir antes de las 23:00',
    'Comer fruta en vez de ultraprocesados',
    'Caminar 6000 pasos',
    'No pantallas 30 min antes de dormir',
  ],
  mente: [
    '10 min de lectura (no pantalla)',
    'Escribir 3 cosas por las que estás agradecido',
    'Meditar 5 min (solo respirar y no pensar)',
    'Planificar el día siguiente antes de dormir',
    'Hacer algo creativo 15 min (dibujar, música, código)',
  ],
};

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function generarRetosDelDia(): RetoDelDia[] {
  return Object.entries(RETOS_POOL).map(([pilar, retos]) => ({
    id: `${pilar}-${Date.now()}`,
    pilar: pilar as RetoDelDia['pilar'],
    texto: retos[Math.floor(Math.random() * retos.length)],
    completado: false,
    xpGanado: false,
  }));
}

// ─── Habit Grid (GitHub-style) ───────────────────
function HabitGrid({ habito }: { habito: Habito }) {
  const weeks = 12;
  const days = weeks * 7;
  const today = new Date();
  const cells: { date: string; completed: boolean }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    cells.push({ date: key, completed: !!habito.historial[key] });
  }

  const totalCompleted = cells.filter(c => c.completed).length;
  const racha = getStreak(habito.historial);

  return (
    <div className="habit-grid-container">
      <div className="habit-grid-header">
        <span className="habit-grid-name">{habito.nombre}</span>
        <span className="habit-grid-meta" style={{ color: PILARES[habito.tipo].color }}>
          {PILARES[habito.tipo].icon} {racha}d racha · {totalCompleted}/{days}
        </span>
      </div>
      <div className="habit-grid">
        {cells.map((cell, i) => (
          <div
            key={i}
            className={`habit-cell ${cell.completed ? 'filled' : ''}`}
            style={cell.completed ? { background: PILARES[habito.tipo].color } : undefined}
            title={`${cell.date}${cell.completed ? ' ✓' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}

function getStreak(historial: Record<string, boolean>): number {
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (historial[key]) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// ─── Weekly Performance SVG Chart ────────────────
function WeeklyChart({ habitos }: { habitos: Habito[] }) {
  const today = new Date();
  const dayLabels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const data: number[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const completed = habitos.filter(h => h.historial[key]).length;
    data.push(completed);
  }

  const max = Math.max(...data, 1);
  const width = 280;
  const height = 100;
  const padding = 20;
  const chartW = width - padding * 2;
  const chartH = height - padding * 2;

  const points = data.map((v, i) => {
    const x = padding + (i / 6) * chartW;
    const y = height - padding - (v / max) * chartH;
    return { x, y, v };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${padding} ${height - padding} Z`;

  return (
    <div className="weekly-chart glass-card">
      <h3 className="sub-title">{Icons.barChart} Rendimiento Semanal</h3>
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
        <defs>
          <linearGradient id="chartGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map(pct => (
          <line
            key={pct}
            x1={padding} y1={height - padding - pct * chartH}
            x2={width - padding} y2={height - padding - pct * chartH}
            stroke="var(--glass-border)" strokeWidth="0.5"
          />
        ))}
        {/* Area */}
        <path d={areaPath} fill="url(#chartGrad)" />
        {/* Line */}
        <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Dots */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="3" fill="var(--accent)" />
            <text x={p.x} y={height - 4} textAnchor="middle" fill="var(--text-muted)" fontSize="8" fontWeight="600">
              {dayLabels[(new Date(today.getTime() - (6 - i) * 86400000)).getDay() === 0 ? 6 : (new Date(today.getTime() - (6 - i) * 86400000)).getDay() - 1]}
            </text>
            {p.v > 0 && (
              <text x={p.x} y={p.y - 8} textAnchor="middle" fill="var(--accent)" fontSize="9" fontWeight="700">
                {p.v}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

// ─── Main Component ──────────────────────────────
export function DesarrolloPersonal() {
  const [state, setState] = useLocalStorage<DesarrolloState>('studyos-v2-state', {
    habitos: [
      { id: '1', nombre: 'Ejercicio 15 min', tipo: 'deporte', historial: {} },
      { id: '2', nombre: 'Repasar asignatura', tipo: 'estudio', historial: {} },
      { id: '3', nombre: 'Beber 2L agua', tipo: 'salud', historial: {} },
      { id: '4', nombre: 'Leer 10 min', tipo: 'mente', historial: {} },
    ],
    xpDesarrollo: 0,
    retosHoy: generarRetosDelDia(),
    retosUltimoDia: '',
    pomodoro: { tiempo: 25 * 60, modo: 'foco' },
  });

  const [promptIA, setPromptIA] = useState('');
  const [loadingIA, setLoadingIA] = useState(false);
  const [iaResponse, setIaResponse] = useState('');
  const [chatHistory, setChatHistory] = useState<GeminiMessage[]>([]);
  const [nuevoHabito, setNuevoHabito] = useState('');
  const [tipoNuevo, setTipoNuevo] = useState<Habito['tipo']>('estudio');
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [xpNotif, setXpNotif] = useState<{ text: string; id: number } | null>(null);

  // Pomodoro
  const [tiempo, setTiempo] = useState(state.pomodoro.tiempo);
  const [activo, setActivo] = useState(false);
  const [modo, setModo] = useState<'foco' | 'descanso'>(state.pomodoro.modo);

  // Generate daily challenges if new day
  useEffect(() => {
    const hoy = getTodayKey();
    if (state.retosUltimoDia !== hoy) {
      setState(prev => ({
        ...prev,
        retosHoy: generarRetosDelDia(),
        retosUltimoDia: hoy,
      }));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Pomodoro timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (activo && tiempo > 0) {
      interval = setInterval(() => setTiempo(t => t - 1), 1000);
    } else if (tiempo === 0) {
      setActivo(false);
      const nextModo = modo === 'foco' ? 'descanso' : 'foco';
      setModo(nextModo);
      setTiempo(nextModo === 'foco' ? 25 * 60 : 5 * 60);
    }
    return () => clearInterval(interval);
  }, [activo, tiempo, modo]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  // Show XP notification
  const showXpNotif = useCallback((amount: number) => {
    const id = Date.now();
    setXpNotif({ text: `+${amount} XP`, id });
    setTimeout(() => setXpNotif(null), 2000);
  }, []);

  // Toggle habit for today
  const toggleHabitToday = useCallback((habitId: string) => {
    const hoy = getTodayKey();
    setState(prev => {
      const habitos = prev.habitos.map(h => {
        if (h.id !== habitId) return h;
        const wasCompleted = h.historial[hoy];
        const newHistorial = { ...h.historial };
        if (wasCompleted) {
          delete newHistorial[hoy];
        } else {
          newHistorial[hoy] = true;
        }
        return { ...h, historial: newHistorial };
      });
      const wasCompleted = prev.habitos.find(h => h.id === habitId)?.historial[hoy];
      const xpDelta = wasCompleted ? -10 : 10;
      if (!wasCompleted) showXpNotif(10);
      return { ...prev, habitos, xpDesarrollo: Math.max(0, prev.xpDesarrollo + xpDelta) };
    });
  }, [setState, showXpNotif]);

  // Toggle daily challenge
  const toggleReto = useCallback((retoId: string) => {
    setState(prev => {
      const retosHoy = prev.retosHoy.map(r => {
        if (r.id !== retoId) return r;
        if (r.completado) return { ...r, completado: false, xpGanado: false };
        return { ...r, completado: true, xpGanado: true };
      });
      const reto = prev.retosHoy.find(r => r.id === retoId);
      const wasCompleted = reto?.completado;
      const xpDelta = wasCompleted ? -100 : 100;
      if (!wasCompleted) showXpNotif(100);
      return { ...prev, retosHoy, xpDesarrollo: Math.max(0, prev.xpDesarrollo + xpDelta) };
    });
  }, [setState, showXpNotif]);

  // Add new habit
  const addHabit = useCallback(() => {
    if (!nuevoHabito.trim()) return;
    const newHabit: Habito = {
      id: Date.now().toString(),
      nombre: nuevoHabito.trim(),
      tipo: tipoNuevo,
      historial: {},
    };
    setState(prev => ({ ...prev, habitos: [...prev.habitos, newHabit] }));
    setNuevoHabito('');
    setShowAddHabit(false);
  }, [nuevoHabito, tipoNuevo, setState]);

  // Delete habit
  const deleteHabit = useCallback((id: string) => {
    setState(prev => ({ ...prev, habitos: prev.habitos.filter(h => h.id !== id) }));
  }, [setState]);

  // IA Processing with Gemini
  const procesarIA = useCallback(async () => {
    if (!promptIA.trim()) return;
    setLoadingIA(true);
    setIaResponse('');

    const result = await chatWithGemini(chatHistory, promptIA, true);

    if (result.success && result.text) {
      // Check if the response contains a rutina
      const rutina = parseRutinaFromResponse(result.text);
      if (rutina) {
        // Inject the routine as a new habit
        const newHabit: Habito = {
          id: Date.now().toString(),
          nombre: rutina.nombre,
          tipo: rutina.tipo,
          historial: {},
        };
        setState(prev => ({ ...prev, habitos: [...prev.habitos, newHabit] }));
      }

      const cleanText = cleanResponseText(result.text);
      setIaResponse(rutina
        ? `✅ Rutina "${rutina.nombre}" creada e inyectada en tus hábitos.\n\n📋 Metodología: ${rutina.metodologia}\n⏱️ Duración: ${rutina.duracion}\n\n${rutina.pasos.map((p, i) => `${i + 1}. ${p}`).join('\n')}\n\n${cleanText}`
        : cleanText
      );

      setChatHistory(prev => [
        ...prev.slice(-8),
        { role: 'user', parts: [{ text: promptIA }] },
        { role: 'model', parts: [{ text: result.text! }] },
      ]);
    } else {
      setIaResponse(`❌ ${result.error}`);
    }

    setPromptIA('');
    setLoadingIA(false);
  }, [promptIA, chatHistory, setState]);

  // Convenience data
  const hoy = getTodayKey();
  const habitosCompletadosHoy = useMemo(
    () => state.habitos.filter(h => h.historial[hoy]).length,
    [state.habitos, hoy]
  );
  const retosCompletados = state.retosHoy.filter(r => r.completado).length;

  return (
    <div className="desarrollo-page compact-view">
      <header className="page-header">
        <div className="header-title">
          <h1>{Icons.target} Centro de Alto Rendimiento</h1>
          <p className="subtitle">Mente, cuerpo y objetivos bajo control</p>
        </div>
        <div className="xp-desarrollo-badge">
          {Icons.zap} <span>{state.xpDesarrollo} XP</span>
        </div>
      </header>

      {/* XP Notification */}
      {xpNotif && (
        <div className="xp-toast-float" key={xpNotif.id}>
          {Icons.zap} {xpNotif.text}
        </div>
      )}

      {/* IA Command Bar */}
      <div className="ai-command-bar glass-card">
        <span className="ai-icon-pulse">{Icons.sparkles}</span>
        <input
          type="text"
          value={promptIA}
          onChange={(e) => setPromptIA(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && procesarIA()}
          placeholder="'Crea rutina de 30 min de inglés' o 'Mejor metodo para estudiar física'"
        />
        <button onClick={procesarIA} disabled={loadingIA}>
          {loadingIA ? <span className="ia-loading-dots">Pensando</span> : 'Ejecutar'}
        </button>
      </div>

      {/* IA Response */}
      {(loadingIA || iaResponse) && (
        <div className="ia-response-card glass-card">
          {loadingIA ? (
            <div className="ia-thinking">
              <div className="thinking-dots">
                <span /><span /><span />
              </div>
              <span>Consultando IA con búsqueda web...</span>
            </div>
          ) : (
            <pre className="ia-response-text">{iaResponse}</pre>
          )}
        </div>
      )}

      {/* Daily Focus Hero */}
      <div className="daily-focus-hero glass-card">
        <div className="focus-content">
          <span className="focus-badge">{Icons.star} PROGRESO DE HOY</span>
          <h2>{habitosCompletadosHoy}/{state.habitos.length} hábitos · {retosCompletados}/4 retos</h2>
          <div className="focus-progress-bar">
            <div
              className="focus-progress-fill"
              style={{ width: `${((habitosCompletadosHoy + retosCompletados) / (state.habitos.length + 4)) * 100}%` }}
            />
          </div>
        </div>
        <div className="focus-stats">
          <div className="stat-mini"><span>Hábitos</span><strong>{habitosCompletadosHoy}</strong></div>
          <div className="stat-mini"><span>Retos</span><strong>{retosCompletados}</strong></div>
        </div>
      </div>

      <div className="desarrollo-grid">
        {/* LEFT COLUMN */}
        <div className="desarrollo-col">
          {/* Pomodoro */}
          <section className="pomodoro-compact glass-card marquee-effect">
            <div className="timer-small">
              <span className="timer-val">{formatTime(tiempo)}</span>
              <button className="play-mini" onClick={() => setActivo(!activo)}>
                {activo ? Icons.pause : Icons.play}
              </button>
              <button className="reset-mini" onClick={() => { setActivo(false); setTiempo(modo === 'foco' ? 25 * 60 : 5 * 60); }}>
                {Icons.refresh}
              </button>
            </div>
            <div className="timer-info">
              <span className="modo-tag">{modo === 'foco' ? '🎯 Concentración' : '☕ Descanso'}</span>
            </div>
          </section>

          {/* Daily Challenges */}
          <section className="retos-section">
            <h3 className="sub-title">{Icons.trophy} Retos del Día (+100 XP c/u)</h3>
            <div className="retos-grid">
              {state.retosHoy.map(reto => (
                <div
                  key={reto.id}
                  className={`reto-card glass-card ${reto.completado ? 'completed' : ''}`}
                  onClick={() => toggleReto(reto.id)}
                >
                  <div className="reto-pilar" style={{ color: PILARES[reto.pilar].color }}>
                    {PILARES[reto.pilar].icon}
                  </div>
                  <div className="reto-info">
                    <span className="reto-label" style={{ color: PILARES[reto.pilar].color }}>
                      {PILARES[reto.pilar].label}
                    </span>
                    <span className="reto-texto">{reto.texto}</span>
                  </div>
                  <div className={`reto-check ${reto.completado ? 'done' : ''}`}>
                    {reto.completado && Icons.check}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Weekly Chart */}
          <WeeklyChart habitos={state.habitos} />
        </div>

        {/* RIGHT COLUMN */}
        <div className="desarrollo-col">
          {/* Habit Tracker */}
          <section className="habits-tracker-section">
            <div className="habits-tracker-header">
              <h3 className="sub-title">{Icons.grid} Tracker de Hábitos</h3>
              <button className="add-habit-mini-btn" onClick={() => setShowAddHabit(!showAddHabit)}>
                {Icons.plus}
              </button>
            </div>

            {showAddHabit && (
              <div className="add-habit-form glass-card">
                <input
                  type="text"
                  value={nuevoHabito}
                  onChange={e => setNuevoHabito(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addHabit()}
                  placeholder="Nombre del hábito..."
                  autoFocus
                />
                <div className="tipo-selector-row">
                  {Object.entries(PILARES).map(([key, val]) => (
                    <button
                      key={key}
                      className={`tipo-pill ${tipoNuevo === key ? 'active' : ''}`}
                      style={tipoNuevo === key ? { background: val.color, color: '#fff' } : undefined}
                      onClick={() => setTipoNuevo(key as Habito['tipo'])}
                    >
                      {val.icon} {val.label}
                    </button>
                  ))}
                </div>
                <button className="premium-btn" onClick={addHabit} disabled={!nuevoHabito.trim()}>
                  Añadir Hábito
                </button>
              </div>
            )}

            {/* Today's habits (checkable) */}
            <div className="habits-today">
              {state.habitos.map(h => {
                const completedToday = !!h.historial[hoy];
                return (
                  <div key={h.id} className={`habit-today-item glass-card ${completedToday ? 'done' : ''}`}>
                    <div className="habit-today-click" onClick={() => toggleHabitToday(h.id)}>
                      <div className="habit-check-circle" style={{ borderColor: PILARES[h.tipo].color }}>
                        {completedToday && <span style={{ color: PILARES[h.tipo].color }}>{Icons.check}</span>}
                      </div>
                      <span className="habit-today-name">{h.nombre}</span>
                      <span className="habit-today-tipo" style={{ color: PILARES[h.tipo].color }}>
                        {PILARES[h.tipo].icon}
                      </span>
                    </div>
                    <button className="delete-mini-btn" onClick={() => deleteHabit(h.id)}>
                      {Icons.trash}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* GitHub-style contribution grids */}
            <div className="habit-grids">
              {state.habitos.map(h => (
                <HabitGrid key={h.id} habito={h} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
