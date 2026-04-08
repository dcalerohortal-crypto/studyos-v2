import { useState } from 'react';
import { useSimulacros, type Simulacro, type PreguntaExamen } from '../hooks/useSimulacros';
import { Icons } from '../icons';

interface SimulacroExamenProps {
  asignatura: string;
  nombreAsignatura: string;
}

export function SimulacroExamen({ asignatura, nombreAsignatura }: SimulacroExamenProps) {
  const { simulacros, generando, generarSimulacro, responderPregunta, corregirSimulacro, eliminarSimulacro } = useSimulacros(asignatura);
  const [simulacroActual, setSimulacroActual] = useState<Simulacro | null>(null);
  const [temaInput, setTemaInput] = useState('');

  const handleGenerar = async () => {
    try {
      const nuevo = await generarSimulacro(`Examen de ${nombreAsignatura}`, 10, temaInput || undefined);
      setSimulacroActual(nuevo);
    } catch (error) {
      console.error('Error generating exam:', error);
    }
  };

  const handleResponder = (preguntaId: string, respuesta: number) => {
    if (!simulacroActual) return;
    responderPregunta(simulacroActual.id, preguntaId, respuesta);
    setSimulacroActual({
      ...simulacroActual,
      respuestas: { ...simulacroActual.respuestas, [preguntaId]: respuesta }
    });
  };

  const handleCorregir = () => {
    if (!simulacroActual) return;
    corregirSimulacro(simulacroActual.id);
    const corregido = simulacros.find(s => s.id === simulacroActual.id);
    if (corregido) setSimulacroActual(corregido);
  };

  const preguntasRespondidas = simulacroActual ? Object.keys(simulacroActual.respuestas).length : 0;
  const totalPreguntas = simulacroActual?.preguntas.length || 0;

  if (simulacroActual) {
    return (
      <div className="simulacro-en-curso">
        <div className="simulacro-header">
          <button onClick={() => setSimulacroActual(null)} className="back-btn">
            {Icons.chevronLeft} Volver
          </button>
          <div className="simulacro-progress">
            <span>{preguntasRespondidas}/{totalPreguntas} preguntas</span>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${(preguntasRespondidas / totalPreguntas) * 100}%` }} />
            </div>
          </div>
          {simulacroActual.corregido && (
            <div className={`nota-display ${simulacroActual.nota ? (simulacroActual.nota >= 5 ? 'aprobado' : 'suspenso') : ''}`}>
              Nota: {simulacroActual.nota || '-'}
            </div>
          )}
        </div>

        <div className="preguntas-list">
          {simulacroActual.preguntas.map((pregunta, index) => (
            <div key={pregunta.id} className={`pregunta-card ${simulacroActual.respuestas[pregunta.id] !== undefined ? 'respondida' : ''}`}>
              <div className="pregunta-header">
                <span className="pregunta-num">Pregunta {index + 1}</span>
                {pregunta.tema && <span className="pregunta-tema">{pregunta.tema}</span>}
              </div>
              <p className="pregunta-texto">{pregunta.pregunta}</p>
              
              <div className="opciones">
                {pregunta.opciones.map((opcion, optIndex) => {
                  const estaSeleccionada = simulacroActual.respuestas[pregunta.id] === optIndex;
                  const esCorrecta = pregunta.correcta === optIndex;
                  let clase = 'opcion';
                  if (simulacroActual.corregido) {
                    if (esCorrecta) clase += ' correcta';
                    else if (estaSeleccionada) clase += ' incorrecta';
                  } else if (estaSeleccionada) {
                    clase += ' seleccionada';
                  }
                  return (
                    <button key={optIndex} className={clase}
                      onClick={() => !simulacroActual.corregido && handleResponder(pregunta.id, optIndex)}
                      disabled={simulacroActual.corregido}>
                      <span className="opcion-letter">{String.fromCharCode(65 + optIndex)}</span>
                      <span className="opcion-text">{opcion}</span>
                    </button>
                  );
                })}
              </div>

              {simulacroActual.corregido && (
                <div className={`explicacion ${esCorrectaLocal(simulacroActual.respuestas[pregunta.id], pregunta) ? 'correcta' : 'incorrecta'}`}>
                  <p><strong>
                    {esCorrectaLocal(simulacroActual.respuestas[pregunta.id], pregunta) 
                      ? <>{Icons.check} Correcto</> 
                      : <>{Icons.x} Incorrecto</>}
                  </strong></p>
                  <p>{pregunta.explicacion}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {!simulacroActual.corregido && (
          <button className="corregir-btn" onClick={handleCorregir} disabled={preguntasRespondidas < totalPreguntas}>
            Corregir Examen
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="simulacro-panel">
      <div className="simulacro-intro">
        <h3>Simulacro de Examen</h3>
        <p>Pon a prueba tus conocimientos con preguntas generadas por IA</p>
        <div className="tema-input">
          <input type="text" value={temaInput} onChange={(e) => setTemaInput(e.target.value)} placeholder="Tema especifico (opcional)" />
        </div>
          <button className="generar-btn" onClick={handleGenerar} disabled={generando}>
            {generando ? <>{Icons.loader} Generando...</> : <>{Icons.target} Generar Examen</>}
          </button>
      </div>

      {simulacros.length > 0 && (
        <div className="simulacros-anteriores">
          <h4>Examenes anteriores</h4>
          <div className="simulacros-list">
            {simulacros.map(s => (
              <div key={s.id} className="simulacro-item">
                <div className="simulacro-info">
                  <span className="simulacro-titulo">{s.titulo}</span>
                  <span className="simulacro-fecha">{new Date(s.fecha).toLocaleDateString('es-ES')}</span>
                </div>
                {s.corregido ? (
                  <span className={`simulacro-nota ${s.nota && s.nota >= 5 ? 'aprobado' : 'suspenso'}`}>{s.nota}</span>
                ) : (
                  <span className="simulacro-pendiente">Pendiente</span>
                )}
                <button className="eliminar-simulacro" onClick={() => eliminarSimulacro(s.id)}>{Icons.trash}</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function esCorrectaLocal(respuesta: number | undefined, pregunta: PreguntaExamen): boolean {
  return respuesta === pregunta.correcta;
}
