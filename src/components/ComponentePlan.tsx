import { useState } from 'react';
import { usePlanEstudio } from '../hooks/usePlanEstudio';
import { useToast } from '../components/Toast';
import { Icons } from '../icons';

interface PlanProps {
  asignatura: string;
  nombreAsignatura: string;
  onActivity?: (tipo: string, texto: string) => void;
}

export function ComponentePlan({ asignatura, nombreAsignatura, onActivity }: PlanProps) {
  const { mostrarToast } = useToast();
  const {
    plan, cargando, generarPlan, resetPlan, nivelActual, setNivelActual,
    preguntaActual, setPreguntaActual, responder, respuestaSeleccionada,
    mostrarExplicacion, setMostrarExplicacion, setRespuestaSeleccionada,
    siguientePregunta, nivelesCompletados, xpTotal, progreso
  } = usePlanEstudio(asignatura, nombreAsignatura, onActivity, mostrarToast);

  const [diasInput, setDiasInput] = useState('7');

  if (!plan) {
    return (
      <div className="plan-generar">
        <h3>Generar Plan de Estudio</h3>
        <p>Cuantos dias tienes hasta el examen?</p>
        <div className="dias-input">
          <input type="number" min="1" max="30" value={diasInput} onChange={(e) => setDiasInput(e.target.value)} />
          <span>dias</span>
          <button onClick={() => generarPlan(parseInt(diasInput) || 7)} disabled={cargando}>
            {cargando ? 'Generando...' : 'Generar Plan'}
          </button>
        </div>
        <div className="plan-info">
          <p>La IA creara un plan personalizado con:</p>
          <ul>
            <li>{Icons.book} Temas organizados por nivel</li>
            <li>{Icons.lightbulb} Conceptos clave y ejemplos</li>
            <li>{Icons.zap} XP por cada nivel completado</li>
          </ul>
        </div>
      </div>
    );
  }

  const nivel = plan.niveles[nivelActual];
  const pregunta = nivel?.preguntas[preguntaActual];
  const esUltimaPregunta = preguntaActual === nivel?.preguntas.length - 1;
  const esUltimoNivel = nivelActual === plan.niveles.length - 1;

  return (
    <div className="plan-component">
      <div className="plan-header">
        <div className="plan-info">
          <h3>{plan.titulo}</h3>
          <p>{plan.diasDisponibles} dias - {plan.niveles.length} niveles</p>
        </div>
        <div className="plan-progreso">
          <div className="progreso-bar">
            <div className="progreso-fill" style={{ width: `${progreso}%` }}></div>
          </div>
          <div className="progreso-info">
            <span>{progreso}% - {nivelesCompletados}/{plan.niveles.length} niveles - {xpTotal} XP</span>
            <button className="reset-plan-btn" onClick={resetPlan}>{Icons.refresh} Nuevo Plan</button>
          </div>
        </div>
      </div>

      <div className="niveles-nav">
        {plan.niveles.map((n, i) => (
          <button key={n.id} className={`nivel-btn ${i === nivelActual ? 'active' : ''} ${n.completado ? 'completed' : ''}`}
            onClick={() => { setNivelActual(i); setPreguntaActual(0); setMostrarExplicacion(false); setRespuestaSeleccionada(null); }}>
            {n.completado ? Icons.check : n.id}
          </button>
        ))}
      </div>

      <div className="nivel-content">
        <div className="nivel-info">
          <h4>Nivel {nivel.id}: {nivel.titulo}</h4>
          <div className="conceptos">
            {nivel.conceptos.map((c, i) => (
              <span key={i} className="concepto-tag">{c}</span>
            ))}
          </div>
          <div className="ejemplo">
            <strong>{Icons.lightbulb} Ejemplo:</strong>
            <p>{nivel.ejemplo}</p>
          </div>
        </div>

        <div className="pregunta-section">
          <div className="pregunta-header">
            <span>Pregunta {preguntaActual + 1}/{nivel.preguntas.length}</span>
            <span className="xp-nivel">+{nivel.xp / nivel.preguntas.length} XP</span>
          </div>
          <p className="pregunta-texto">{pregunta.texto}</p>
          
          <div className="opciones">
            {pregunta.opciones.map((op, i) => (
              <button key={i} className={`opcion ${respuestaSeleccionada !== null ? (i === pregunta.correcta ? 'correcta' : respuestaSeleccionada === i ? 'incorrecta' : '') : ''}`}
                onClick={() => respuestaSeleccionada === null && responder(i, i === pregunta.correcta)} disabled={respuestaSeleccionada !== null}>
                <span className="opcion-letter">{String.fromCharCode(65 + i)}</span>
                <span className="opcion-text">{op}</span>
              </button>
            ))}
          </div>

          {mostrarExplicacion && (
            <div className={`explicacion ${respuestaSeleccionada === pregunta.correcta ? 'correcta' : 'incorrecta'}`}>
              {respuestaSeleccionada === pregunta.correcta ? (
                <p>{Icons.check} Correcto! +10 XP</p>
              ) : (
                <p>{Icons.x} La respuesta correcta es {String.fromCharCode(65 + pregunta.correcta)}</p>
              )}
              <button className="siguiente-btn" onClick={siguientePregunta}>
                {esUltimaPregunta && esUltimoNivel ? <>{Icons.star} Finalizar</> : esUltimaPregunta ? 'Siguiente nivel' : 'Siguiente pregunta'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
