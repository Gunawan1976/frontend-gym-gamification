import React, { useState, useEffect, useCallback } from 'react';
import { useGameState, type HeroClass } from '../context/GameStateContext';
import { programApi, type HeroProgramData } from '../services/api';
import DialogBox from '../components/DialogBox/DialogBox';
import Button from '../components/Button/Button';
import Card from '../components/Card/Card';

interface CutsceneProps {
  onComplete: (program: HeroProgramData | null) => void;
}

const classLore: Record<HeroClass, string[]> = {
  Warrior: [
    "The forge burns bright as your name is etched into the Iron Codex. You have chosen the path of the WARRIOR — a champion of raw strength and unyielding will.",
    "Your muscles hum with potential. Steel awaits your grip. The weights of Gainzgard bow before you.",
    "The ancient order of Warriors trains in the Hall of Iron. Heavy lifts, brutal squats, and relentless bench presses forge legends here.",
    "Your personal training program is being forged by the Oracle of Gains... Stand by, champion.",
  ],
  Rogue: [
    "Shadows shift as you step into the Agility Sanctum. You have chosen the path of the ROGUE — a master of speed, precision, and explosive power.",
    "Your reflexes sharpen. Your body becomes a weapon. Bodyweight mastery and cardio supremacy are your domain.",
    "The Rogue brotherhood thrives in the dark — push-ups at dawn, sprints at dusk, and HIIT circuits under moonlight.",
    "The Oracle of Gains channels your destiny into a battle plan... Patience, shadow walker.",
  ],
  Mage: [
    "Arcane energy swirls as you enter the Mind Temple. You have chosen the path of the MAGE — a scholar of form, flexibility, and calculated repetition.",
    "Your mind commands your body. Precision over power. Intelligence amplifies every rep.",
    "The Mage Council studies the ancient arts of yoga, controlled movements, and perfect form. Every rep is a spell cast with intent.",
    "The Oracle of Gains deciphers your arcane training scroll... The stars align for you, scholar.",
  ],
};

/**
 * Cutscene / Intro view shown after registration while AI generates
 * the hero's personalized workout program in the background.
 */
export const Cutscene: React.FC<CutsceneProps> = ({ onComplete }) => {
  const { hero } = useGameState();
  const [dialogIndex, setDialogIndex] = useState(0);
  const [programStatus, setProgramStatus] = useState<'GENERATING' | 'READY' | 'FAILED'>('GENERATING');
  const [programData, setProgramData] = useState<HeroProgramData | null>(null);
  const [showProgram, setShowProgram] = useState(false);
  const [pollCount, setPollCount] = useState(0);
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);

  const heroClass = (hero?.class || 'Warrior') as HeroClass;
  const loreTexts = classLore[heroClass];

  // Poll backend every 2s to check if AI program is ready
  const pollProgram = useCallback(async () => {
    try {
      const res = await programApi.getProgram();
      setProgramStatus(res.status);
      if (res.status === 'READY' && res.program) {
        setProgramData(res.program);
      }
    } catch {
      // Silent — keep polling
    }
  }, []);

  useEffect(() => {
    if (programStatus === 'READY' || programStatus === 'FAILED') return;

    const interval = setInterval(() => {
      pollProgram();
      setPollCount(prev => prev + 1);
    }, 2000);

    return () => clearInterval(interval);
  }, [programStatus, pollProgram]);

  // Initial poll
  useEffect(() => {
    pollProgram();
  }, [pollProgram]);

  const handleNextDialog = () => {
    if (dialogIndex < loreTexts.length - 1) {
      setDialogIndex(prev => prev + 1);
    } else {
      // All dialogs done — show program or waiting
      setShowProgram(true);
    }
  };

  const handleRetry = async () => {
    setProgramStatus('GENERATING');
    try {
      await programApi.retry();
    } catch {
      setProgramStatus('FAILED');
    }
  };

  const handleEnterGym = () => {
    onComplete(programData);
  };

  // ── Cutscene dialogs ──
  if (!showProgram) {
    return (
      <div style={{ maxWidth: '650px', margin: '40px auto', padding: '0 16px' }}>
        {/* Hero Class Banner */}
        <div style={{
          textAlign: 'center',
          marginBottom: '24px',
          padding: '16px',
          border: '2px solid var(--on-surface)',
          background: 'var(--surface-container-low)',
        }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>
            {heroClass === 'Warrior' ? '🛡️' : heroClass === 'Rogue' ? '🗡️' : '🔮'}
          </div>
          <h2 style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '20px',
            textTransform: 'uppercase',
            letterSpacing: '3px',
            margin: '0 0 4px',
          }}>
            {hero?.name || 'Hero'}
          </h2>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            opacity: 0.6,
          }}>
            {heroClass} • {hero?.difficulty || 'Normal'} Difficulty
          </p>
        </div>

        {/* Lore Dialog */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <DialogBox
            key={dialogIndex}
            text={loreTexts[dialogIndex]}
            speed={20}
            onComplete={() => {}}
          />

          {/* Progress dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', margin: '4px 0' }}>
            {loreTexts.map((_, i) => (
              <div
                key={i}
                style={{
                  width: '10px',
                  height: '10px',
                  border: '2px solid var(--on-surface)',
                  backgroundColor: i <= dialogIndex ? 'var(--primary)' : 'transparent',
                  transition: 'background-color 0.3s',
                }}
              />
            ))}
          </div>

          {/* AI Status indicator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            opacity: 0.5,
          }}>
            <span style={{
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: programStatus === 'READY' ? '#4caf50' : programStatus === 'FAILED' ? '#ff5050' : '#f0c040',
              animation: programStatus === 'GENERATING' ? 'pulse 1s infinite' : 'none',
            }} />
            {programStatus === 'GENERATING' && `Oracle is working${'.'.repeat((pollCount % 3) + 1)}`}
            {programStatus === 'READY' && '✓ Program ready'}
            {programStatus === 'FAILED' && '✗ Oracle failed'}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={handleNextDialog}>
              {dialogIndex < loreTexts.length - 1 ? 'Next' : 'View Your Program →'}
            </Button>
          </div>
        </div>

        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.3; }
          }
        `}</style>
      </div>
    );
  }

  // ── Program reveal screen ──
  return (
    <div style={{ maxWidth: '700px', margin: '40px auto', padding: '0 16px' }}>
      <Card title="⚔️ Your Battle Plan">
        {programStatus === 'GENERATING' && (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            fontFamily: 'var(--font-mono)',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'pulse 1.5s infinite' }}>🔮</div>
            <p style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>
              The Oracle of Gains is crafting your program...
            </p>
            <p style={{ fontSize: '11px', opacity: 0.5, textTransform: 'uppercase', letterSpacing: '1px' }}>
              This usually takes a few seconds
            </p>
            <div style={{
              marginTop: '20px',
              height: '4px',
              background: 'var(--surface-container-high)',
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                width: '40%',
                background: 'var(--primary)',
                animation: 'loading 1.5s ease-in-out infinite',
              }} />
            </div>
          </div>
        )}

        {programStatus === 'FAILED' && (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            fontFamily: 'var(--font-mono)',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💀</div>
            <p style={{
              fontSize: '14px',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              marginBottom: '16px',
              color: 'var(--error, #ff5050)',
            }}>
              The Oracle encountered a dark spell...
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Button onClick={handleRetry}>⟳ Retry Oracle</Button>
              <Button variant="secondary" onClick={handleEnterGym}>Skip & Enter Gym →</Button>
            </div>
          </div>
        )}

        {programStatus === 'READY' && programData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Program Header */}
            <div style={{
              textAlign: 'center',
              padding: '16px',
              border: '2px solid var(--primary)',
              background: 'var(--surface-container-low)',
            }}>
              <h3 style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '16px',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                color: 'var(--primary)',
                marginBottom: '8px',
              }}>
                {programData.programName}
              </h3>
              <p style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                lineHeight: 1.6,
                opacity: 0.8,
              }}>
                {programData.description}
              </p>
            </div>

            {/* Weekly Schedule */}
            {programData.weeks && programData.weeks.length > 0 && (
              <>
                {/* Week Tabs */}
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
                  {programData.weeks.map((week, idx) => (
                    <Button
                      key={idx}
                      variant={idx === selectedWeekIndex ? 'primary' : 'secondary'}
                      onClick={() => setSelectedWeekIndex(idx)}
                      style={{ padding: '6px 12px', fontSize: '11px', whiteSpace: 'nowrap' }}
                    >
                      Week {week.weekNumber}
                    </Button>
                  ))}
                </div>

                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  textAlign: 'center',
                  padding: '8px',
                  background: 'var(--surface-container-low)',
                  border: '1px solid var(--on-surface)',
                  textTransform: 'uppercase',
                  fontWeight: 'bold',
                  marginBottom: '8px'
                }}>
                  {programData.weeks[selectedWeekIndex].weekTheme}
                </div>

                {programData.weeks[selectedWeekIndex].schedule.map((day, idx) => (
                  <div
                    key={idx}
                    style={{
                      border: '2px solid var(--on-surface)',
                      background: 'var(--surface-container-lowest)',
                      marginBottom: '16px'
                    }}
                  >
                    <div style={{
                      padding: '8px 12px',
                      borderBottom: '2px solid var(--on-surface)',
                      background: 'var(--surface-container-high)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}>
                      <span>{day.day}</span>
                      <span style={{ opacity: 0.7 }}>{day.theme}</span>
                    </div>
                    <div style={{ padding: '8px 12px' }}>
                      {day.exercises.map((ex, exIdx) => (
                        <div
                          key={exIdx}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '6px 0',
                            borderBottom: exIdx < day.exercises.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11px',
                          }}
                        >
                          <span style={{ flex: 1 }}>{ex.name}</span>
                          <span style={{
                            fontWeight: 700,
                            color: 'var(--primary)',
                            whiteSpace: 'nowrap',
                            marginLeft: '8px',
                          }}>
                            {ex.sets}×{ex.reps} • {ex.restSeconds}s rest
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Rest Days */}
                {programData.weeks[selectedWeekIndex].restDays && programData.weeks[selectedWeekIndex].restDays.length > 0 && (
                  <div style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    opacity: 0.6,
                    textAlign: 'center',
                    marginBottom: '16px'
                  }}>
                    🛌 Rest Days: {programData.weeks[selectedWeekIndex].restDays.join(', ')}
                  </div>
                )}
              </>
            )}

            {/* Motivational Quote */}
            <div style={{
              padding: '12px',
              border: '2px solid var(--primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontStyle: 'italic',
              textAlign: 'center',
              lineHeight: 1.6,
              opacity: 0.9,
            }}>
              "{programData.motivationalQuote}"
            </div>

            <Button
              variant="primary"
              style={{ width: '100%', marginTop: '8px' }}
              onClick={handleEnterGym}
            >
              ⚔️ Enter The Gym →
            </Button>
          </div>
        )}
      </Card>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes loading {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(150%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  );
};

export default Cutscene;
