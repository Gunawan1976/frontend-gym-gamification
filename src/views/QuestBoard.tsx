import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import Card from '../components/Card/Card';
import ProgressBar from '../components/ProgressBar/ProgressBar';
import Button from '../components/Button/Button';
import { ShieldAlert, CheckCircle2, Award } from 'lucide-react';

export const QuestBoard: React.FC = () => {
  const { quests, completeQuest } = useGameState();
  const [activeTab, setActiveTab] = useState<'DAILY' | 'WEEKLY'>('DAILY');

  const filteredQuests = quests.filter((q) => q.type === activeTab);

  const handleClaim = (id: string) => {
    completeQuest(id);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Navigation tabs */}
      <div style={{ display: 'flex', borderBottom: '4px solid var(--on-surface)' }}>
        {(['DAILY', 'WEEKLY'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              fontFamily: 'var(--font-mono)',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              cursor: 'pointer',
              border: '4px solid var(--on-surface)',
              borderBottom: 'none',
              backgroundColor: activeTab === tab ? 'var(--surface-container-lowest)' : 'var(--surface-container-high)',
              marginRight: '8px',
              transform: activeTab === tab ? 'translateY(4px)' : 'none',
              outline: 'none',
              zIndex: activeTab === tab ? 10 : 1
            }}
          >
            {tab} QUESTS
          </button>
        ))}
      </div>

      {/* Quest Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'window.innerWidth > 768 ? "1fr 1fr" : "1fr"', gap: '20px' }} className="rpg-quests-grid">
        {filteredQuests.map((quest) => {
          const isClaimable = !quest.isCompleted && quest.currentProgress >= quest.targetProgress;
          return (
            <Card
              key={quest.id}
              title={quest.title}
              headerRight={
                <span style={{
                  fontSize: '12px',
                  backgroundColor: 'var(--secondary-container)',
                  color: 'var(--on-background)',
                  border: '2px solid var(--on-surface)',
                  padding: '4px 8px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <Award size={14} />
                  +{quest.xpReward} XP
                </span>
              }
              style={{
                borderColor: quest.isCompleted ? 'var(--tertiary)' : 'var(--on-surface)',
                opacity: quest.isCompleted ? 0.75 : 1
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <p style={{ fontSize: '13px', lineHeight: 1.4, color: 'var(--on-surface)' }}>
                    {quest.description}
                  </p>
                  
                  <div style={{ fontSize: '12px', color: 'var(--on-surface-variant)', fontWeight: 'bold' }}>
                    Objective: Log {quest.targetProgress} {quest.unit}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                  <ProgressBar
                    value={quest.currentProgress}
                    max={quest.targetProgress}
                    variant={quest.isCompleted ? 'stamina' : 'xp'}
                    showText={true}
                  />

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                    {quest.isCompleted ? (
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: 'var(--tertiary)',
                        textTransform: 'uppercase',
                        padding: '6px 12px',
                        border: '2px dashed var(--tertiary)'
                      }}>
                        <CheckCircle2 size={14} />
                        Completed
                      </div>
                    ) : isClaimable ? (
                      <Button
                        variant="primary"
                        onClick={() => handleClaim(quest.id)}
                        className="pulse-claim-btn"
                        style={{
                          animation: 'pulseClaim 1s infinite alternate',
                          boxShadow: '4px 4px 0px var(--on-surface)'
                        }}
                      >
                        Claim Reward!
                      </Button>
                    ) : (
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: 'var(--on-surface-variant)',
                        textTransform: 'uppercase',
                        padding: '6px 12px',
                        border: '2px solid var(--on-surface)',
                        backgroundColor: 'var(--surface-container-low)'
                      }}>
                        <ShieldAlert size={14} />
                        In Progress
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Embedded keyframes styles */}
      <style>{`
        @keyframes pulseClaim {
          from { background-color: var(--primary); }
          to { background-color: var(--primary-container); filter: brightness(1.2); }
        }
        @media (min-width: 768px) {
          .rpg-quests-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
export default QuestBoard;
