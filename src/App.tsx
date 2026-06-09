import React, { useState } from 'react';
import { GameStateProvider, useGameState } from './context/GameStateContext';
import GameLayout from './layouts/GameLayout';
import Login from './views/Login';
import Registration from './views/Registration';
import Dashboard from './views/Dashboard';
import QuestBoard from './views/QuestBoard';
import CharacterProfile from './views/CharacterProfile';
import Leaderboard from './views/Leaderboard';
import Settings from './views/Settings';
import Cutscene from './views/Cutscene';
import TrainingPlan from './views/TrainingPlan';

const AppContent: React.FC = () => {
  const { registered, loginHero, isLoading, authError, updateQuests } = useGameState();
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [showCutscene, setShowCutscene] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'quests':
        return <QuestBoard />;
      case 'profile':
        return <CharacterProfile />;
      case 'plan':
        return <TrainingPlan />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  // Belum login — tampilkan Login atau Register
  if (!registered) {
    return (
      <div style={{ padding: '24px 0' }}>
        <h1 style={{
          textAlign: 'center',
          marginBottom: '24px',
          fontFamily: 'var(--font-mono)',
          textTransform: 'uppercase',
          textShadow: '2px 2px 0px rgba(0,0,0,0.15)'
        }}>
          🏋️ Pixel Gym Quest 🏋️
        </h1>

        {authView === 'login' ? (
          <Login
            onSwitchToRegister={() => setAuthView('register')}
            onLogin={loginHero}
            isLoading={isLoading}
            error={authError}
          />
        ) : (
          <Registration
            onSwitchToLogin={() => setAuthView('login')}
            onRegistered={() => {
              setJustRegistered(true);
              setShowCutscene(true);
            }}
          />
        )}
      </div>
    );
  }

  // Cutscene setelah register — ditampilkan saat AI bekerja di background
  if (showCutscene && justRegistered) {
    return (
      <Cutscene
        onComplete={(programData) => {
          if (programData && programData.quests && programData.quests.length > 0) {
            updateQuests(programData.quests);
          }
          setShowCutscene(false);
          setJustRegistered(false);
        }}
      />
    );
  }

  return (
    <GameLayout activeView={activeView} setActiveView={setActiveView}>
      {renderView()}
    </GameLayout>
  );
};

export const App: React.FC = () => {
  return (
    <GameStateProvider>
      <AppContent />
    </GameStateProvider>
  );
};

export default App;
