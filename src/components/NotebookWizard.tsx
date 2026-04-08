import { useState } from 'react';
import { Icons } from '../icons';
import { useNotebooks } from '../hooks/useNotebooks';

interface WizardData {
  asignatura: string;
  nombre: string;
  temario: string[];
  dificultad: string;
  archivos: string[];
  analisisIA: boolean;
}

interface NotebookWizardProps {
  onClose: () => void;
  onCreate: (data: WizardData) => void;
}

const ASIGNATURAS = [
  { id: 'matematicas', nombre: 'Matematicas', icon: 'target' as const, color: '#3B82F6' },
  { id: 'fisica', nombre: 'Fisica', icon: 'zap' as const, color: '#8B5CF6' },
  { id: 'quimica', nombre: 'Quimica', icon: 'flask' as const, color: '#10B981' },
  { id: 'lengua', nombre: 'Lengua', icon: 'book' as const, color: '#F59E0B' },
  { id: 'ingles', nombre: 'Ingles', icon: 'mail' as const, color: '#EF4444' },
  { id: 'historia', nombre: 'Historia', icon: 'compass' as const, color: '#EC4899' },
];

const TEMARIOS: Record<string, string[]> = {
  matematicas: ['Algebra', 'Geometria', 'Trigonometria', 'Estadistica', 'Calculo'],
  fisica: ['Cinematica', 'Dinamica', 'Energia', 'Ondas', 'Electricidad'],
  quimica: ['Tabla Periodica', 'Enlaces', 'Reacciones', 'Estequiometria', 'Acidos y Bases'],
  lengua: ['Gramatica', 'Literatura', 'Comprension Lectora', 'Ortografia', 'Redaccion'],
  ingles: ['Grammar', 'Vocabulary', 'Reading', 'Writing', 'Listening'],
  historia: ['Edad Media', 'Edad Moderna', 'Edad Contemporanea', 'Geografia', 'Arte y Cultura'],
};

const DIFICULTADES = [
  { id: 'basico', label: 'Basico', color: '#10B981', desc: 'Conceptos fundamentales' },
  { id: 'intermedio', label: 'Intermedio', color: '#F59E0B', desc: 'Nivel estandar' },
  { id: 'avanzado', label: 'Avanzado', color: '#EF4444', desc: 'Contenido complejo' },
];

export function NotebookWizard({ onClose, onCreate }: NotebookWizardProps) {
  const { addNotebook } = useNotebooks();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<WizardData>({
    asignatura: '',
    nombre: '',
    temario: [],
    dificultad: 'intermedio',
    archivos: [],
    analisisIA: false,
  });

  const updateData = (partial: Partial<WizardData>) => {
    setData(prev => ({ ...prev, ...partial }));
  };

  const next = () => setStep(s => Math.min(s + 1, 7));
  const prev = () => setStep(s => Math.max(s - 1, 1));

  const handleCreate = () => {
    addNotebook(data);
    onCreate(data);
    onClose();
  };

  const progress = ((step - 1) / 6) * 100;

  return (
    <div className="wizard-overlay" onClick={onClose}>
      <div className="wizard-modal" onClick={e => e.stopPropagation()}>
        <div className="wizard-header">
          <h2>Crear Nuevo Cuaderno</h2>
          <button className="wizard-close-btn" onClick={onClose}>{Icons.x}</button>
        </div>

        <div className="wizard-progress">
          <div className="wizard-progress-bar">
            <div className="wizard-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="wizard-step-label">Paso {step} de 7</span>
        </div>

        <div className="wizard-body">
          {step === 1 && (
            <div className="wizard-step">
              <h3>1. Elige tu asignatura</h3>
              <p className="wizard-subtitle">¿De qué quieres estudiar?</p>
              <div className="asignatura-grid">
                {ASIGNATURAS.map(asig => (
                  <button
                    key={asig.id}
                    className={`asignatura-card ${data.asignatura === asig.id ? 'selected' : ''}`}
                    style={{ '--accent': asig.color } as React.CSSProperties}
                    onClick={() => updateData({ asignatura: asig.id })}
                  >
                    <span className="asignatura-icon">{Icons[asig.icon]}</span>
                    <span className="asignatura-name">{asig.nombre}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="wizard-step">
              <h3>2. Nombre del cuaderno</h3>
              <p className="wizard-subtitle">¿Cómo quieres llamarlo?</p>
              <input
                type="text"
                className="wizard-input"
                placeholder="Ej: Repaso Trimestre 3"
                value={data.nombre}
                onChange={e => updateData({ nombre: e.target.value })}
                autoFocus
              />
            </div>
          )}

          {step === 3 && (
            <div className="wizard-step">
              <h3>3. Selecciona los temas</h3>
              <p className="wizard-subtitle">¿Qué temas quieres incluir?</p>
              <div className="temario-grid">
                {(TEMARIOS[data.asignatura] || ['Tema 1', 'Tema 2', 'Tema 3', 'Tema 4', 'Tema 5']).map(tema => {
                  const isSelected = data.temario.includes(tema);
                  return (
                    <button
                      key={tema}
                      className={`tema-chip ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        const nuevos = isSelected
                          ? data.temario.filter(t => t !== tema)
                          : [...data.temario, tema];
                        updateData({ temario: nuevos });
                      }}
                    >
                      {isSelected && <span className="tema-check">{Icons.check}</span>}
                      {tema}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="wizard-step">
              <h3>4. Nivel de dificultad</h3>
              <p className="wizard-subtitle">¿Cuál es tu nivel actual?</p>
              <div className="dificultad-grid">
                {DIFICULTADES.map(dif => (
                  <button
                    key={dif.id}
                    className={`dificultad-card ${data.dificultad === dif.id ? 'selected' : ''}`}
                    onClick={() => updateData({ dificultad: dif.id })}
                  >
                    <span className="dificultad-dot" style={{ backgroundColor: dif.color }} />
                    <span className="dificultad-label">{dif.label}</span>
                    <span className="dificultad-desc">{dif.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="wizard-step">
              <h3>5. Sube tus apuntes</h3>
              <p className="wizard-subtitle">Arrastra archivos o haz clic para subir</p>
              <div className="upload-zone">
                {Icons.camera}
                <p>Arrastra aquí tus archivos</p>
                <span className="upload-hint">PDF, imágenes, texto</span>
              </div>
              {data.archivos.length > 0 && (
                <div className="uploaded-files">
                  {data.archivos.map((f, i) => (
                    <div key={i} className="uploaded-file">
                      {Icons.file}
                      <span>{f}</span>
                      <button onClick={() => updateData({ archivos: data.archivos.filter((_, idx) => idx !== i) })}>
                        {Icons.x}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="wizard-step">
              <h3>6. Analizando con IA</h3>
              <p className="wizard-subtitle">Procesando tu contenido...</p>
              <div className="ia-analysis">
                <div className="ia-spinner">{Icons.loader}</div>
                <ul className="ia-steps">
                  <li className="ia-done">{Icons.check} Leyendo contenido</li>
                  <li className="ia-done">{Icons.check} Identificando temas clave</li>
                  <li className="ia-active">{Icons.loader} Generando plan de estudio</li>
                  <li className="ia-pending">Creando cuestionarios</li>
                </ul>
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="wizard-step">
              <h3>7. Resumen y confirmación</h3>
              <p className="wizard-subtitle">Revisa antes de crear</p>
              <div className="wizard-summary glass-card">
                <div className="summary-row">
                  <span className="summary-label">Asignatura</span>
                  <span className="summary-value">{Icons[ASIGNATURAS.find(a => a.id === data.asignatura)?.icon || 'book']} {ASIGNATURAS.find(a => a.id === data.asignatura)?.nombre}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Nombre</span>
                  <span className="summary-value">{data.nombre || 'Sin nombre'}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Temas</span>
                  <span className="summary-value">{data.temario.length} seleccionados</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Dificultad</span>
                  <span className="summary-value">{DIFICULTADES.find(d => d.id === data.dificultad)?.label}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="wizard-footer">
          {step > 1 ? (
            <button className="wizard-btn secondary" onClick={prev}>
              {Icons.chevronLeft} Atrás
            </button>
          ) : (
            <button className="wizard-btn ghost" onClick={onClose}>Cancelar</button>
          )}
          {step < 7 ? (
            <button
              className="wizard-btn primary"
              onClick={next}
              disabled={step === 1 && !data.asignatura}
            >
              Siguiente {Icons.chevronRight}
            </button>
          ) : (
            <button className="wizard-btn create" onClick={handleCreate}>
              {Icons.plus} Crear Cuaderno
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
