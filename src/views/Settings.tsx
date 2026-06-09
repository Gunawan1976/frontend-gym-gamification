import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';
import { Volume2, VolumeX } from 'lucide-react';

export const Settings: React.FC = () => {
  const { settings, updateSettings, resetGame } = useGameState();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleToggleSound = () => {
    updateSettings({ soundEnabled: !settings.soundEnabled });
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ volume: parseFloat(e.target.value) });
  };

  const handleToggleScanlines = () => {
    updateSettings({ scanlinesActive: !settings.scanlinesActive });
  };

  const handleToggleCurve = () => {
    updateSettings({ crtCurveActive: !settings.crtCurveActive });
  };

  const handleReset = () => {
    if (confirmReset) {
      resetGame();
      setConfirmReset(false);
    } else {
      setConfirmReset(true);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Sound Settings */}
      <Card title="Sound settings">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase' }}>8-Bit Sound Effects</div>
              <div style={{ fontSize: '11px', color: 'var(--on-surface-variant)' }}>Toggle classic synthesizer audio chimes</div>
            </div>
            <Button
              variant={settings.soundEnabled ? 'primary' : 'tertiary'}
              onClick={handleToggleSound}
              style={{ width: '120px' }}
            >
              {settings.soundEnabled ? (
                <>
                  <Volume2 size={14} /> ENABLED
                </>
              ) : (
                <>
                  <VolumeX size={14} /> DISABLED
                </>
              )}
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between' }}>
              <span>Volume</span>
              <span>{Math.round(settings.volume * 100)}%</span>
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.volume}
              onChange={handleVolumeChange}
              disabled={!settings.soundEnabled}
              style={{
                width: '100%',
                accentColor: 'var(--primary)',
                height: '8px',
                border: '2px solid var(--on-surface)',
                borderRadius: '0px',
                backgroundColor: 'var(--surface-container-low)',
                cursor: 'pointer'
              }}
            />
          </div>

        </div>
      </Card>

      {/* Visual Settings */}
      <Card title="Video settings">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase' }}>CRT Scanlines</div>
              <div style={{ fontSize: '11px', color: 'var(--on-surface-variant)' }}>Display horizontal glass grid lines overlay</div>
            </div>
            <Button
              variant={settings.scanlinesActive ? 'primary' : 'tertiary'}
              onClick={handleToggleScanlines}
              style={{ width: '120px' }}
            >
              {settings.scanlinesActive ? 'ON' : 'OFF'}
            </Button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase' }}>Screen Distortion Curve</div>
              <div style={{ fontSize: '11px', color: 'var(--on-surface-variant)' }}>Slight curvature bulge on actions</div>
            </div>
            <Button
              variant={settings.crtCurveActive ? 'primary' : 'tertiary'}
              onClick={handleToggleCurve}
              style={{ width: '120px' }}
            >
              {settings.crtCurveActive ? 'ON' : 'OFF'}
            </Button>
          </div>

        </div>
      </Card>

      {/* Reset Data */}
      <Card title="Danger Zone" style={{ borderColor: 'var(--error)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase', color: 'var(--error)' }}>Wipe Hero Progress</div>
            <div style={{ fontSize: '11px', color: 'var(--on-surface-variant)', marginTop: '4px' }}>
              Delete your character, stats, achievements, and workouts database. This is permanent!
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <Button
              variant="danger"
              onClick={handleReset}
              style={{ flex: 1 }}
            >
              {confirmReset ? '🚨 CONFIRM WIPE CHARACTER 🚨' : 'Wipe Data & Reset'}
            </Button>
            {confirmReset && (
              <Button
                variant="tertiary"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      </Card>

    </div>
  );
};
export default Settings;
