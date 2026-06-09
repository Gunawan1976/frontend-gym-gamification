import React from 'react';
import './Input.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

/**
 * Komponen Input Teks retro-brutalist dengan 0px border radius.
 * Menghasilkan ketebalan border ganda yang dinamis dan penyorotan warna merah utama saat mendapat fokus.
 */
export const Input: React.FC<InputProps> = ({
  label,
  error,
  className = '',
  id,
  ...props
}) => {
  return (
    <div className={`rpg-input-container ${className}`}>
      {label && (
        <label htmlFor={id} className="rpg-input-label">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`rpg-input ${error ? 'rpg-input-error' : ''}`}
        {...props}
      />
      {error && <span className="rpg-input-error-msg">{error}</span>}
    </div>
  );
};
export default Input;
