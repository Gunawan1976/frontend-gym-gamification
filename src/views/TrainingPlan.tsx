import React, { useState, useEffect } from 'react';
import { useGameState } from '../context/GameStateContext';
import { programApi, type HeroProgramData, type CycleInfo } from '../services/api';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';
import { Map, Calendar, Zap, AlertCircle } from 'lucide-react';

export const TrainingPlan: React.FC = () => {
  const { hero, updateQuests } = useGameState();
  const [programData, setProgramData] = useState<HeroProgramData | null>(null);
  const [cycleInfo, setCycleInfo] = useState<CycleInfo | null>(null);
  const [status, setStatus] = useState<'LOADING' | 'GENERATING' | 'READY' | 'FAILED' | 'NOT_FOUND'>('LOADING');
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);

  useEffect(() => {
    fetchProgram();
  }, []);

  const fetchProgram = async () => {
    try {
      const res = await programApi.getProgram();
      if (res.status === 'READY' && res.program && res.cycle) {
        setProgramData(res.program);
        setCycleInfo(res.cycle);
        if (res.program.quests && res.program.quests.length > 0) {
          updateQuests(res.program.quests as any);
        }
        setStatus('READY');
      } else {
        setStatus(res.status as any);
      }
    } catch (err: any) {
      if (err.status === 404) setStatus('NOT_FOUND');
      else setStatus('FAILED');
    }
  };

  const handleRenew = async () => {
    try {
      setStatus('GENERATING');
      await programApi.renew();
      // Start polling
      const interval = setInterval(async () => {
        const res = await programApi.getProgram();
        if (res.status === 'READY') {
          clearInterval(interval);
          setProgramData(res.program!);
          setCycleInfo(res.cycle!);
          if (res.program?.quests && res.program.quests.length > 0) {
            updateQuests(res.program.quests as any);
          }
          setStatus('READY');
          setSelectedWeekIndex(0);
        } else if (res.status === 'FAILED') {
          clearInterval(interval);
          setStatus('FAILED');
        }
      }, 3000);
    } catch (err) {
      console.error(err);
      setStatus('FAILED');
    }
  };

  if (status === 'LOADING') {
    return <div style={{ textAlign: 'center', padding: '40px', fontFamily: 'var(--font-mono)' }}>Loading Battle Plan...</div>;
  }

  if (status === 'GENERATING') {
    return (
      <div style={{ textAlign: 'center', padding: '40px', fontFamily: 'var(--font-mono)' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'pulse 1.5s infinite' }}>🔮</div>
        <p>The Oracle is forging your new Battle Plan...</p>
      </div>
    );
  }

  if (status === 'FAILED' || status === 'NOT_FOUND' || !programData || !cycleInfo) {
    return (
      <Card title="⚠️ Oracle Connection Lost">
        <div style={{ textAlign: 'center', padding: '20px', fontFamily: 'var(--font-mono)' }}>
          <p>We couldn't retrieve your battle plan.</p>
          <Button onClick={fetchProgram} style={{ marginTop: '16px' }}>⟳ Retry Connection</Button>
        </div>
      </Card>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
      {/* Cycle Info Header */}
      <Card title="Current Battle Cycle">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--primary)' }}>
              {programData.programName}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--on-surface-variant)', marginTop: '4px' }}>
              Cycle #{cycleInfo.cycleNumber} • {cycleInfo.cycleWeeks} Weeks Duration
            </div>
          </div>
          
          <div style={{ 
            border: '2px solid var(--on-surface)', 
            padding: '8px 12px', 
            background: cycleInfo.isExpired ? 'rgba(255,80,80,0.1)' : 'var(--surface-container-low)',
            borderColor: cycleInfo.isExpired ? '#ff5050' : 'var(--on-surface)'
          }}>
            <div style={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 'bold', opacity: 0.7 }}>Status</div>
            {cycleInfo.isExpired ? (
              <div style={{ color: '#ff5050', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertCircle size={14} /> EXPIRED
              </div>
            ) : (
              <div style={{ color: '#4caf50', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Zap size={14} /> ACTIVE
              </div>
            )}
            {cycleInfo.expiresAt && !cycleInfo.isExpired && (
              <div style={{ fontSize: '10px', marginTop: '4px' }}>
                Ends: {new Date(cycleInfo.expiresAt).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>

        <p style={{ marginTop: '16px', fontSize: '13px', lineHeight: 1.6 }}>
          {programData.description}
        </p>

        {cycleInfo.isExpired && (
          <div style={{ marginTop: '24px', padding: '16px', border: '2px dashed #ff5050', background: 'rgba(255,80,80,0.05)', textAlign: 'center' }}>
            <h4 style={{ color: '#ff5050', marginBottom: '8px', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Time to Level Up!</h4>
            <p style={{ fontSize: '12px', marginBottom: '16px' }}>Your current {cycleInfo.cycleWeeks}-week cycle has concluded. Ready to face stronger challenges?</p>
            <Button onClick={handleRenew} style={{ background: '#ff5050', color: 'white', borderColor: '#ff5050' }}>
              ⚔️ Generate New Cycle
            </Button>
          </div>
        )}
      </Card>

      {/* Program Schedule */}
      <Card title="Weekly Training Regimen">
        {programData.weeks && programData.weeks.length > 0 && (
          <>
            {/* Week Tabs */}
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '16px', marginBottom: '16px', borderBottom: '2px solid var(--surface-dim)' }}>
              {programData.weeks.map((week, idx) => (
                <Button
                  key={idx}
                  variant={idx === selectedWeekIndex ? 'primary' : 'secondary'}
                  onClick={() => setSelectedWeekIndex(idx)}
                  style={{ padding: '6px 16px', fontSize: '12px', whiteSpace: 'nowrap' }}
                >
                  <Calendar size={14} style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'middle' }} />
                  Week {week.weekNumber}
                </Button>
              ))}
            </div>

            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '14px',
              textAlign: 'center',
              padding: '12px',
              background: 'var(--surface-container-low)',
              border: '2px solid var(--on-surface)',
              textTransform: 'uppercase',
              fontWeight: 'bold',
              marginBottom: '16px'
            }}>
              {programData.weeks[selectedWeekIndex].weekTheme}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
              {programData.weeks[selectedWeekIndex].schedule.map((day, idx) => (
                <div
                  key={idx}
                  style={{
                    border: '2px solid var(--on-surface)',
                    background: 'var(--surface-container-lowest)',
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
                          padding: '8px 0',
                          borderBottom: exIdx < day.exercises.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '12px',
                        }}
                      >
                        <span style={{ flex: 1, fontWeight: 'bold' }}>{ex.name}</span>
                        <span style={{
                          fontWeight: 700,
                          color: 'var(--primary)',
                          whiteSpace: 'nowrap',
                          marginLeft: '12px',
                          background: 'var(--surface-container-low)',
                          padding: '2px 6px',
                          border: '1px solid var(--on-surface)'
                        }}>
                          {ex.sets}×{ex.reps}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Rest Days */}
            {programData.weeks[selectedWeekIndex].restDays && programData.weeks[selectedWeekIndex].restDays.length > 0 && (
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                opacity: 0.6,
                textAlign: 'center',
                marginTop: '24px',
                padding: '12px',
                border: '1px dashed var(--on-surface)'
              }}>
                🛌 Rest Days: {programData.weeks[selectedWeekIndex].restDays.join(', ')}
              </div>
            )}
          </>
        )}
      </Card>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
};

export default TrainingPlan;
