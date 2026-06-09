import React, { useState } from 'react';
import { useGameState, type HeroClass } from '../context/GameStateContext';
import Card from '../components/Card/Card';
import Input from '../components/Input/Input';
import Button from '../components/Button/Button';
import DialogBox from '../components/DialogBox/DialogBox';

interface RegistrationProps {
  onSwitchToLogin: () => void;
  onRegistered?: () => void;
}

export const Registration: React.FC<RegistrationProps> = ({ onSwitchToLogin, onRegistered }) => {
  const { registerHero, isLoading, authError } = useGameState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedClass, setSelectedClass] = useState<HeroClass | null>(null);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Normal' | 'Hard'>('Normal');
  const [fieldError, setFieldError] = useState('');
  const [storyStep, setStoryStep] = useState(0);

  const introTexts = [
    "Welcome, brave soul, to the PIXEL GYM RPG QUEST! The land of Gainzgard has fallen under the curse of the Sloth Lord. Fitness is our only salvation...",
    "To begin your quest and restore strength to the realm, you must register as a Hero of the Gym. Choose your path wisely, log your exercises, and level up to defeat Sloth!"
  ];

  const handleNextStory = () => {
    setStoryStep((prev) => prev + 1);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setFieldError('Email tidak valid!');
      return;
    }
    if (password.length < 6) {
      setFieldError('Password minimal 6 karakter!');
      return;
    }
    if (!name.trim()) {
      setFieldError('Character name wajib diisi!');
      return;
    }
    if (!selectedClass) {
      setFieldError('Pilih Hero Class terlebih dahulu!');
      return;
    }
    if (!difficulty) {
      setFieldError('Pilih Difficulty terlebih dahulu!');
      return;
    }
    setFieldError('');
    await registerHero(email.trim(), password, name.trim(), selectedClass, difficulty);
    // Trigger cutscene setelah berhasil register
    if (onRegistered) onRegistered();
  };

  const classDetails = {
    Warrior: {
      description: 'Masters of strength and heavy iron lifting. High starting Stamina and Strength.',
      stats: { HP: 100, STR: 15, AGI: 8, INT: 7 },
      icon: '🛡️'
    },
    Rogue: {
      description: 'Shadow walkers of high intensity cardio and bodyweight agility. Agile and swift.',
      stats: { HP: 100, STR: 8, AGI: 16, INT: 8 },
      icon: '🗡️'
    },
    Mage: {
      description: 'Scholars of mental workouts, yoga, flexibility and tactical reps. Intelligent and precise.',
      stats: { HP: 100, STR: 6, AGI: 9, INT: 17 },
      icon: '🔮'
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '0 16px' }}>
      {storyStep < introTexts.length ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <DialogBox
            text={introTexts[storyStep]}
            speed={25}
            onComplete={() => {}}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={handleNextStory}>
              {storyStep === introTexts.length - 1 ? 'Start Quest' : 'Next'}
            </Button>
          </div>
        </div>
      ) : (
        <Card title="Hero Registration">
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Account Credentials */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '12px', border: '2px solid var(--on-surface)', background: 'var(--surface-container-lowest)' }}>
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', opacity: 0.6, marginBottom: '4px' }}>
                — Account Credentials —
              </p>
              <Input
                label="Email"
                type="email"
                placeholder="hero@gainzgard.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setFieldError(''); }}
              />
              <Input
                label="Password"
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setFieldError(''); }}
              />
            </div>

            {/* Character Info */}
            <Input
              label="Choose your Character Name"
              placeholder="e.g. ConanTheLifter"
              value={name}
              onChange={(e) => { setName(e.target.value); setFieldError(''); }}
            />

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>
                Select Your Class Path
              </label>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                {(['Warrior', 'Rogue', 'Mage'] as HeroClass[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => { setSelectedClass(cls); setFieldError(''); }}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      padding: '12px 8px',
                      border: selectedClass === cls ? '4px solid var(--primary)' : '2px solid var(--on-surface)',
                      backgroundColor: selectedClass === cls ? 'var(--surface-container-high)' : 'var(--surface-container-lowest)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      textTransform: 'uppercase',
                      fontWeight: 'bold',
                      outline: 'none'
                    }}
                  >
                    <span style={{ fontSize: '24px' }}>{classDetails[cls].icon}</span>
                    <span style={{ fontSize: '12px' }}>{cls}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedClass && (
              <Card shadow={false} innerBorder={false} style={{ backgroundColor: 'var(--surface-container-low)', padding: '12px', border: '2px solid var(--on-surface)' }}>
                <h4 style={{ fontSize: '14px', marginBottom: '6px', textTransform: 'uppercase' }}>
                  {selectedClass} Path details
                </h4>
                <p style={{ fontSize: '12px', marginBottom: '8px', lineHeight: 1.4 }}>
                  {classDetails[selectedClass].description}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '4px', textAlign: 'center', fontSize: '11px', fontWeight: 700 }}>
                  <div style={{ border: '1px solid var(--on-surface)', padding: '4px' }}>HP: {classDetails[selectedClass].stats.HP}</div>
                  <div style={{ border: '1px solid var(--on-surface)', padding: '4px' }}>STR: {classDetails[selectedClass].stats.STR}</div>
                  <div style={{ border: '1px solid var(--on-surface)', padding: '4px' }}>AGI: {classDetails[selectedClass].stats.AGI}</div>
                  <div style={{ border: '1px solid var(--on-surface)', padding: '4px' }}>INT: {classDetails[selectedClass].stats.INT}</div>
                </div>
              </Card>
            )}

            {/* Difficulty Selection */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>
                Select Difficulty
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {(['Easy', 'Normal', 'Hard'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => { setDifficulty(diff); setFieldError(''); }}
                    style={{
                      flex: 1,
                      fontFamily: 'var(--font-mono)',
                      padding: '10px',
                      border: difficulty === diff ? '3px solid var(--primary)' : '2px solid var(--on-surface)',
                      backgroundColor: difficulty === diff ? 'var(--primary)' : 'var(--surface-container-lowest)',
                      color: difficulty === diff ? '#fff' : 'var(--on-surface)',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      outline: 'none',
                      transition: 'all 0.15s'
                    }}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Errors */}
            {(fieldError || authError) && (
              <div style={{
                padding: '10px 12px',
                background: 'rgba(255,80,80,0.12)',
                border: '2px solid var(--error, #ff5050)',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                textTransform: 'uppercase',
                color: 'var(--error, #ff5050)',
                letterSpacing: '1px'
              }}>
                ⚠ {fieldError || authError}
              </div>
            )}

            <Button type="submit" variant="primary" style={{ width: '100%', marginTop: '8px' }} disabled={isLoading}>
              {isLoading ? '[ SPAWNING HERO... ]' : 'Confirm Class & Spawn'}
            </Button>
          </form>

          {/* Switch to Login */}
          <div style={{ textAlign: 'center', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--on-surface, #888)' }}>
            <p style={{ fontSize: '11px', opacity: 0.7, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
              Sudah punya akun?
            </p>
            <Button variant="secondary" onClick={onSwitchToLogin} style={{ width: '100%' }} disabled={isLoading}>
              [ GO TO LOGIN ]
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
export default Registration;
