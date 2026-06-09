import React from 'react';
import './ProgressBar.css';

interface ProgressBarProps {
  value: number;
  max: number;
  variant?: 'xp' | 'hp' | 'stamina';
  label?: string;
  showText?: boolean;
  segmentsCount?: number;
}

/**
 * Komponen Progress Bar dengan representasi blok pixel-segmented.
 * Menampilkan bar HP atau XP dengan blok modular berjarak diskret layaknya antarmuka game 8-bit/16-bit.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  variant = 'xp',
  label,
  showText = true,
  segmentsCount = 10
}) => {
  const percentage = Math.max(0, Math.min(100, (value / max) * 100));
  
  // Menghitung berapa banyak segmen/kotak yang harus diisi penuh berdasarkan persentase
  const filledSegments = Math.round((percentage / 100) * segmentsCount);

  return (
    <div className="rpg-progress-container">
      {label && <div className="rpg-progress-label">{label}</div>}
      
      <div className="rpg-progress-track">
        <div className="rpg-progress-bar-wrapper">
          {Array.from({ length: segmentsCount }).map((_, idx) => {
            const isFilled = idx < filledSegments;
            return (
              <div
                key={idx}
                className={`rpg-progress-segment ${isFilled ? `rpg-progress-segment-filled-${variant}` : ''}`}
                style={{ width: `${100 / segmentsCount}%` }}
              ></div>
            );
          })}
        </div>
        
        {showText && (
          <div className="rpg-progress-text">
            {value} / {max}
          </div>
        )}
      </div>
    </div>
  );
};
export default ProgressBar;
