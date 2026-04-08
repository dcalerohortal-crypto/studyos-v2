import { useState, useRef } from 'react';
import { useFotos } from '../hooks/useFotos';
import { Icons } from '../icons';

interface FotosProps {
  asignatura: string;
  nombreAsignatura: string;
}

export function ComponenteFotos({ asignatura, nombreAsignatura }: FotosProps) {
  const { fotos, procesando, procesarFoto, eliminarFoto } = useFotos(asignatura, nombreAsignatura);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<'plan' | 'practicar' | 'corregir' | 'explicar' | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const opciones = [
    { id: 'plan', label: 'Anadir al Plan', desc: 'Identifica temas y sugiere estudio', icono: Icons.clipboard },
    { id: 'practicar', label: 'Practicar', desc: 'Genera 5 preguntas con respuestas', icono: Icons.pencil },
    { id: 'corregir', label: 'Corregir', desc: 'Evalua ejercicios y corrige errores', icono: Icons.check },
    { id: 'explicar', label: 'Explicar', desc: 'Explica el contenido con analogias', icono: Icons.lightbulb },
  ] as const;

  const handleFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !opcionSeleccionada) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setVistaPrevia(base64);
      await procesarFoto(base64, opcionSeleccionada);
      setVistaPrevia(null);
      setOpcionSeleccionada(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const seleccionarOpcion = (id: string) => {
    setOpcionSeleccionada(id as typeof opcionSeleccionada);
    fileInputRef.current?.click();
  };

  const formatearFecha = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('es-ES', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    });
  };

  const getIconoTipo = (tipo: string) => {
    const icons: Record<string, any> = {
      plan: Icons.clipboard, practicar: Icons.pencil, corregir: Icons.check, explicar: Icons.lightbulb
    };
    return icons[tipo] || Icons.camera;
  };

  return (
    <div className="fotos-component">
      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFoto} style={{ display: 'none' }} disabled={procesando} />

      {procesando && (
        <div className="procesando-overlay">
          <div className="procesando-spinner">{Icons.loader}</div>
          <p>Procesando imagen con IA...</p>
        </div>
      )}

      {vistaPrevia && (
        <div className="vista-previa-modal">
          <img src={vistaPrevia} alt="Preview" />
          <p>Procesando...</p>
        </div>
      )}

      <div className="opciones-fotos">
        <h3>Elige una opcion</h3>
        <div className="opciones-grid">
          {opciones.map(op => (
            <button key={op.id} className={`opcion-btn ${opcionSeleccionada === op.id ? 'selected' : ''}`} onClick={() => seleccionarOpcion(op.id)} disabled={procesando}>
              <span className="opcion-icon">{op.icono}</span>
              <span className="opcion-label">{op.label}</span>
              <span className="opcion-desc">{op.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {fotos.length > 0 && (
        <div className="fotos-historial">
          <h3>Historial ({fotos.length})</h3>
          <div className="fotos-list">
            {fotos.map(foto => (
              <div key={foto.id} className="foto-card">
                <div className="foto-header">
                  <img src={foto.imagen} alt="Foto" className="foto-thumbnail" />
                  <div className="foto-info">
                    <span className="foto-tipo">{getIconoTipo(foto.tipo)} {foto.tipo}</span>
                    <span className="foto-fecha">{formatearFecha(foto.fecha)}</span>
                  </div>
                  <button className="foto-delete" onClick={() => eliminarFoto(foto.id)}>{Icons.trash}</button>
                </div>
                <div className="foto-resultado">
                  <pre>{foto.resultado}</pre>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {fotos.length === 0 && !procesando && (
        <div className="fotos-empty">
          <span>{Icons.camera}</span>
          <p>Sube una foto de tus apuntes, ejercicios o examenes</p>
          <p className="hint">Elige una opcion arriba para comenzar</p>
        </div>
      )}
    </div>
  );
}
