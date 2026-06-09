import React from 'react';
import { useGameState } from '../context/GameStateContext';
import { useSynthAudio } from '../hooks/useSynthAudio';
import { CRTFilter } from '../components/CRTFilter/CRTFilter';
import { Layout, Compass, Shield, Trophy, Settings as SettingsIcon, Volume2, VolumeX, Map } from 'lucide-react';
import './GameLayout.css';

interface GameLayoutProps {
  children: React.ReactNode;
  activeView: string;
  setActiveView: (view: string) => void;
}

export const GameLayout: React.FC<GameLayoutProps> = ({
  children,
  activeView,
  setActiveView
}) => {
  const { hero, settings, updateSettings } = useGameState();
  const { playClick } = useSynthAudio();
  const audioRef = React.useRef<HTMLAudioElement>(null);

  React.useEffect(() => {
    if (audioRef.current) {
      if (settings.soundEnabled) {
        audioRef.current.volume = 0.3;
        audioRef.current.play().catch(e => console.log('BGM Autoplay blocked:', e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [settings.soundEnabled]);


  const handleNavClick = (view: string) => {
    playClick();
    setActiveView(view);
  };

  const toggleSound = () => {
    updateSettings({ soundEnabled: !settings.soundEnabled });
    playClick();
  };

  return (
    <CRTFilter>
      <div className="rpg-console-frame">
        <audio ref={audioRef} src="/battle-theme-song.mp3" loop />
        {/* Top bar header */}
        <header className="rpg-header">
          <div className="rpg-header-logo">
            <span className="logo-pulse">🕹️</span> PIXEL_GYM_RPG_QUEST_v1.0
          </div>
          
          <div className="rpg-header-controls">
            {hero && (
              <div className="rpg-header-hero-badge">
                <span className="badge-class-icon">⚔️</span> {hero.name} [LVL {hero.level}]
              </div>
            )}
            <button className="sound-toggle-btn" onClick={toggleSound}>
              {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>
        </header>

        {/* Main Content Body */}
        <div className="rpg-layout-container">
          
          {/* Sidebar Navigation */}
          {hero && (
            <aside className="rpg-sidebar">
              <nav className="rpg-nav">
                <button
                  className={`rpg-nav-item ${activeView === 'dashboard' ? 'active' : ''}`}
                  onClick={() => handleNavClick('dashboard')}
                >
                  <Compass size={18} />
                  <span>DASHBOARD</span>
                </button>
                <button
                  className={`rpg-nav-item ${activeView === 'quests' ? 'active' : ''}`}
                  onClick={() => handleNavClick('quests')}
                >
                  <Shield size={18} />
                  <span>QUEST BOARD</span>
                </button>
                <button
                  className={`rpg-nav-item ${activeView === 'profile' ? 'active' : ''}`}
                  onClick={() => handleNavClick('profile')}
                >
                  <Layout size={18} />
                  <span>HERO SHEET</span>
                </button>
                <button
                  className={`rpg-nav-item ${activeView === 'plan' ? 'active' : ''}`}
                  onClick={() => handleNavClick('plan')}
                >
                  <Map size={18} />
                  <span>BATTLE PLAN</span>
                </button>
                <button
                  className={`rpg-nav-item ${activeView === 'leaderboard' ? 'active' : ''}`}
                  onClick={() => handleNavClick('leaderboard')}
                >
                  <Trophy size={18} />
                  <span>HALL OF FAME</span>
                </button>
                <button
                  className={`rpg-nav-item ${activeView === 'settings' ? 'active' : ''}`}
                  onClick={() => handleNavClick('settings')}
                >
                  <SettingsIcon size={18} />
                  <span>SETTINGS</span>
                </button>
              </nav>
              
              {/* Bottom Console Decoration */}
              <div className="rpg-console-deco">
                <div className="deco-ports">
                  <span className="port"></span>
                  <span className="port"></span>
                </div>
                <div className="deco-label">SLOT-1 [GYM_CARD]</div>
              </div>
            </aside>
          )}

          {/* Core View Area */}
          <main className="rpg-view-area">
            <div className="rpg-view-screen-inner">
              {children}
            </div>
          </main>
          
        </div>

        {/* Bottom footer bar */}
        <footer className="rpg-footer">
          <div className="footer-credits">32-BIT VINTAGE GAME ENGINE</div>
          <div className="footer-status">ONLINE // READY</div>
        </footer>
      </div>
    </CRTFilter>
  );
};
export default GameLayout;
