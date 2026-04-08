import { useState } from 'react';
import { useCharacter } from '../hooks/useCharacter';
import { useXPTotal } from '../hooks/useXP';
import { useRachaMaxima } from '../hooks/useActividad';
import { Icons } from '../icons';

export function CharacterPage() {
  const { character, avatares, actualizarStats, agregarHabit, toggleHabit, eliminarHabit, actualizarNombre, actualizarAvatar, actualizarMeta, getAvatarIcon } = useCharacter();
  const xpTotal = useXPTotal();
  const { rachaMax } = useRachaMaxima();
  const [mostrarModal, setMostrarModal] = useState(false);
  const [nuevaHabit, setNuevaHabit] = useState('');
  const [mostrarModalAvatar, setMostrarModalAvatar] = useState(false);

  const stats = [
    { key: 'knowledge' as const, label: 'Conocimiento', value: character.stats.knowledge, icon: Icons.brain, color: '#3B82F6' },
    { key: 'discipline' as const, label: 'Disciplina', value: character.stats.discipline, icon: Icons.star, color: '#8B5CF6' },
    { key: 'energy' as const, label: 'Energia', value: character.stats.energy, icon: Icons.fire, color: '#EF4444' },
    { key: 'wealth' as const, label: 'Riqueza', value: character.stats.wealth, icon: Icons.zap, color: '#F59E0B' },
  ];

  const handleAgregarHabit = () => {
    if (nuevaHabit.trim()) {
      agregarHabit(nuevaHabit.trim());
      setNuevaHabit('');
      setMostrarModal(false);
    }
  };

  const nivelGlobal = Math.floor(xpTotal / 300) + 1;

  return (
    <div className="character-page">
      <header className="page-header">
        <h1>Personaje</h1>
      </header>

      <div className="character-hero">
        <div className="avatar-selector" onClick={() => setMostrarModalAvatar(true)}>
          <div className="avatar-grande glass-card premium-glow">
            {character.avatar === 'estudiante' ? (
              <img src="/student_avatar_boy_1775588625297.png" alt="Avatar" className="premium-avatar-img" />
            ) : (
              Icons[getAvatarIcon()]
            )}
          </div>
          <span className="cambiar-avatar">Cambiar Avatar</span>
        </div>
        <div className="character-info">
          <input type="text" className="nombre-input" value={character.nombre} onChange={(e) => actualizarNombre(e.target.value)} placeholder="Tu nombre" />
          <div className="titulo-nivel">
            <span className="badge-nivel">{character.titulo}</span>
            <span className="nivel-label">Nivel {nivelGlobal}</span>
          </div>
          <div className="xp-bar-container">
            <div className="xp-bar">
              <div className="xp-fill" style={{ width: `${((xpTotal % 300) / 300) * 100}%` }} />
            </div>
            <span className="xp-texto">{xpTotal} / {nivelGlobal * 300} XP</span>
          </div>
          <div className="racha-global">{Icons.fire}<span>{rachaMax} dias de racha</span></div>
        </div>
      </div>

      <section className="stats-section">
        <h2>Atributos</h2>
        <div className="stats-grid-character">
          {stats.map(stat => (
            <div key={stat.key} className="stat-card-character">
              <div className="stat-icon" style={{ backgroundColor: stat.color }}>{stat.icon}</div>
              <div className="stat-content">
                <span className="stat-label">{stat.label}</span>
                <div className="stat-bar">
                  <div className="stat-fill" style={{ width: `${stat.value}%`, backgroundColor: stat.color }} />
                </div>
                <div className="stat-controls">
                  <button onClick={() => actualizarStats(stat.key, stat.value - 10)}>-</button>
                  <span>{stat.value}</span>
                  <button onClick={() => actualizarStats(stat.key, stat.value + 10)}>+</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="habits-section">
        <div className="section-header">
          <h2>Habitos Diarios</h2>
          <button className="add-habit-btn" onClick={() => setMostrarModal(true)}>{Icons.plus} Anadir</button>
        </div>
        {character.habits.length === 0 ? (
          <div className="empty-habits"><p>Aun no tienes habitos. Anade uno para empezar!</p></div>
        ) : (
          <div className="habits-list">
            {character.habits.map(habit => (
              <div key={habit.id} className={`habit-card ${habit.completedToday ? 'completed' : ''}`}>
                <button className="habit-check" onClick={() => toggleHabit(habit.id)}>{habit.completedToday && Icons.check}</button>
                <div className="habit-info">
                  <span className="habit-name">{habit.name}</span>
                  <span className="habit-streak">{Icons.fire} {habit.streak} dias</span>
                </div>
                <button className="habit-delete" onClick={() => eliminarHabit(habit.id)}>{Icons.trash}</button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="trophies-section">
        <h2>Galeria de Trofeos</h2>
        <div className="trophies-grid">
          {character.trophies.map(trophy => (
            <div key={trophy.id} className={`trophy-card ${trophy.unlocked ? 'unlocked' : 'locked'}`}>
              <div className="trophy-icon">{Icons[trophy.icon] || Icons.star}</div>
              <span className="trophy-name">{trophy.name}</span>
              <span className="trophy-desc">{trophy.description}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="income-section">
        <h2>Ingresos</h2>
        <div className="income-card">
          <div className="income-header">
            <span className="income-label">Meta mensual</span>
            <input type="number" className="meta-input" value={character.metaIngresos} onChange={(e) => actualizarMeta(Number(e.target.value))} />
            <span>EUR</span>
          </div>
          <div className="income-progress">
            <div className="income-bar">
              <div className="income-fill" style={{ width: `${Math.min((character.ingresosMensuales.reduce((a,b) => a+b, 0) / character.metaIngresos) * 100, 100)}%` }} />
            </div>
            <span className="income-actual">{character.ingresosMensuales.reduce((a,b) => a+b, 0)}EUR / {character.metaIngresos}EUR</span>
          </div>
        </div>
      </section>

      {mostrarModal && (
        <div className="modal-overlay" onClick={() => setMostrarModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Nuevo Habito</h3>
            <input type="text" placeholder="Nombre del habito..." value={nuevaHabit} onChange={(e) => setNuevaHabit(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAgregarHabit()} autoFocus />
            <div className="modal-actions">
              <button onClick={() => setMostrarModal(false)}>Cancelar</button>
              <button className="primary" onClick={handleAgregarHabit}>Anadir</button>
            </div>
          </div>
        </div>
      )}

      {mostrarModalAvatar && (
        <div className="modal-overlay" onClick={() => setMostrarModalAvatar(false)}>
          <div className="modal avatar-modal" onClick={e => e.stopPropagation()}>
            <h3>Elige tu Avatar</h3>
            <div className="avatares-grid">
              {avatares.map(av => (
                <button key={av.id} className={`avatar-option glass-card ${character.avatar === av.id ? 'selected' : ''}`}
                  onClick={() => { actualizarAvatar(av.id); setMostrarModalAvatar(false); }}>
                  <div className="avatar-icon-wrapper">
                    {av.id === 'estudiante' ? (
                       <img src="/student_avatar_boy_1775588625297.png" style={{width: '100%', height: '100%', borderRadius: '50%'}} />
                    ) : (
                      Icons[av.icon] || Icons.user
                    )}
                  </div>
                  <span className="avatar-label">{av.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
