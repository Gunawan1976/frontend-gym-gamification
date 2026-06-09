import React from 'react';
import { useGameState } from '../../context/GameStateContext';

interface CRTFilterProps {
  children: React.ReactNode;
}

/**
 * Komponen CRTFilter membungkus aplikasi dan mengontrol kelas efek visual retro peramban.
 * Menangani scanline kaca, kelengkungan tabung CRT (curvature bulge), dan getaran layar (screen shake).
 */
export const CRTFilter: React.FC<CRTFilterProps> = ({ children }) => {
  const { settings, screenShake } = useGameState();

  const classNames = [
    'crt-screen',
    settings.scanlinesActive ? 'scanlines-active' : '',
    settings.crtCurveActive ? 'curve-active' : '',
    screenShake ? 'shake-animation' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={classNames}>
      {children}
    </div>
  );
};
export default CRTFilter;
