import React from 'react';
import { useGameState } from '../context/GameStateContext';
import Card from '../components/Card/Card';

export const CharacterProfile: React.FC = () => {
  const { hero, badges, workouts } = useGameState();

  if (!hero) return null;

  // Mock inventory items unlocked by leveling up
  const inventoryItems = [
    { name: 'Dumbbell of Iron Might', description: 'Unlocked at Level 1. Grants +2 Strength.', icon: '🏋️', minLevel: 1 },
    { name: 'Running Boots of Speed', description: 'Unlocked at Level 2. Grants +3 Agility.', icon: '👟', minLevel: 2 },
    { name: 'Scroll of Meditation', description: 'Unlocked at Level 3. Grants +4 Intellect.', icon: '📜', minLevel: 3 },
    { name: 'Crown of Gym Leadership', description: 'Unlocked at Level 5. Glorious golden crown.', icon: '👑', minLevel: 5 }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'window.innerWidth > 768 ? "1fr 1fr" : "1fr"', gap: '24px' }} className="rpg-profile-grid">
        
        {/* Left Column: Attributes & Inventory */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Detailed stats */}
          <Card title="Character sheet">
            <h4 style={{ textTransform: 'uppercase', borderBottom: '2px solid var(--on-surface)', paddingBottom: '4px', marginBottom: '12px' }}>
              Attributes Detail
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--outline-variant)', paddingBottom: '4px' }}>
                <span>🛡️ Hero Class</span>
                <span style={{ fontWeight: 'bold' }}>{hero.class}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--outline-variant)', paddingBottom: '4px' }}>
                <span>❤️ Health Pool</span>
                <span style={{ fontWeight: 'bold' }}>{hero.hp} / {hero.maxHp} HP</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--outline-variant)', paddingBottom: '4px' }}>
                <span>💪 Strength (STR)</span>
                <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{hero.strength} ({hero.level >= 1 ? '+2 Item' : 'Base'})</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--outline-variant)', paddingBottom: '4px' }}>
                <span>⚡ Agility (AGI)</span>
                <span style={{ fontWeight: 'bold', color: 'var(--secondary-container)' }}>{hero.agility} ({hero.level >= 2 ? '+3 Item' : 'Base'})</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--outline-variant)', paddingBottom: '4px' }}>
                <span>🔮 Intelligence (INT)</span>
                <span style={{ fontWeight: 'bold', color: '#0288d1' }}>{hero.intelligence} ({hero.level >= 3 ? '+4 Item' : 'Base'})</span>
              </div>
            </div>
          </Card>

          {/* Equipment Inventory */}
          <Card title="Hero Equipment Inventory">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
              {inventoryItems.map((item, idx) => {
                const isUnlocked = hero.level >= item.minLevel;
                return (
                  <div
                    key={idx}
                    title={isUnlocked ? `${item.name}: ${item.description}` : 'LOCKED - Level up to unlock'}
                    style={{
                      border: isUnlocked ? '3px solid var(--on-surface)' : '3px dashed var(--surface-dim)',
                      aspectRatio: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '32px',
                      backgroundColor: isUnlocked ? 'var(--surface-container-low)' : 'var(--surface-container-high)',
                      position: 'relative',
                      cursor: 'help',
                      opacity: isUnlocked ? 1 : 0.4
                    }}
                  >
                    {isUnlocked ? item.icon : '🔒'}
                    {isUnlocked && (
                      <span style={{
                        position: 'absolute',
                        bottom: '2px',
                        right: '2px',
                        fontSize: '9px',
                        fontWeight: 'bold',
                        backgroundColor: 'var(--on-surface)',
                        color: '#fff',
                        padding: '1px 3px'
                      }}>
                        E
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--on-surface-variant)', marginTop: '12px', fontStyle: 'italic' }}>
              * Equipments are auto-slotted when you reach the required levels.
            </div>
          </Card>
        </div>

        {/* Right Column: Badges & Logs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Badges Achievements */}
          <Card title="Achieved Badges">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  style={{
                    border: '2px solid var(--on-surface)',
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: badge.unlocked ? 'var(--surface-container-lowest)' : 'var(--surface-container-low)',
                    opacity: badge.unlocked ? 1 : 0.6
                  }}
                >
                  <div style={{
                    fontSize: '24px',
                    width: '40px',
                    height: '40px',
                    border: badge.unlocked ? '2px solid var(--on-surface)' : '2px dashed var(--tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: badge.unlocked ? 'var(--surface-container-high)' : 'var(--surface-dim)'
                  }}>
                    {badge.unlocked ? badge.icon : '❓'}
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '13px',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      color: badge.unlocked ? 'var(--on-surface)' : 'var(--tertiary)'
                    }}>
                      {badge.title}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--on-surface-variant)' }}>
                      {badge.description}
                    </div>
                  </div>
                  
                  {badge.unlocked && badge.unlockDate && (
                    <div style={{ fontSize: '10px', color: 'var(--primary)', fontWeight: 'bold' }}>
                      {badge.unlockDate}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Complete Battle Log history */}
          <Card title="Workout Battle Logs History">
            <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '4px' }} className="custom-scrollable">
              {workouts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', fontSize: '12px', color: 'var(--on-surface-variant)' }}>
                  No battle entries recorded in logs.
                </div>
              ) : (
                workouts.map((w) => (
                  <div key={w.id} style={{
                    border: '2px solid var(--on-surface)',
                    padding: '8px',
                    fontSize: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: 'var(--surface-container-lowest)'
                  }}>
                    <div>
                      <span style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>{w.type}</span>
                      <div style={{ fontSize: '10px', color: 'var(--on-surface-variant)' }}>
                        {w.reps > 0 ? `${w.reps} reps` : ''} {w.duration > 0 ? `${w.duration} mins` : ''} • {w.intensity}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: 'var(--primary)', fontWeight: 'bold' }}>+{w.xpEarned} XP</div>
                      <div style={{ fontSize: '9px', color: 'var(--on-surface-variant)' }}>{w.date}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

      </div>

      <style>{`
        @media (min-width: 768px) {
          .rpg-profile-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
export default CharacterProfile;
