import { useLogros } from '../hooks/useLogros';
import { Icons } from '../icons';

export function LogrosPanel() {
  const { logros, logrosObtenidos, logrosTotales, porcentaje } = useLogros();

  return (
    <div className="logros-panel">
      <div className="logros-header">
        <h3>Logros</h3>
        <span className="logros-count">{logrosObtenidos}/{logrosTotales}</span>
      </div>
      
      <div className="logros-progress">
        <div className="logros-bar">
          <div className="logros-fill" style={{ width: `${porcentaje}%` }}></div>
        </div>
        <span className="logros-porcentaje">{porcentaje}%</span>
      </div>

      <div className="logros-grid">
        {logros.map(logro => (
          <div 
            key={logro.id} 
            className={`logro-card ${logro.fechaObtenido ? 'obtained' : 'locked'}`}
            title={logro.descripcion}
          >
            <span className="logro-icon">{Icons[logro.icono] || Icons.star}</span>
            <span className="logro-nombre">{logro.nombre}</span>
            {logro.progreso !== undefined && !logro.fechaObtenido && (
              <div className="logro-progress-mini">
                <div 
                  className="logro-progress-fill" 
                  style={{ width: `${(logro.progreso / (logro.objetivo || 1)) * 100}%` }}
                ></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}