import { useState, useRef } from 'react';
import { exportarDatos, descargarArchivo, importarDatos, borrarTodo } from '../services/backupService';

export function GestionDatos() {
  const [mensaje, setMensaje] = useState('');
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportar = () => {
    const data = exportarDatos();
    const fecha = new Date().toISOString().split('T')[0];
    descargarArchivo(data, `studyos-backup-${fecha}.json`);
    setMensaje('Backup descargado correctamente');
    setTimeout(() => setMensaje(''), 3000);
  };

  const handleImportar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const result = importarDatos(event.target?.result as string);
      setMensaje(result.mensaje);
      if (result.success) {
        setTimeout(() => window.location.reload(), 2000);
      }
      setImporting(false);
    };
    
    reader.onerror = () => {
      setMensaje('Error al leer el archivo');
      setImporting(false);
    };
    
    reader.readAsText(file);
  };

  const handleBorrarTodo = () => {
    if (confirm('Estas seguro de borrar TODOS los datos? Esta accion no se puede deshacer.')) {
      if (confirm('¿Confirmas definitivamente? Se borrará todo incluyendo XP, Chat, Fotos, Memoria, etc.')) {
        borrarTodo();
      }
    }
  };

  return (
    <div className="gestion-datos">
      <h3>Gestion de Datos</h3>
      
      <div className="backup-actions">
        <div className="backup-card">
          <h4>Exportar</h4>
          <p>Guarda una copia de todos tus datos</p>
          <button onClick={handleExportar} className="btn-exportar">
            Descargar Backup
          </button>
        </div>

        <div className="backup-card">
          <h4>Importar</h4>
          <p>Restaura datos desde un archivo</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportar}
            style={{ display: 'none' }}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="btn-importar"
            disabled={importing}
          >
            {importing ? 'Importando...' : 'Seleccionar Archivo'}
          </button>
        </div>

        <div className="backup-card peligro">
          <h4>Peligro</h4>
          <p>Borra todos los datos de forma permanente</p>
          <button onClick={handleBorrarTodo} className="btn-borrar">
            Borrar Todo
          </button>
        </div>
      </div>

      {mensaje && (
        <div className={`mensaje-backup ${mensaje.includes('Backup') ? 'success' : 'error'}`}>
          {mensaje}
        </div>
      )}

      <div className="info-backup">
        <p><strong>Que se guarda:</strong> Perfil, XP, Chat, Fotos, Memoria, Planes, Examenes, Calendario, Logros</p>
      </div>
    </div>
  );
}