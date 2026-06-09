import React from 'react';
import { useSynthAudio } from '../../hooks/useSynthAudio';
import './Button.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Komponen Tombol Mekanis dengan gaya retro-brutalist.
 * Memberikan feedback suara klik konsol klasik pada klik aktif.
 */
export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  className = '',
  disabled,
  ...props
}) => {
  const { playClick } = useSynthAudio();

  /**
   * Mengatur peristiwa klik, memicu audio klik retro, dan mengeksekusi fungsi callback onClick.
   */
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    playClick();
    if (onClick) onClick(e);
  };

  return (
    <button
      className={`rpg-btn rpg-btn-${variant} rpg-btn-${size} ${className}`}
      onClick={handleClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
export default Button;
