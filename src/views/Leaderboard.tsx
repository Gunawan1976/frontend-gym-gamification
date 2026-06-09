import React, { useState, useEffect, useCallback } from 'react';
import { useGameState } from '../context/GameStateContext';
import { leaderboardApi, type LeaderboardEntry } from '../services/api';
import Card from '../components/Card/Card';
import ProgressBar from '../components/ProgressBar/ProgressBar';
import { Trophy, RefreshCw, Crown, Swords, Zap } from 'lucide-react';

// ─── Konstanta ────────────────────────────────────────────────────────────────
const CLASS_ICON: Record<string, string> = { Warrior: '🛡️', Rogue: '🗡️', Mage: '🔮' };
const CLASS_COLOR: Record<string, string> = {
  Warrior: '#e53935',
  Rogue:   '#43a047',
  Mage:    '#1e88e5',
};
const RANK_MEDAL: Record<number, { icon: string; color: string; label: string }> = {
  1: { icon: '🥇', color: '#FFD700', label: 'GOLD' },
  2: { icon: '🥈', color: '#C0C0C0', label: 'SILVER' },
  3: { icon: '🥉', color: '#CD7F32', label: 'BRONZE' },
};

// ─── Helper ───────────────────────────────────────────────────────────────────
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function statPower(entry: LeaderboardEntry) {
  return entry.strength + entry.agility + entry.intelligence;
}

// ─── Component ────────────────────────────────────────────────────────────────
export const Leaderboard: React.FC = () => {
  const { hero } = useGameState();

  const [entries, setEntries]         = useState<LeaderboardEntry[]>([]);
  const [myRank, setMyRank]           = useState<{ rank: number; total: number } | null>(null);
  const [loading, setLoading]         = useState(true);
  const [refreshing, setRefreshing]   = useState(false);
  const [error, setError]             = useState('');
  const [selectedEntry, setSelected]  = useState<LeaderboardEntry | null>(null);

  const fetchLeaderboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const [lb, rankRes] = await Promise.all([
        leaderboardApi.getAll(50),
        leaderboardApi.getMyRank(),
      ]);
      setEntries(lb.data);
      setMyRank({ rank: rankRes.rank, total: rankRes.total });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat leaderboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchLeaderboard(); }, [fetchLeaderboard]);

  if (!hero) return null;

  // ─── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: '16px' }}>
        <div style={{ fontSize: '40px', animation: 'spin 1s linear infinite' }}>🏆</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', textTransform: 'uppercase', opacity: 0.7 }}>Loading Hall of Fame...</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ─── Error ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 20px', fontFamily: 'var(--font-mono)' }}>
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>⚠️</div>
        <div style={{ color: '#bc0100', fontWeight: 'bold', marginBottom: '16px' }}>{error}</div>
        <button onClick={() => fetchLeaderboard()} style={{ fontFamily: 'var(--font-mono)', padding: '8px 20px', border: '2px solid var(--on-surface)', cursor: 'pointer', backgroundColor: 'var(--primary)', color: '#fff' }}>
          RETRY
        </button>
      </div>
    );
  }

  const podium = entries.slice(0, 3);
  const restEntries = entries.slice(3);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Trophy size={28} style={{ color: '#FFD700', filter: 'drop-shadow(2px 2px 0 #000)' }} />
          <div>
            <h2 style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', fontSize: '18px', textTransform: 'uppercase', margin: 0 }}>
              Hall of Fame
            </h2>
            <div style={{ fontSize: '11px', opacity: 0.55, fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
              {entries.length} heroes ranked • sorted by Level → XP
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* My rank badge */}
          {myRank && (
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 'bold',
              padding: '6px 12px', border: '2px solid var(--primary)',
              backgroundColor: 'var(--surface-container-low)',
              display: 'flex', alignItems: 'center', gap: '6px'
            }}>
              <Crown size={14} style={{ color: 'var(--primary)' }} />
              YOU: #{myRank.rank} / {myRank.total}
            </div>
          )}
          {/* Refresh button */}
          <button
            onClick={() => fetchLeaderboard(true)}
            disabled={refreshing}
            style={{
              fontFamily: 'var(--font-mono)', padding: '6px 12px',
              border: '2px solid var(--on-surface)', cursor: refreshing ? 'wait' : 'pointer',
              backgroundColor: 'var(--surface-container-lowest)', display: 'flex', alignItems: 'center', gap: '6px',
              fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase',
              opacity: refreshing ? 0.5 : 1,
            }}
          >
            <RefreshCw size={12} style={{ animation: refreshing ? 'spin 0.8s linear infinite' : 'none' }} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* ── Podium Top 3 ───────────────────────────────────────────────────── */}
      {podium.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }} className="podium-grid">
          {podium.map((entry) => {
            const medal   = RANK_MEDAL[entry.rank];
            const isSelf  = entry.userId === hero?.name || entry.heroName === hero?.name;
            const power   = statPower(entry);
            return (
              <div
                key={entry.heroId}
                onClick={() => setSelected(selectedEntry?.heroId === entry.heroId ? null : entry)}
                style={{
                  border: `3px solid ${medal.color}`,
                  backgroundColor: 'var(--surface-container-low)',
                  padding: '16px 12px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                  cursor: 'pointer', position: 'relative',
                  boxShadow: `0 4px 0 ${medal.color}44`,
                  textAlign: 'center',
                  transition: 'transform 0.1s',
                }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
              >
                {/* Rank medal */}
                <div style={{ fontSize: '28px', lineHeight: 1 }}>{medal.icon}</div>
                {/* Class icon */}
                <div style={{
                  fontSize: '36px', width: '56px', height: '56px',
                  border: `3px solid ${medal.color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  backgroundColor: 'var(--surface-container-lowest)',
                }}>
                  {CLASS_ICON[entry.heroClass] ?? '❓'}
                </div>
                {/* Hero name */}
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', fontSize: '12px', textTransform: 'uppercase', wordBreak: 'break-word' }}>
                  {entry.heroName}
                  {isSelf && <span style={{ color: 'var(--primary)', fontSize: '9px', display: 'block' }}>(YOU)</span>}
                </div>
                {/* Class */}
                <div style={{ fontSize: '11px', color: CLASS_COLOR[entry.heroClass], fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>
                  {entry.heroClass}
                </div>
                {/* Level */}
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 'bold', color: medal.color }}>
                  LVL {entry.level}
                </div>
                {/* XP bar */}
                <div style={{ width: '100%' }}>
                  <ProgressBar value={entry.xp} max={entry.maxXp} variant="xp" showText />
                </div>
                {/* Power */}
                <div style={{ fontSize: '10px', opacity: 0.6, fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <Zap size={10} /> PWR {power}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Expanded detail panel ──────────────────────────────────────────── */}
      {selectedEntry && (
        <div style={{
          border: '2px solid var(--primary)', padding: '16px',
          backgroundColor: 'var(--surface-container-low)',
          fontFamily: 'var(--font-mono)', fontSize: '12px',
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px'
        }}>
          <div>
            <div style={{ opacity: 0.5, textTransform: 'uppercase', fontSize: '10px', marginBottom: '2px' }}>Hero</div>
            <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{selectedEntry.heroName}</div>
            <div style={{ color: CLASS_COLOR[selectedEntry.heroClass] }}>{CLASS_ICON[selectedEntry.heroClass]} {selectedEntry.heroClass}</div>
          </div>
          <div>
            <div style={{ opacity: 0.5, textTransform: 'uppercase', fontSize: '10px', marginBottom: '2px' }}>Stats</div>
            <div>💪 STR {selectedEntry.strength}</div>
            <div>⚡ AGI {selectedEntry.agility}</div>
            <div>🔮 INT {selectedEntry.intelligence}</div>
          </div>
          <div>
            <div style={{ opacity: 0.5, textTransform: 'uppercase', fontSize: '10px', marginBottom: '2px' }}>Info</div>
            <div>Rank #{selectedEntry.rank}</div>
            <div>Level {selectedEntry.level}</div>
            <div style={{ fontSize: '10px', opacity: 0.6 }}>Since {fmtDate(selectedEntry.memberSince)}</div>
          </div>
        </div>
      )}

      {/* ── Full table rank 4+ ─────────────────────────────────────────────── */}
      {restEntries.length > 0 && (
        <Card title={`All Rankings (${entries.length} Heroes)`}>
          <div style={{ border: '2px solid var(--on-surface)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-mono)', fontSize: '12px', minWidth: '520px' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--surface-container-high)', borderBottom: '3px solid var(--on-surface)', textAlign: 'left' }}>
                    {['#', 'Hero Name', 'Class', 'Level', 'XP', '💪', '⚡', '🔮', 'PWR', 'Since'].map((h) => (
                      <th key={h} style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', whiteSpace: 'nowrap', textTransform: 'uppercase', fontSize: '10px' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => {
                    const isSelf = entry.heroName === hero?.name;
                    const medal  = RANK_MEDAL[entry.rank];
                    const power  = statPower(entry);
                    return (
                      <tr
                        key={entry.heroId}
                        onClick={() => setSelected(selectedEntry?.heroId === entry.heroId ? null : entry)}
                        style={{
                          borderBottom: '1px solid var(--on-surface)',
                          backgroundColor: isSelf
                            ? 'var(--outline-variant)'
                            : selectedEntry?.heroId === entry.heroId
                              ? 'var(--surface-container)'
                              : 'var(--surface-container-lowest)',
                          fontWeight: isSelf ? 'bold' : 'normal',
                          cursor: 'pointer',
                          transition: 'background-color 0.1s',
                        }}
                        onMouseEnter={e => { if (!isSelf) e.currentTarget.style.backgroundColor = 'var(--surface-container-low)'; }}
                        onMouseLeave={e => { if (!isSelf) e.currentTarget.style.backgroundColor = selectedEntry?.heroId === entry.heroId ? 'var(--surface-container)' : 'var(--surface-container-lowest)'; }}
                      >
                        {/* Rank */}
                        <td style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', textAlign: 'center', fontWeight: 'bold', color: medal?.color ?? 'inherit', whiteSpace: 'nowrap' }}>
                          {medal ? `${medal.icon} ${entry.rank}` : `#${entry.rank}`}
                        </td>
                        {/* Name */}
                        <td style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                          {entry.heroName}
                          {isSelf && <span style={{ color: 'var(--primary)', fontSize: '9px', marginLeft: '4px' }}>◀ YOU</span>}
                        </td>
                        {/* Class */}
                        <td style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', color: CLASS_COLOR[entry.heroClass], whiteSpace: 'nowrap' }}>
                          {CLASS_ICON[entry.heroClass]} {entry.heroClass}
                        </td>
                        {/* Level */}
                        <td style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', textAlign: 'center', fontWeight: 'bold' }}>
                          {entry.level}
                        </td>
                        {/* XP */}
                        <td style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', textAlign: 'center', fontSize: '11px' }}>
                          {entry.xp}/{entry.maxXp}
                        </td>
                        {/* STR */}
                        <td style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', textAlign: 'center' }}>{entry.strength}</td>
                        {/* AGI */}
                        <td style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', textAlign: 'center' }}>{entry.agility}</td>
                        {/* INT */}
                        <td style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', textAlign: 'center' }}>{entry.intelligence}</td>
                        {/* PWR total */}
                        <td style={{ padding: '8px 10px', borderRight: '1px solid var(--on-surface)', textAlign: 'center', fontWeight: 'bold', color: 'var(--primary)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'center' }}>
                            <Swords size={11} />{power}
                          </span>
                        </td>
                        {/* Member since */}
                        <td style={{ padding: '8px 10px', textAlign: 'center', fontSize: '10px', opacity: 0.6, whiteSpace: 'nowrap' }}>
                          {fmtDate(entry.memberSince)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <div style={{ marginTop: '8px', fontSize: '10px', opacity: 0.4, fontFamily: 'var(--font-mono)', textAlign: 'right' }}>
            * Klik baris untuk melihat detail hero • PWR = STR + AGI + INT
          </div>
        </Card>
      )}

      {/* ── No data ────────────────────────────────────────────────────────── */}
      {entries.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', fontFamily: 'var(--font-mono)', opacity: 0.5 }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🏜️</div>
          <div>No heroes registered yet. Be the first champion!</div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 600px) {
          .podium-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Leaderboard;
