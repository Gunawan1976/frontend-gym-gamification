import React, { useState, useEffect } from 'react';
import { useGameState } from '../context/GameStateContext';
import { movementApi, type Movement } from '../services/api';
import Card from '../components/Card/Card';
import ProgressBar from '../components/ProgressBar/ProgressBar';
import Button from '../components/Button/Button';
import { PlusCircle, Dumbbell, Zap, Shield } from 'lucide-react';

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: '#2e7d32',
  Intermediate: '#f88400',
  Advanced: '#bc0100',
};

const CLASS_ICONS: Record<string, string> = {
  Warrior: '🛡️',
  Rogue: '🗡️',
  Mage: '🔮',
};

// Preset reps & duration per intensity level (read-only, tidak bisa diubah manual)
const INTENSITY_PRESETS: Record<'EASY' | 'MEDIUM' | 'HARD', { reps: number; duration: number; label: string; desc: string }> = {
  EASY:   { reps: 8,  duration: 5,  label: 'EASY',   desc: '8 reps • 5 min' },
  MEDIUM: { reps: 12, duration: 10, label: 'MEDIUM', desc: '12 reps • 10 min' },
  HARD:   { reps: 20, duration: 15, label: 'HARD',   desc: '20 reps • 15 min' },
};

export const Dashboard: React.FC = () => {
  const { hero, logWorkout, quests, workouts } = useGameState();

  // Movement data dari API
  const [movements, setMovements] = useState<Movement[]>([]);
  const [groupedMovements, setGroupedMovements] = useState<Record<string, Movement[]>>({});
  const [loadingMovements, setLoadingMovements] = useState(true);

  // Form state
  const [selectedMovement, setSelectedMovement] = useState<Movement | null>(null);

  // Intensity diambil dari tingkat kesulitan hero saat register
  const getHeroIntensity = (diff?: string): 'EASY' | 'MEDIUM' | 'HARD' => {
    if (diff === 'Easy') return 'EASY';
    if (diff === 'Hard') return 'HARD';
    return 'MEDIUM'; // Default 'Normal'
  };
  const intensity = getHeroIntensity(hero?.difficulty);

  // Reps & duration otomatis dari preset intensity (tidak bisa diubah manual)
  const preset = INTENSITY_PRESETS[intensity];

  // Fetch movements berdasarkan class hero saat ini
  useEffect(() => {
    if (!hero) return;
    setLoadingMovements(true);
    movementApi
      .getByClass(hero.class)
      .then((res) => {
        setMovements(res.data);
        setGroupedMovements(res.grouped);
        // Set default ke gerakan pertama
        if (res.data.length > 0) setSelectedMovement(res.data[0]);
      })
      .catch(console.error)
      .finally(() => setLoadingMovements(false));
  }, [hero?.class]);

  if (!hero) return null;

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMovement) return;
    logWorkout(selectedMovement.name, preset.reps, preset.duration, intensity);
  };

  const getIntensityColor = (inten: string) => {
    if (inten === 'EASY') return '#2e7d32';
    if (inten === 'MEDIUM') return '#f88400';
    return '#bc0100';
  };

  const activeQuests = quests.filter((q) => !q.isCompleted).slice(0, 3);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
      <div
        style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}
        className="rpg-dashboard-grid"
      >
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Hero Stats */}
          <Card title={`${hero.name} status`}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{
                fontSize: '48px', width: '72px', height: '72px',
                border: '4px solid var(--on-surface)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                backgroundColor: 'var(--surface-container-low)'
              }}>
                {CLASS_ICONS[hero.class]}
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ textTransform: 'uppercase', fontSize: '18px', fontWeight: 'bold' }}>
                  LVL {hero.level} {hero.class}
                </h4>
                <div style={{ fontSize: '12px', color: 'var(--on-surface-variant)', fontWeight: 'bold', marginTop: '4px' }}>
                  EXP: {hero.xp} / {hero.maxXp}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <ProgressBar value={hero.xp} max={hero.maxXp} variant="xp" label="Experience Points (XP)" />
              <ProgressBar value={hero.hp} max={hero.maxHp} variant="hp" label="Stamina (HP)" />
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
              gap: '8px', marginTop: '20px', textAlign: 'center',
              fontWeight: 'bold', textTransform: 'uppercase', fontSize: '12px'
            }}>
              {[
                { label: '💪 STR', value: hero.strength, color: 'var(--primary)' },
                { label: '⚡ AGI', value: hero.agility, color: 'var(--secondary-container)' },
                { label: '🔮 INT', value: hero.intelligence, color: '#0288d1' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ border: '2px solid var(--on-surface)', padding: '8px', backgroundColor: 'var(--surface-container-low)' }}>
                  <div style={{ color }}>{label}</div>
                  <div style={{ fontSize: '18px', marginTop: '4px' }}>{value}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Log Workout — dropdown dari API berdasarkan class */}
          <Card title="Log Active Exercise">
            <form onSubmit={handleLog} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              {/* Pilih Gerakan */}
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>
                  Exercise ({hero.class} Class Affinity)
                </label>
                {loadingMovements ? (
                  <div style={{ padding: '8px', border: '2px solid var(--on-surface)', fontSize: '12px', color: 'var(--on-surface-variant)', fontFamily: 'var(--font-mono)' }}>
                    Loading movements...
                  </div>
                ) : (
                  <select
                    value={selectedMovement?.movementId ?? ''}
                    onChange={(e) => {
                      const found = movements.find((m) => m.movementId === e.target.value);
                      setSelectedMovement(found ?? null);
                    }}
                    style={{
                      fontFamily: 'var(--font-mono)', width: '100%', padding: '8px',
                      border: '2px solid var(--on-surface)', backgroundColor: 'var(--surface-container-lowest)',
                      fontSize: '13px', outline: 'none', borderRadius: '0px'
                    }}
                  >
                    {Object.entries(groupedMovements).map(([muscle, mvs]) => (
                      <optgroup key={muscle} label={`── ${muscle.toUpperCase()} ──`}>
                        {mvs.map((m) => (
                          <option key={m.movementId} value={m.movementId}>
                            {m.name} (+{m.baseXp} XP)
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                )}
              </div>

              {/* Movement Info Badge */}
              {selectedMovement && (
                <div style={{
                  padding: '10px 12px', border: '2px solid var(--on-surface)',
                  backgroundColor: 'var(--surface-container-low)',
                  display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', fontSize: '11px', fontFamily: 'var(--font-mono)'
                }}>
                  {/* Difficulty */}
                  <span style={{
                    padding: '2px 8px', fontWeight: 'bold', textTransform: 'uppercase',
                    border: `2px solid ${DIFFICULTY_COLORS[selectedMovement.difficulty]}`,
                    color: DIFFICULTY_COLORS[selectedMovement.difficulty]
                  }}>
                    {selectedMovement.difficulty}
                  </span>
                  {/* Primary muscle */}
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.8 }}>
                    <Shield size={12} /> {selectedMovement.primaryMuscle}
                  </span>
                  {/* Equipment */}
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.8 }}>
                    <Dumbbell size={12} /> {selectedMovement.equipment.join(', ')}
                  </span>
                  {/* XP & Stamina */}
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--primary)', fontWeight: 'bold' }}>
                    <Zap size={12} /> +{selectedMovement.baseXp} XP / −{selectedMovement.staminaCost} STA
                  </span>
                  {/* Secondary muscles */}
                  {selectedMovement.secondaryMuscle.length > 0 && (
                    <span style={{ opacity: 0.6, width: '100%' }}>
                      Secondary: {selectedMovement.secondaryMuscle.join(', ')}
                    </span>
                  )}
                </div>
              )}

              {/* Intensity Selector dengan preview preset */}
              {/* <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>
                  Intensity (Locked to Hero Difficulty)
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                  {(['EASY', 'MEDIUM', 'HARD'] as const).map((lvl) => {
                    const p = INTENSITY_PRESETS[lvl];
                    const color = getIntensityColor(lvl);
                    const isActive = intensity === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        disabled
                        style={{
                          fontFamily: 'var(--font-mono)',
                          padding: '10px 6px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '4px',
                          backgroundColor: isActive ? color : 'var(--surface-container-lowest)',
                          color: isActive ? '#fff' : 'var(--on-surface)',
                          border: isActive ? `3px solid ${color}` : '2px solid var(--on-surface)',
                          borderRadius: '0px',
                          cursor: 'default',
                          outline: 'none',
                          opacity: isActive ? 1 : 0.4,
                        }}
                      >
                        <span style={{ fontSize: '12px', fontWeight: 'bold', letterSpacing: '1px' }}>{lvl}</span>
                        <span style={{
                          fontSize: '10px',
                          opacity: isActive ? 0.9 : 0.55,
                          fontWeight: 'normal',
                          textAlign: 'center',
                          lineHeight: 1.4,
                        }}>
                          {p.reps} reps<br />{p.duration} min
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div> */}

              {/* Reps & Duration — READ ONLY, diisi otomatis dari preset intensity */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {[{ label: 'Reps Accomplished', value: preset.reps, unit: 'reps' }, { label: 'Duration (Minutes)', value: preset.duration, unit: 'min' }].map(({ label, value, unit }) => (
                  <div key={label}>
                    <label style={{
                      display: 'block', marginBottom: '4px',
                      fontSize: '12px', fontWeight: 700, textTransform: 'uppercase'
                    }}>
                      {label}
                    </label>
                    <div style={{
                      fontFamily: 'var(--font-mono)',
                      padding: '8px 12px',
                      border: `2px solid ${getIntensityColor(intensity)}`,
                      backgroundColor: 'var(--surface-container-lowest)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: getIntensityColor(intensity),
                      userSelect: 'none',
                    }}>
                      <span>{value}</span>
                      <span style={{ fontSize: '11px', opacity: 0.6, fontWeight: 'normal' }}>{unit}</span>
                    </div>
                    <div style={{ fontSize: '10px', marginTop: '3px', opacity: 0.5, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Auto-set by intensity
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="submit"
                style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                disabled={!selectedMovement || loadingMovements}
              >
                <PlusCircle size={16} />
                Slay Workout & Claim XP
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Column: Quests & Logs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Active Quests */}
          <Card title="Active Quests">
            {activeQuests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', fontSize: '14px', color: 'var(--on-surface-variant)' }}>
                No active quests! Check the Quest Board.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {activeQuests.map((quest) => (
                  <div key={quest.id} style={{
                    border: '2px solid var(--on-surface)', padding: '12px',
                    backgroundColor: 'var(--surface-container-low)',
                    display: 'flex', flexDirection: 'column', gap: '8px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '13px', textTransform: 'uppercase' }}>
                        {quest.title}
                      </span>
                      <span style={{
                        fontSize: '11px', backgroundColor: 'var(--secondary-container)',
                        color: 'var(--on-background)', padding: '2px 6px',
                        fontWeight: 'bold', border: '1px solid var(--on-surface)'
                      }}>
                        +{quest.xpReward} XP
                      </span>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--on-surface-variant)' }}>{quest.description}</p>
                    <ProgressBar value={quest.currentProgress} max={quest.targetProgress} variant="stamina" showText={true} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Workout Logs */}
          <Card title="Recent Battle Logs">
            {workouts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 0', fontSize: '14px', color: 'var(--on-surface-variant)' }}>
                No battle logs recorded yet. Go log a workout to unlock stats!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {workouts.slice(0, 5).map((w) => (
                  <div key={w.id} style={{
                    border: '2px solid var(--on-surface)', padding: '8px 12px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    backgroundColor: 'var(--surface-container-lowest)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '18px' }}>{CLASS_ICONS[hero.class]}</span>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase' }}>{w.type}</div>
                        <div style={{ fontSize: '11px', color: 'var(--on-surface-variant)' }}>
                          {w.reps > 0 ? `${w.reps} reps` : ''}{w.reps > 0 && w.duration > 0 ? ' • ' : ''}{w.duration > 0 ? `${w.duration} mins` : ''} • {w.intensity}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                      <span style={{ color: 'var(--primary-container)', fontWeight: 'bold', fontSize: '13px' }}>
                        +{w.xpEarned} XP
                      </span>
                      <span style={{ fontSize: '9px', color: 'var(--on-surface-variant)' }}>{w.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .rpg-dashboard-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
